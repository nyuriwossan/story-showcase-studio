import { localFaces } from "./type/fonts";
import { recipe } from "./design/sharing";
import { z } from "zod";
import { db, hydrate, namespace } from "./storage";
import {
  uid,
  now,
  verifyProject,
  cameraSchema,
  roots,
  type Version,
} from "./model";
import { pack, unpack, type Files } from "./bundle";
import { strFromU8, strToU8 } from "fflate";
export type Entry = {
  kind: string;
  name: string;
  v: Version;
  tags?: string;
  note?: string;
  fav?: boolean;
  layer?: string;
  linked?: string;
  date?: string;
  history?: string[];
};
export type Info = {
  tags: string;
  folder: string;
  fav: boolean;
  trash: boolean;
};
type Data = {
  works: Version[];
  manual: Version[];
  vault: [string, Entry][];
  info: [string, Info][];
  prefs: [string, string][];
  fonts: { id: string; name: string }[];
};
const stores = ["works", "manual", "vault", "meta", "images"];
export async function write(action: (tx: IDBTransaction) => void) {
  const d = await db();
  return new Promise<void>((ok, fail) => {
    const tx = d.transaction(stores, "readwrite");
    tx.oncomplete = () => ok();
    tx.onabort = () =>
      fail(tx.error ?? Error("保存中断・他のタブの更新を確認してください"));
    try {
      action(tx);
    } catch (e) {
      tx.abort();
      fail(e);
    }
  });
}
function request<T>(r: IDBRequest<T>) {
  return new Promise<T>((ok, no) => {
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
const prefix = "story-showcase-studio:" + import.meta.env.MODE + ":v9:";
export const prefKey = (k: string) =>
  k === "right" ? "sss:v9:" + import.meta.env.MODE + ":right" : prefix + k;
export async function snapshot(images = false) {
  const d = await db(),
    tx = d.transaction(stores);
  const get = (s: string) => tx.objectStore(s);
  const [works, manual, keys, entries, meta, values, hashes, files] =
    await Promise.all([
      request(get("works").getAll()),
      request(get("manual").getAll()),
      request(get("vault").getAllKeys()),
      request(get("vault").getAll()),
      request(get("meta").getAllKeys()),
      request(get("meta").getAll()),
      request(get("images").getAllKeys()),
      images ? request(get("images").getAll()) : [],
    ]);
  const prefs: Data["prefs"] = [];
  for (const k of Object.keys(localStorage))
    if (
      (k.startsWith(prefix) &&
        k !== prefKey("backup") &&
        k !== prefKey("mute")) ||
      k === prefKey("right")
    )
      prefs.push([
        k === prefKey("right") ? "right" : k.slice(prefix.length),
        localStorage.getItem(k)!,
      ]);
  const data: Data = {
    fonts: (images ? await localFaces() : []).map(({ id, name }) => ({
      id,
      name,
    })),
    works,
    manual,
    vault: keys.map((k, i) => [String(k), entries[i]]),
    info: meta.flatMap((k, i) =>
      String(k).startsWith("info:")
        ? [[String(k).slice(5), values[i]] as [string, Info]]
        : [],
    ),
    prefs,
  };
  return { data, hashes, files };
}
function versions(data: Data) {
  return [...data.works, ...data.manual, ...data.vault.map(([, e]) => e.v)];
}
export async function cleanup() {
  await write((tx) => {
    const images = tx.objectStore("images"),
      used = new Set<string>();
    for (const store of ["works", "manual", "vault"]) {
      const r = tx.objectStore(store).getAll();
      r.onsuccess = () => {
        for (const row of r.result)
          for (const a of (row.v ?? row).snapshot.assets) used.add(a.hash);
      };
    }
    const keys = images.getAllKeys();
    keys.onsuccess = () => {
      for (const k of keys.result) if (!used.has(String(k))) images.delete(k);
    };
  });
}
export async function backup() {
  const { data, hashes, files } = await snapshot(true);
  const out: Files = { "data.json": strToU8(JSON.stringify(data)) };
  const refs = new Set(
    versions(data).flatMap((v) => v.snapshot.assets.map((a) => a.hash)),
  );
  if (out["data.json"].length > 80000000 || refs.size > 2998)
    throw Error("バックアップ上限超過");
  let bytes = out["data.json"].length;
  for (const h of refs) {
    const b = files[hashes.indexOf(h)];
    if (!b) throw Error("素材欠落");
    bytes += b instanceof Blob ? b.size : b.bytes.byteLength;
    if (bytes > 160000000)
      throw Error("全体で160MBを超えます。作品ごとに退避してください");
    out["images/" + h] = new Uint8Array(
      b instanceof Blob ? await b.arrayBuffer() : b.bytes,
    );
  }
  return pack(out, "all");
}
const str = z.string().max(1000);
const vSchema = z.strictObject({
  id: str,
  createdAt: str,
  updatedAt: str,
  revision: z.int().positive(),
  projectId: str,
  assetIds: z.array(str),
  snapshot: z.unknown(),
  pageId: str,
  selection: z.array(str),
  scope: str.nullable(),
  camera: cameraSchema,
  method: z.enum(["ArrayBuffer", "Blob"]),
});
const schema = z.strictObject({
  fonts: z.array(z.strictObject({ id: str, name: str })),
  works: z.array(vSchema),
  manual: z.array(vSchema),
  vault: z.array(
    z.tuple([
      str,
      z.strictObject({
        kind: str,
        name: str,
        v: vSchema,
        tags: str.optional(),
        note: str.optional(),
        fav: z.boolean().optional(),
        layer: str.optional(),
        linked: str.optional(),
        date: str.optional(),
        history: z.array(str).optional(),
      }),
    ]),
  ),
  info: z.array(
    z.tuple([
      str,
      z.strictObject({
        tags: str,
        folder: str,
        fav: z.boolean(),
        trash: z.boolean(),
      }),
    ]),
  ),
  prefs: z.array(
    z.tuple([
      z
        .string()
        .regex(
          /^(right|detail|picks|design|favorites|recent|(?:decor|fx):[a-zA-Z0-9_-]+)$/,
        ),
      z.string().max(5000000),
    ]),
  ),
});
export async function inspect(file: File) {
  const files = await unpack(file, true);
  const data = schema.parse(JSON.parse(strFromU8(files["data.json"]))) as Data;
  for (const [key, value] of data.prefs) {
    if (key === "right" || key === "detail") z.enum(["0", "1"]).parse(value);
    else if (key === "picks")
      z.array(z.string().regex(/^#[a-f0-9]{6}$/i))
        .max(8)
        .parse(JSON.parse(value));
    else if (key === "design")
      z.array(z.strictObject({ name: z.string().max(80), data: recipe }))
        .max(80)
        .parse(JSON.parse(value));
    else z.array(str).max(3000).parse(JSON.parse(value));
  }
  for (const [, entry] of data.vault)
    if (entry.linked && entry.linked !== entry.v.projectId)
      throw Error("素材の連動先が不正です");
  const ids = data.works.map((v) => v.projectId);
  const unique = (a: string[]) => new Set(a).size === a.length;
  if (
    !unique(ids) ||
    !unique(data.manual.map((v) => v.projectId)) ||
    [data.vault, data.info, data.prefs].some(
      (a) => !unique(a.map(([k]) => k)),
    ) ||
    data.info.some(([k]) => !ids.includes(k))
  )
    throw Error("重複IDまたは参照切れ");
  const media = new Map<string, { bytes: ArrayBuffer; type: string }>();
  for (const v of versions(data)) {
    const { project: p, lib } = await hydrate(v.snapshot, files);
    const q = p.pages.find((q) => q.id === v.pageId);
    if (
      !q ||
      p.id !== v.projectId ||
      !ids.includes(p.id) ||
      JSON.stringify(v.assetIds) !==
        JSON.stringify(p.assets.map((a) => a.id)) ||
      v.selection.some((id) => !roots(q).some((l) => l.id === id)) ||
      (v.scope && !q.blocks.some((b) => b.id === v.scope))
    )
      throw Error("版参照エラー");
    v.snapshot = p;
    for (const m of lib.values())
      if (!media.has(m.asset.hash))
        media.set(m.asset.hash, {
          type: m.blob.type,
          bytes: await m.blob.arrayBuffer(),
        });
  }
  if (Object.keys(files).length !== media.size + 1)
    throw Error("余分なファイル");
  return { data, media };
}
export async function apply(
  input: Awaited<ReturnType<typeof inspect>>,
  mode: string,
  name: string,
  current: string,
) {
  const data = structuredClone(input.data),
    replace = mode === "置換";
  const mapping = new Map(
    data.works.map((v) => [v.projectId, replace ? v.projectId : uid()]),
  );
  if (replace && mapping.has(current))
    throw Error(
      "編集中の作品は置換できません。新規作品を開いてから復元してください",
    );
  for (const v of versions(data)) {
    v.snapshot.id = v.projectId = mapping.get(v.projectId)!;
    if (mode === "改名追加")
      v.snapshot.name = (name + v.snapshot.name).slice(0, 180);
    verifyProject(v.snapshot);
  }
  await write((tx) => {
    const vault = tx.objectStore("vault"),
      works = tx.objectStore("works"),
      meta = tx.objectStore("meta");
    for (const [key, m] of input.media) tx.objectStore("images").put(m, key);
    for (const v of data.works) {
      const r = works.get(v.projectId);
      r.onsuccess = () => {
        if (r.result) {
          vault.add({ kind: "置換前", name: now(), v: r.result }, uid());
          v.revision = r.result.revision + 1;
        }
        works.put(v, v.projectId);
      };
    }
    for (const v of data.manual) {
      const manual = tx.objectStore("manual"),
        prior = manual.get(v.projectId);
      prior.onsuccess = () => {
        if (prior.result)
          vault.add(
            { kind: "手動", name: prior.result.updatedAt, v: prior.result },
            uid(),
          );
        manual.put(v, v.projectId);
      };
    }
    for (const [, e] of data.vault) {
      if (e.linked) e.linked = mapping.get(e.linked);
      vault.add(e, uid());
    }
    for (const [id, info] of data.info)
      meta.put(info, "info:" + mapping.get(id));
    meta.put(data.prefs, "移行設定");
  });
}
export async function preferences() {
  const d = await db();
  return (await request(
    d.transaction("meta").objectStore("meta").get("移行設定"),
  )) as Data["prefs"] | undefined;
}
