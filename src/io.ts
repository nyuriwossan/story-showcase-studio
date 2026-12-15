import { zipSync, unzipSync, strToU8, strFromU8 } from "fflate";
import { validate, type Work } from "./model";
export const namespace = "story-showcase-studio:spike:" + import.meta.env.MODE;
type Bytes = { bytes: ArrayBuffer; type: string };
export type TrialStamp = { time: string; method: string; digest: string };
const trialKey = (mode: string) => "device-test-v1-" + mode;
type RecordData = {
  stamp?: TrialStamp;
  scene: Work["scene"];
  image: Blob | Bytes;
  font?: Blob | Bytes;
};
const bytes = async (b: Blob) => ({
  bytes: await b.arrayBuffer(),
  type: b.type,
});
const blob = (b: Blob | Bytes) =>
  b instanceof Blob ? b : new Blob([b.bytes], { type: b.type });
export async function database(): Promise<Work> {
  const r = await transaction();
  return decodeRecord(r);
}
function decodeRecord(r: RecordData) {
  return {
    scene: validate(r.scene),
    image: blob(r.image),
    font: r.font ? blob(r.font) : undefined,
  };
}
export async function readTrial(mode: string) {
  const r = await transaction(undefined, trialKey(mode));
  if (!r.stamp) throw Error("試験の保存情報がありません");
  return { work: decodeRecord(r), stamp: r.stamp };
}
export async function clearTrial(mode: string) {
  await transaction(undefined, trialKey(mode), true);
}
export async function save(
  w: Work,
  trial?: Omit<TrialStamp, "method"> & { mode: string },
) {
  const key = trial ? trialKey(trial.mode) : "test";
  function persist(data: RecordData, method: string) {
    return transaction(
      trial ? { ...data, stamp: { ...trial, method } } : data,
      key,
    );
  }
  try {
    await persist(w, "Blob");
    return "Blob";
  } catch (e) {
    if (!(
      e instanceof DOMException &&
      ["UnknownError", "DataCloneError"].includes(e.name)
    ))
      throw e;
    await persist(
      {
        scene: w.scene,
        image: await bytes(w.image),
        font: w.font ? await bytes(w.font) : undefined,
      },
      "ArrayBuffer（Blob代替）",
    );
    return "Blob保存不可・ArrayBuffer代替";
  }
}
function transaction(work: undefined, key: string, remove: true): Promise<void>;
function transaction(work?: RecordData, key?: string): Promise<RecordData>;
function transaction(work?: RecordData, key = "test", remove = false) {
  return new Promise<void | RecordData>((ok, no) => {
    const req = indexedDB.open(namespace, 1);
    req.onupgradeneeded = () => req.result.createObjectStore("works");
    req.onerror = () => no(req.error);
    req.onsuccess = () => {
      const db = req.result,
        tx = db.transaction("works", work || remove ? "readwrite" : "readonly"),
        store = tx.objectStore("works");
      tx.onabort = () => no(tx.error || Error("保存中断"));
      try {
        if (remove) {
          store.delete(key);
          tx.oncomplete = () => ok();
          return;
        }
        const r = work ? store.put(work, key) : store.get(key);
        tx.oncomplete = () =>
          work || r.result ? ok(work || r.result) : no(Error("保存なし"));
      } catch (e) {
        no(e);
      } finally {
        db.close();
      }
    };
  });
}
export function download(b: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(b);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export async function pack(w: Work) {
  const data = zipSync(
    {
      "project.json": strToU8(JSON.stringify(w.scene)),
      "dusk.png": new Uint8Array(await w.image.arrayBuffer()),
    },
    { level: 0 },
  );
  return new Blob([new Uint8Array(data)], { type: "application/zip" });
}
export async function unpack(f: File, w: Work): Promise<Work> {
  if (f.size > 5000000) throw Error("試験上限5MB");
  if (f.name.toLowerCase().endsWith(".json"))
    return { ...w, scene: validate(JSON.parse(await f.text())) };
  const seen = new Set<string>();
  const d = unzipSync(new Uint8Array(await f.arrayBuffer()), {
    filter: (e) => {
      if (
        seen.has(e.name) ||
        e.compression !== 0 ||
        !["project.json", "dusk.png"].includes(e.name)
      )
        throw Error("この試作の無圧縮ZIPのみ");
      seen.add(e.name);
      return true;
    },
  });
  if (!d["project.json"]) throw Error("設定ファイルがありません");
  const png = d["dusk.png"];
  if (
    !png ||
    png.length < 24 ||
    png[0] !== 137 ||
    png[1] !== 80 ||
    png[2] !== 78 ||
    png[3] !== 71
  )
    throw Error("PNGの参照先がありません");
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  if (view.getUint32(16) !== 1440 || view.getUint32(20) !== 1440)
    throw Error("試験画像の寸法が異なります");
  return {
    image: new Blob([new Uint8Array(d["dusk.png"])], { type: "image/png" }),
    scene: validate(JSON.parse(strFromU8(d["project.json"]))),
  };
}
