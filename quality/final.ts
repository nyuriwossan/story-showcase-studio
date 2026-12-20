import { prepare } from "../src/editor/storage";
import { blank, blankPage, makeLayer } from "../src/editor/model";
import { defaults } from "../src/editor/photo/settings";
import { paint, exportPNG } from "../src/editor/render";
const $ = (id: string) => document.getElementById(id)!;
const picker = $("files") as HTMLInputElement,
  copy = $("copy") as HTMLButtonElement,
  plain = $("plain") as HTMLTextAreaElement;
const sizes = [150, 200];
type Result = { ok: boolean; summary: string };
type Case = {
  pixels: Uint8ClampedArray;
  digest: string;
  proof: Result;
  output: Result;
  saved?: Result;
};
const cases = new Map<number, Case>();
const urls: string[] = [];
function delta(a: Uint8ClampedArray, b: Uint8ClampedArray): Result {
  let alpha = 0,
    pre = 0,
    beyond = 0;
  for (let i = 0; i < a.length; i += 4) {
    const x = a[i + 3],
      y = b[i + 3];
    alpha = Math.max(alpha, Math.abs(x - y));
    let d = 0;
    for (let j = i; j < i + 3; j++)
      d = Math.max(d, Math.abs(a[j] * x - b[j] * y));
    pre = Math.max(pre, d);
    if (x !== y || d > 2 * 255) beyond++;
  }
  return {
    ok: !beyond,
    summary:
      (beyond ? "基準超過" : "基準内") +
      "　α " +
      alpha +
      " / 乗算RGB " +
      (pre / 255).toFixed(6) +
      " / 超過 " +
      beyond +
      "画素",
  };
}
function canvas(w: number) {
  const c = document.createElement("canvas");
  c.width = c.height = w;
  return c;
}
function pixels(c: HTMLCanvasElement) {
  const data = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
  c.width = c.height = 0;
  return data;
}
function decode(img: HTMLImageElement, w: number) {
  const c = canvas(w);
  c.getContext("2d")!.drawImage(img, 0, 0);
  return pixels(c);
}
function display() {
  const rows = [
    "作品紹介画像工房　透過PNG（無加工・標準Canvas）",
    "基準　α差0、乗算済みRGB各色差2以下",
  ];
  for (const scale of sizes) {
    const item = cases.get(scale);
    if (!item) continue;
    rows.push(
      "",
      scale + "%　" + (512 * scale) / 100 + "px 四方",
      "完成　" + item.proof.summary,
      "出力　" + item.output.summary,
      "保存後　" + (item.saved?.summary ?? "未確認"),
    );
  }
  const done = [...cases.values()].filter((x) => x.saved).length;
  const pass = [...cases.values()].every(
    (x) => x.proof.ok && x.output.ok && x.saved?.ok,
  );
  rows.push(
    "",
    done !== 2
      ? "保存後 " + done + "/2件を比較済み・残りは未確認"
      : pass
        ? "2件とも基準内"
        : "要確認　基準を超えた項目があります",
  );
  $("stats").textContent = rows.join("\n");
  copy.disabled = done === 0;
}
async function init() {
  const response = await fetch("./alpha.png");
  if (!response.ok) throw Error("試験画像を取得できません");
  const media = await prepare(await response.blob(), "alpha.png", true);
  const { id, width: w, height: h } = media.asset;
  if (w !== 512 || h !== 512) throw Error("試験画像の寸法が違います");
  const lib = new Map([[id, media]]),
    p = blank(),
    q = blankPage("透過", w, h);
  const l = makeLayer("image", "原本", { x: w / 2, y: h / 2, w, h }, id);
  l.photo = defaults();
  q.layers = [l];
  q.order = [l.id];
  p.assets = [media.asset];
  p.pages = [q];
  p.publication.pages = [q.id];
  for (const scale of sizes) {
    const side = (scale * w) / 100;
    const file = await exportPNG(p, q, lib, side, side, true, "伸縮");
    const img = $("a" + scale) as HTMLImageElement,
      link = $("d" + scale) as HTMLAnchorElement;
    const url = URL.createObjectURL(file);
    urls.push(url);
    img.src = url;
    await img.decode();
    const ref = decode(img, side);
    const measure = (pass: "proof" | "output") => {
      const c = canvas(side);
      paint(c, p, q, lib, side, side, true, "伸縮", pass);
      return delta(ref, pixels(c));
    };
    const digest = (await prepare(file, "output.png", true)).asset.hash;
    cases.set(scale, {
      pixels: ref,
      digest,
      proof: measure("proof"),
      output: measure("output"),
    });
    link.href = url;
    link.download = "studio-alpha-" + scale + ".png";
  }
  display();
  picker.disabled = false;
  $("notice").textContent = "比較の準備ができました。";
}
picker.onchange = async () => {
  const files = Array.from(picker.files ?? []);
  picker.value = "";
  if (!files.length) return;
  plain.hidden = true;
  $("message").textContent = "";
  picker.disabled = copy.disabled = true;
  $("notice").textContent = "照合中…";
  const seen = new Set<number>();
  try {
    if (files.length > 2) throw Error("選択できるのは2枚までです。");
    const results = new Map<number, Result>();
    for (const f of files) {
      if (f.size > 20000000) throw Error("ファイルが大きすぎます。");
      const header = new DataView(await f.slice(0, 24).arrayBuffer());
      if (
        header.byteLength !== 24 ||
        header.getUint32(0) !== 0x89504e47 ||
        header.getUint32(4) !== 0x0d0a1a0a
      )
        throw Error("PNG以外は判定できません。保存方法を確認してください。");
      const w = header.getUint32(16),
        scale = (w * 100) / 512,
        item = cases.get(scale);
      if (!item || header.getUint32(20) !== w)
        throw Error("寸法が異なります。保存した2枚を選んでください。");
      if (seen.has(scale))
        throw Error("同じ倍率が2枚あります。別の倍率を選んでください。");
      seen.add(scale);
      const m = await prepare(f, "saved.png", true);
      if (m.image.naturalWidth !== w || m.image.naturalHeight !== w)
        throw Error("復号寸法が異なります。");
      const result = delta(item.pixels, decode(m.image, w));
      result.summary +=
        " / SHA-256 " + (m.asset.hash === item.digest ? "一致" : "相違");
      results.set(scale, result);
    }
    for (const [scale, result] of results) cases.get(scale)!.saved = result;
    $("notice").textContent = "照合しました。";
  } catch (e) {
    for (const item of cases.values()) delete item.saved;
    $("notice").textContent = "未判定　" + String(e);
  } finally {
    picker.disabled = false;
    display();
  }
};
copy.onclick = async () => {
  const text = $("stats").textContent!;
  try {
    await navigator.clipboard.writeText(text);
    $("message").textContent = "コピーしました。";
  } catch {
    plain.value = text;
    plain.hidden = false;
    plain.focus();
    plain.select();
    $("message").textContent = "選択された結果をコピーしてください。";
  }
};
window.addEventListener("pagehide", (e) => {
  if (!e.persisted) urls.forEach((u) => URL.revokeObjectURL(u));
});
init().catch((e) => {
  $("notice").textContent = "準備できません。オンラインで開き直してください。";
  $("stats").textContent = "未判定　" + String(e);
});
