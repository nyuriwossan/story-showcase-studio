import { zipSync, unzipSync, strToU8, strFromU8 } from "fflate";
import { validate, type Work } from "./model";
export const namespace = "story-showcase-studio:spike:" + import.meta.env.MODE;
type Bytes = { bytes: ArrayBuffer; type: string };
type RecordData = {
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
  return {
    scene: validate(r.scene),
    image: blob(r.image),
    font: r.font ? blob(r.font) : undefined,
  };
}
export async function save(w: Work) {
  try {
    await transaction(w);
    return "Blob";
  } catch (e) {
    if (!(
      e instanceof DOMException &&
      ["UnknownError", "DataCloneError"].includes(e.name)
    ))
      throw e;
    await transaction({
      scene: w.scene,
      image: await bytes(w.image),
      font: w.font ? await bytes(w.font) : undefined,
    });
    return "Blob保存不可・ArrayBuffer代替";
  }
}
function transaction(work?: RecordData) {
  return new Promise<RecordData>((ok, no) => {
    const req = indexedDB.open(namespace, 1);
    req.onupgradeneeded = () => req.result.createObjectStore("works");
    req.onerror = () => no(req.error);
    req.onsuccess = () => {
      const db = req.result,
        tx = db.transaction("works", work ? "readwrite" : "readonly"),
        store = tx.objectStore("works");
      tx.onabort = () => no(tx.error || Error("保存中断"));
      try {
        const r = work ? store.put(work, "test") : store.get("test");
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
  if (f.name.endsWith(".json"))
    return { ...w, scene: validate(JSON.parse(await f.text())) };
  let count = 0;
  const d = unzipSync(new Uint8Array(await f.arrayBuffer()), {
    filter: (e) => {
      if (
        ++count > 2 ||
        e.compression !== 0 ||
        !["project.json", "dusk.png"].includes(e.name)
      )
        throw Error("この試作の無圧縮ZIPのみ");
      return true;
    },
  });
  if (!d["dusk.png"]) throw Error("画像なし");
  return {
    image: new Blob([new Uint8Array(d["dusk.png"])], { type: "image/png" }),
    scene: validate(JSON.parse(strFromU8(d["project.json"]))),
  };
}
