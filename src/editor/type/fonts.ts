import faces from "./faces";
import type { Layer, Project } from "../model";
import { split, type Rich } from "./settings";

export type Face = {
  id: string;
  name: string;
  category: string;
  min: number;
  max: number;
  rights?: string;
  lang?: string;
};
export const catalog: Face[] = [
  {
    id: "serif",
    name: "端末の明朝 / Serif",
    category: "端末",
    min: 100,
    max: 900,
  },
  {
    id: "sans-serif",
    name: "端末のゴシック / Sans",
    category: "端末",
    min: 100,
    max: 900,
  },
  ...faces,
];
const hashes = new Map(faces.map((f) => [f.id, f.hash]));
const built = new Set(catalog.slice(2).map((f) => f.id));
const system = (id: string) => id === "serif" || id === "sans-serif";
export const family = (id: string) =>
  system(id) ? id : '"sss_' + id + '", serif';
export const latin = (s: string) => /^[\p{Script=Latin}\x20-\x7e]/u.test(s);
export function forChar(r: Rich, s: string) {
  return latin(s) ? r.latin : r.ja;
}
export const status = new Map<string, string>();
const ready = new Map<string, (n: number) => boolean>();
const loaded = new Map<string, { face: FontFace; size: number }>();
const pins = new Map<string, number>();
export function available(id: string) {
  return system(id) || ready.has(id);
}
export function holdFonts(layers: Layer[], also: string[] = []) {
  const ids = new Set([
    ...also,
    ...layers.flatMap((l) => usage(l).map((u) => u.id)),
  ]);
  for (const id of ids) pins.set(id, (pins.get(id) ?? 0) + 1);
  return () => {
    for (const id of ids) {
      const count = pins.get(id) ?? 0;
      if (count <= 1) pins.delete(id);
      else pins.set(id, count - 1);
    }
  };
}
// Bound inactive native faces and parsed font data. The IDB copy stays available.
function trim() {
  let bytes = 0,
    count = 0;
  for (const [id, item] of [...loaded].reverse()) {
    if (pins.has(id)) continue;
    bytes += item.size;
    if (++count > 8 || bytes > 40 * 1024 * 1024) {
      document.fonts.delete(item.face);
      loaded.delete(id);
      ready.delete(id);
      status.delete(id);
    }
  }
}
const pending = new Map<string, Promise<void>>();
export let fontVersion = 0;
const changed = () => {
  fontVersion++;
  window.dispatchEvent(new Event("sss-fonts"));
};
let connection: Promise<IDBDatabase> | undefined;
async function transaction<T>(
  store: string,
  action: (s: IDBObjectStore) => IDBRequest<T>,
  write = false,
) {
  const db = await (connection ??= new Promise<IDBDatabase>(
    (resolve, reject) => {
      const req = indexedDB.open(
        "story-showcase-studio:fonts:" + import.meta.env.MODE + ":v9",
        1,
      );
      req.onupgradeneeded = () => {
        req.result.createObjectStore("bytes");
        req.result.createObjectStore("faces");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    },
  ));
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(store, write ? "readwrite" : "readonly"),
      req = action(tx.objectStore(store));
    tx.oncomplete = () => resolve(req.result);
    tx.onabort = () => reject(tx.error);
  });
}
export async function restoreCatalog() {
  const faces: Face[] = await transaction("faces", (s) => s.getAll());
  for (const face of faces)
    if (!catalog.some((f) => f.id === face.id)) catalog.push(face);
  changed();
}
const hash = async (bytes: ArrayBuffer) =>
  Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    (n) => n.toString(16).padStart(2, "0"),
  ).join("");
