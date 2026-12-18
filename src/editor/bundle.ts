import { zipSync, strToU8, strFromU8 } from "fflate";
export type Files = Record<string, Uint8Array>;
export async function digest(bytes: Uint8Array) {
  return Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new Uint8Array(bytes)),
    ),
    (n) => n.toString(16).padStart(2, "0"),
  ).join("");
}
async function index(files: Files, id: string) {
  const entries = [];
  for (const [path, data] of Object.entries(files))
    if (path !== "manifest.json")
      entries.push({
        path,
        id: path.split("/").at(-1),
        size: data.length,
        hash: await digest(data),
      });
  return { schemaVersion: 1, app: "studio-8", id, entries };
}
export async function pack(files: Files, id: string) {
  files["manifest.json"] = strToU8(JSON.stringify(await index(files, id)));
  const data = zipSync(files, { level: 0 });
  if (data.length > 160000000)
    throw Error("160MBを超えます。作品ごとに退避してください");
  return new Blob([new Uint8Array(data)], { type: "application/zip" });
}
// Only the studio's flat STORE format. Check both directory and local headers before decoding.
export async function unpack(file: Blob, all = false) {
  if (file.size > (all ? 160 : 80) * 1e6) throw Error("ZIP容量超過");
  const data = new Uint8Array(await file.arrayBuffer()),
    view = new DataView(data.buffer);
  const u = (i: number) => view.getUint32(i, true),
    s = (i: number) => view.getUint16(i, true);
  const end = data.length - 22;
  function check(ok: boolean) {
    if (!ok) throw Error("ZIP形式・パス・サイズ・ハッシュが不正です");
  }
  check(
    end > 0 &&
      u(end) === 0x06054b50 &&
      !s(end + 20) &&
      !u(end + 4) &&
      s(end + 8) === s(end + 10) &&
      s(end + 10) <= 3000,
  );
  const first = u(end + 16),
    files: Files = Object.create(null);
  let local = 0,
    dir = first;
  for (let i = 0; i < s(end + 10); i++) {
    const size = u(dir + 20),
      n = s(dir + 28),
      path = strFromU8(data.subarray(dir + 46, dir + 46 + n));
    check(
      u(dir) === 0x02014b50 &&
        u(local) === 0x04034b50 &&
        u(dir + 42) === local &&
        u(dir + 8) === 0 &&
        u(local + 6) === 0 &&
        !s(dir + 30) &&
        !s(dir + 32) &&
        !s(local + 28) &&
        s(local + 26) === n &&
        path === strFromU8(data.subarray(local + 30, local + 30 + n)),
    );
    check(
      !files[path] &&
        (path === (all ? "data.json" : "project.json") ||
          path === "manifest.json" ||
          /^images\/[a-f0-9]{64}$/.test(path)) &&
        size === u(dir + 24) &&
        size === u(local + 18) &&
        size === u(local + 22) &&
        size <=
          (path === "data.json" ? 80 : path === "project.json" ? 5 : 20) * 1e6,
    );
    local += 30 + n;
    const bytes = data.subarray(local, local + size);
    let crc = -1;
    for (const x of bytes) {
      crc ^= x;
      for (let k = 0; k < 8; k++)
        crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    check(~crc >>> 0 === u(dir + 16) && u(dir + 16) === u(local - n - 16));
    files[path] = bytes;
    local += size;
    dir += 46 + n;
  }
  check(local === first && dir === end && first + u(end + 12) === end);
  if (files["manifest.json"]) {
    const id = all ? "all" : JSON.parse(strFromU8(files["project.json"])).id;
    check(
      strFromU8(files["manifest.json"]) ===
        JSON.stringify(await index(files, id)),
    );
    delete files["manifest.json"];
  } else check(!all);
  return files;
}
