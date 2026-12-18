import { zipSync, unzipSync, strToU8, strFromU8 } from "fflate";
import {
  type Session,
  type Version,
  type Project,
  type Asset,
  verifyProject,
  identity,
  initialState,
  cameraSchema,
  fitCamera,
} from "./model";
import { dimensions } from "./photo/input";
import { photoSchema } from "./photo/settings";
import { descendants, roots } from "./model";
import { normalize } from "./commands";

export const namespace =
  "story-showcase-studio:editor:" + import.meta.env.MODE + ":v6b";
export type Media = {
  raw: number[];
  blob: Blob;
  image: HTMLImageElement;
  asset: Asset;
};
export type Library = Map<string, Media>;
function animated(h: Uint8Array, mime: string) {
  if (mime === "image/gif") return true;
  if (mime === "image/webp")
    return String.fromCharCode(...h.slice(12, 16)) === "VP8X" && !!(h[20] & 2);
  if (mime === "image/png") {
    const view = new DataView(h.buffer, h.byteOffset, h.length);
    for (let i = 8; i + 12 <= h.length; i += 12 + view.getUint32(i)) {
      const type = view.getUint32(i + 4);
      if (type === 0x6163544c) return true; // acTL
      if (type === 0x49444154) break; // IDAT
    }
  }
  return false;
}
export async function prepare(
  blob: Blob,
  name: string,
  staticOnly = false,
): Promise<Media> {
  if (!blob.size || blob.size > 20000000)
    throw Error("画像は20MB以下にしてください");
  const bytes = await blob.arrayBuffer();
  const hash = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (v) => v.toString(16).padStart(2, "0"),
  ).join("");
  const h = new Uint8Array(bytes),
    signature = String.fromCharCode(...h.slice(0, 12));
  const mime = signature.startsWith("\x89PNG\r\n\x1a\n")
    ? "image/png"
    : signature.startsWith("\xff\xd8\xff")
      ? "image/jpeg"
      : signature.startsWith("RIFF") && signature.endsWith("WEBP")
        ? "image/webp"
        : /^GIF8[79]a/.test(signature)
          ? "image/gif"
          : null;
  if (!mime)
    throw Error("PNG・JPEG・WebP・GIFの画像を選んでください。HEICは未対応です");
  if (staticOnly && animated(h, mime))
    throw Error("粒子には静止PNG・JPEG・WebPを使用してください");
  const raw = dimensions(h, mime);
  if (
    !raw[0] ||
    !raw[1] ||
    raw[0] * raw[1] > 25000000 ||
    Math.max(...raw) > 16384
  )
    throw Error("元画像は2500万画素、長辺16384px以内にしてください");
  const file = blob.type === mime ? blob : new Blob([bytes], { type: mime });
  const image = new Image(),
    url = URL.createObjectURL(file);
  try {
    image.src = url;
    await image.decode();
  } catch {
    throw Error("画像を読み込めません");
  } finally {
    URL.revokeObjectURL(url);
  }
  const width = image.naturalWidth,
    height = image.naturalHeight;
  if (
    !width ||
    !height ||
    width * height > 25000000 ||
    Math.max(width, height) > 16384
  )
    throw Error("画像の画素数が大きすぎます");
  const asset: Asset = {
    ...identity(),
    id: "img_" + hash,
    hash,
    bytes: file.size,
    width,
    height,
    mime,
    name: name.slice(0, 150),
  };
  // HTML canvas uses the default still frame for animated image sources.
  return { blob: file, image, asset, raw };
}
let connection: Promise<IDBDatabase> | undefined;
function db() {
  if (!connection)
    connection = new Promise<IDBDatabase>((ok, fail) => {
      const r = indexedDB.open(namespace, 1);
      r.onupgradeneeded = () => {
        for (const key of ["works", "images", "meta", "manual"])
          r.result.createObjectStore(key);
      };
      r.onsuccess = () => {
        r.result.onversionchange = () => {
          r.result.close();
          connection = undefined;
        };
        ok(r.result);
      };
      r.onerror = () => fail(r.error);
      r.onblocked = () => fail(Error("他のタブを閉じてください"));
    });
  return connection;
}
async function read<T>(store: string, key: string): Promise<T | undefined> {
  const d = await db();
  return new Promise((ok, no) => {
    const r = d.transaction(store).objectStore(store).get(key);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
export async function listWorks(): Promise<Version[]> {
  const d = await db();
  return new Promise((ok, no) => {
    const r = d.transaction("works").objectStore("works").getAll();
    r.onsuccess = () =>
      ok(
        r.result.sort((a: Version, b: Version) =>
          b.updatedAt.localeCompare(a.updatedAt),
        ),
      );
    r.onerror = () => no(r.error);
  });
}
type Stored = Blob | { bytes: ArrayBuffer; type: string };
export async function persist(
  s: Session,
  lib: Library,
  expected: number,
  manual = false,
): Promise<Version> {
  const p = verifyProject(s.project),
    d = await db();
  const files = p.assets.map((a) => {
    const media = lib.get(a.id);
    if (!media || media.asset.hash !== a.hash)
      throw Error("参照画像がありません");
    return media.blob;
  });
  // Some WebKit builds leave a Blob transaction pending. Use bytes from the
  // first write there; only materialize missing images, then check again atomically.
  async function write(useBytes: boolean) {
    const known = useBytes
      ? await new Promise<Set<IDBValidKey>>((ok, fail) => {
          const r = d.transaction("images").objectStore("images").getAllKeys();
          r.onsuccess = () => ok(new Set(r.result));
          r.onerror = () => fail(r.error);
        })
      : new Set();
    const data: Stored[] = useBytes
      ? await Promise.all(
          files.map(async (b, i) =>
            known.has(p.assets[i].hash)
              ? b
              : { bytes: await b.arrayBuffer(), type: b.type },
          ),
        )
      : files;
    const v: Version = {
      ...identity(),
      revision: expected + 1,
      projectId: p.id,
      assetIds: p.assets.map((a) => a.id),
      snapshot: p,
      pageId: s.pageId,
      scope: s.scope,
      camera: s.camera,
      selection: s.selection,
      method: useBytes ? "ArrayBuffer" : "Blob",
    };
    return new Promise<Version>((resolve, reject) => {
      const tx = d.transaction(
        ["works", "images", "meta", "manual"],
        "readwrite",
      );
      let failure: unknown;
      const abort = (e: unknown) => {
        failure = e;
        tx.abort();
      };
      tx.onabort = () =>
        reject(failure || tx.error || Error("保存が中断されました"));
      tx.oncomplete = () => resolve(v);
      const works = tx.objectStore("works"),
        images = tx.objectStore("images");
      const get = works.get(p.id);
      get.onsuccess = () => {
        try {
          if ((get.result?.revision ?? 0) !== expected) {
            abort(
              Error(
                "別のタブで更新されました。ZIPで退避してから開き直してください",
              ),
            );
            return;
          }
          for (const [i, a] of p.assets.entries()) {
            const q = images.getKey(a.hash);
            q.onsuccess = () => {
              if (q.result === undefined)
                try {
                  images.add(data[i], a.hash);
                } catch (e) {
                  abort(e);
                }
            };
          }
          works.put(v, p.id);
          tx.objectStore("meta").put(p.id, "last");
          if (manual) tx.objectStore("manual").put(v, p.id);
        } catch (e) {
          abort(e);
        }
      };
    });
  }
  if (
    /AppleWebKit/.test(navigator.userAgent) &&
    !/Chrome\//.test(navigator.userAgent)
  )
    return write(true);
  try {
    return await write(false);
  } catch (e) {
    if (!(
      e instanceof DOMException &&
      ["UnknownError", "DataCloneError"].includes(e.name)
    ))
      throw e;
    return write(true);
  }
}
export function migrate(raw: unknown) {
  const old = raw as { schemaVersion?: number; rendererVersion?: number };
  if (
    old?.schemaVersion === 5 ||
    old?.schemaVersion === 4 ||
    old?.schemaVersion === 3 ||
    old?.schemaVersion === 2
  ) {
    if (old.rendererVersion !== old.schemaVersion)
      throw Error("未対応の描画版です");
    return verifyProject({ ...old, schemaVersion: 6, rendererVersion: 6 });
  }
  if (old?.schemaVersion !== 1) return raw;
  if (old.rendererVersion !== 1) throw Error("未対応の描画版です");
  const p = verifyProject({ ...old, schemaVersion: 6, rendererVersion: 6 });
  for (const page of p.pages)
    for (const l of descendants(roots(page)))
      if (l.type === "image")
        l.photo = photoSchema.parse({ legacy: true, content: { fit: "伸縮" } });
  return p;
}
export async function hydrate(raw: unknown, zip?: Record<string, Uint8Array>) {
  const p = verifyProject(migrate(raw)),
    lib: Library = new Map();
  for (const a of p.assets) {
    let blob: Blob;
    if (zip) {
      const file = zip["images/" + a.hash];
      if (!file) throw Error("ZIP内に参照画像がありません");
      blob = new Blob([new Uint8Array(file)], { type: a.mime });
    } else {
      const data = await read<Stored>("images", a.hash);
      if (!data)
        throw Error(
          "この端末に元画像がありません。画像を含む作品ZIPを開いてください",
        );
      blob =
        data instanceof Blob
          ? data
          : new Blob([data.bytes], { type: data.type });
    }
    const item = await prepare(
      blob,
      a.name,
      p.particles?.includes(a.id) || p.art?.some((v) => v.id === a.id),
    );
    if (
      ["id", "hash", "mime", "bytes", "width", "height"].some(
        (k) => item.asset[k as keyof Asset] !== a[k as keyof Asset],
      )
    )
      throw Error("元画像と参照情報が一致しません");
    lib.set(a.id, item);
  }
  return { project: p, lib };
}
export async function restore(key?: string, manual = false) {
  const id = key || (await read<string>("meta", "last"));
  if (!id) return null;
  const current = await read<Version>("works", id);
  const v = manual ? await read<Version>("manual", id) : current;
  if (!v || !current) throw Error("保存した版がありません");
  if (v.snapshot.id !== id || v.projectId !== id)
    throw Error("作品IDが一致しません");
  const { project, lib } = await hydrate(v.snapshot);
  const session = {
    project,
    pageId: v.pageId,
    scope: v.scope,
    camera: cameraSchema.safeParse(v.camera).data ?? fitCamera(),
    selection: v.selection,
  };
  normalize(session);
  return { session, lib, revision: current.revision };
}
export function json(p: Project) {
  return new Blob([JSON.stringify(p)], { type: "application/json" });
}
export async function archive(p: Project, lib: Library) {
  const files: Record<string, Uint8Array> = {
    "project.json": strToU8(JSON.stringify(verifyProject(p))),
  };
  if (
    p.assets.reduce((sum, a) => sum + a.bytes, files["project.json"].length) >
    76000000
  )
    throw Error("ZIPの試験上限76MBを超えました");
  for (const a of p.assets)
    files["images/" + a.hash] = new Uint8Array(
      await lib.get(a.id)!.blob.arrayBuffer(),
    );
  return new Blob([new Uint8Array(zipSync(files, { level: 0 }))], {
    type: "application/zip",
  });
}
export async function importWork(file: File) {
  const zip = file.name.toLowerCase().endsWith(".zip");
  if (file.size > (zip ? 80000000 : 5000000))
    throw Error("読み込み上限を超えています");
  let files: Record<string, Uint8Array> | undefined;
  if (zip) {
    const seen = new Set<string>();
    let total = 0;
    files = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter(f) {
        if (f.name === "dusk.png")
          throw Error("Phase 0の作品は検証版で開いてください");
        if (
          f.compression !== 0 ||
          !/^(project\.json|images\/[0-9a-f]{64})$/.test(f.name) ||
          seen.has(f.name) ||
          f.size !== f.originalSize ||
          f.size > (f.name === "project.json" ? 5000000 : 20000000) ||
          seen.size >= 301 ||
          (total += f.size) > 80000000
        )
          throw Error("この工房で作成した無圧縮ZIPを指定してください");
        seen.add(f.name);
        return true;
      },
    });
    if (!files["project.json"]) throw Error("作品データがありません");
  }
  const raw = JSON.parse(
    files ? strFromU8(files["project.json"]) : await file.text(),
  );
  if (raw?.asset === "dusk")
    throw Error("Phase 0形式は検証版で開けます。データは変更していません。");
  const { project, lib } = await hydrate(raw, files);
  if (files && Object.keys(files).length !== project.assets.length + 1)
    throw Error("ZIP内の素材数が一致しません");
  Object.assign(project, identity());
  project.name = project.name.slice(0, 165) + "（読込）";
  return { session: initialState(project), lib, revision: 0 };
}