async function register(id: string, bytes: ArrayBuffer) {
  const { create } = await import("fontkit");
  const font = create(new Uint8Array(bytes)),
    axis = font.variationAxes.wght;
  const min = axis?.min ?? font["OS/2"].usWeightClass,
    max = axis?.max ?? min;
  const face = new FontFace("sss_" + id, bytes, {
    weight: min === max ? String(min) : min + " " + max,
  });
  await face.load();

  // Verify the cmap before registering the face as available.
  font.hasGlyphForCodePoint(32);
  const old = loaded.get(id);
  if (old) document.fonts.delete(old.face);
  document.fonts.add(face);
  loaded.delete(id);
  loaded.set(id, { face, size: bytes.byteLength });
  trim();
  ready.set(id, (n) => {
    try {
      return font.hasGlyphForCodePoint(n);
    } catch {
      return false;
    }
  });
  return {
    id,
    name: font.familyName || id,
    category: "持ち込み",
    min,
    max,
    rights: font.copyright || "権利者・利用条件は原本を確認",
  };
}
export async function bring(file: File) {
  if (
    !/\.(ttf|otf|woff2?)$/i.test(file.name) ||
    !file.size ||
    file.size > 25000000
  )
    throw Error("25MB以下のTTF・OTF・WOFF・WOFF2を選んでください");
  const bytes = await file.arrayBuffer(),
    id = "local_" + (await hash(bytes));
  const meta = await register(id, bytes).catch(() => {
    throw Error("書体の読み込みに失敗しました。形式・破損をご確認ください");
  });
  await transaction("bytes", (s) => s.put(bytes, id), true);
  await transaction("faces", (s) => s.put(meta, id), true);
  if (!catalog.some((f) => f.id === id)) catalog.push(meta);
  status.delete(id);
  changed();
  return meta;
}
export function ensure(id: string, retry = false): Promise<void> {
  if (available(id)) {
    const cached = loaded.get(id);
    if (cached) {
      loaded.delete(id);
      loaded.set(id, cached);
    }
    return Promise.resolve();
  }
  if (pending.has(id)) return pending.get(id)!;
  if (status.has(id) && !retry) return Promise.resolve();
  status.set(id, "書体を読み込み中…");
  const task = (async () => {
    try {
      let bytes: ArrayBuffer | undefined;
      try {
        bytes = await transaction("bytes", (s) => s.get(id));
      } catch {
        if (!built.has(id)) throw Error("端末の書体を読み出せません");
      }
      const digest = hashes.get(id);
      if (bytes && digest && (await hash(bytes)) !== digest) bytes = undefined;
      const needDownload = !bytes && built.has(id);
      if (needDownload) {
        if (!navigator.onLine)
          throw Error(
            "オフラインで未取得の書体です。接続後に再試行してください",
          );
        const get = async (suffix: string) => {
          const response = await fetch(
            import.meta.env.BASE_URL + "fonts/" + id + suffix,
            {
              cache: retry ? "reload" : "default",
              signal: AbortSignal.timeout(30000),
              redirect: "error",
            },
          );
          if (!response.ok) throw Error("書体を取得できません");
          return response.arrayBuffer();
        };
        if (id === "PretendardJP") {
          const parts = new Uint8Array(13087888);
          for (let i = 0; i < 7; i++) {
            const part = await get(".part0" + i);
            if (
              part.byteLength !== Math.min(1900000, parts.length - i * 1900000)
            )
              throw Error("書体の取得が不完全です");
            parts.set(new Uint8Array(part), i * 1900000);
          }
          bytes = parts.buffer;
        } else bytes = await get(".ttf");
        if (!digest || (await hash(bytes)) !== digest)
          throw Error("書体データの照合に失敗しました");
      }
      if (!bytes || (!built.has(id) && id !== "local_" + (await hash(bytes))))
        throw Error("書体がありません。同じファイルを再導入してください");
      await register(id, bytes);
      if (needDownload)
        try {
          await transaction("bytes", (s) => s.put(bytes, id), true);
        } catch {
          status.set(id, "端末にキャッシュできません");
        }
      if (status.get(id)?.includes("読み込み中")) status.delete(id);
    } catch (e) {
      status.set(id, "読み込み失敗・代替表示 " + String(e));
    } finally {
      pending.delete(id);
      changed();
    }
  })();
  pending.set(id, task);
  return task;
}
export const covered = (id: string, s: string) =>
  Array.from(s).every(
    (c) =>
      /[\s\u200d\ufe0e\ufe0f]/u.test(c) ||
      ready.get(id)?.(c.codePointAt(0)!) !== false,
  );
export function usage(l: Layer) {
  const r = l.rich;
  if (!r) return [];
  const items = split(l.text + (l.decor?.around ?? ""))
    .filter((u) => !/[\r\n]/.test(u.text))
    .map((u) => {
      let id = forChar(r, u.text),
        weight = r.weight;
      for (const v of r.runs)
        if (u.start >= v.start && u.end <= v.end) {
          id = v.font ?? id;
          weight = v.weight ?? weight;
        }
      return { id, text: u.text, weight };
    });
  for (const b of r.rubies)
    items.push({ id: b.font, text: b.reading, weight: 400 });
  return items;
}
export function warnings(l: Layer) {
  const out = new Set<string>();
  for (const { id, text, weight } of usage(l)) {
    const f = catalog.find((f) => f.id === id),
      name = f?.name ?? id;
    if (status.has(id)) out.add(name + " " + status.get(id));
    if (f && (weight < f.min || weight > f.max))
      out.add(name + " はウェイト " + weight + " 非対応（近似または合成）");
    if (!covered(id, text)) out.add(name + " 未収録・代替候補「" + text + "」");
    if (
      /[\u{E0100}-\u{E01EF}\uFE0F\u200D]|\p{Extended_Pictographic}/u.test(text)
    )
      out.add("異体字・絵文字は端末の代替字形を確認してください");
  }
  return [...out];
}
export async function prepareFonts(layers: Layer[], retry = false) {
  const ids = new Set(layers.flatMap((l) => usage(l).map((u) => u.id)));
  const release = holdFonts(layers);
  try {
    for (const id of ids) await ensure(id, retry);
    await document.fonts.ready;
    return [...new Set(layers.flatMap(warnings))];
  } finally {
    release();
  }
}

// Keep a portable reference and family name, never user file bytes, paths or license text.
export function rememberFaces(p: Project, layers: Layer[]) {
  const ids = new Set<string>();
  for (const { rich: r } of layers)
    if (r) {
      for (const id of [
        r.ja,
        r.latin,
        ...r.rubies.map((b) => b.font),
        ...r.runs.map((b) => b.font),
      ])
        if (id?.startsWith("local_")) ids.add(id);
    }
  for (const id of ids) {
    const face = catalog.find((f) => f.id === id);
    if (face && !p.fonts?.some((f) => f.id === id))
      (p.fonts ??= []).push({ id, name: face.name.slice(0, 180) });
  }
}

// Only downloaded standard faces can be recreated from the distribution.
export async function clearStandardCache() {
  await transaction(
    "bytes",
    (s) => {
      for (const id of built) s.delete(id);
      return s.count();
    },
    true,
  );
}
export async function localFaces() {
  return transaction("faces", (s) => s.getAll()) as Promise<Face[]>;
}
