import { prepare, type Media } from "../src/editor/storage";
import { blank, makeLayer } from "../src/editor/model";
import { defaults } from "../src/editor/photo/settings";
import { paint, exportPNG, encode } from "../src/editor/render";
import { surface, release } from "../src/editor/photo/sampling";
import { resample } from "../src/editor/photo/kernels";

const el = (id: string) => document.getElementById(id)!;
const input = (id: string) => el(id) as HTMLInputElement;
const output = el("output") as HTMLImageElement,
  dl = el("download") as HTMLAnchorElement;
const tiles = [
  "原本",
  "無加工 PNG",
  "明るさ ＋17",
  "標準補間",
  "バイキュービック",
  "Lanczos3",
  "編集（軽量）",
  "完成プレビュー",
].map((name) => {
  const fig = document.createElement("figure"),
    caption = document.createElement("figcaption"),
    c = document.createElement("canvas");
  caption.textContent = name;
  fig.append(c, caption);
  el("tiles").append(fig);
  return c;
});
let media: Media | undefined,
  file: File | undefined,
  url = "",
  factor = 1,
  zoom = 1,
  x = 0.5,
  y = 0.5;
let busy = false,
  epoch = 0,
  variants: Blob[] = [],
  report: string[] = [],
  data = "";
function mark(id: string, n: number) {
  for (const b of el(id).querySelectorAll("button"))
    b.setAttribute("aria-pressed", String(Number(b.dataset.value) === n));
}
function lock(value: boolean) {
  busy = value;
  for (const b of document.querySelectorAll<
    HTMLInputElement | HTMLButtonElement
  >("input,button,select"))
    b.disabled = value;
}
const hash = async (f: Blob) =>
  Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", await f.arrayBuffer()),
    ),
  )
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
async function useImage<T>(blob: Blob, use: (img: HTMLImageElement) => T) {
  const im = new Image(),
    u = URL.createObjectURL(blob);
  try {
    im.src = u;
    await im.decode();
    return use(im);
  } finally {
    im.removeAttribute("src");
    URL.revokeObjectURL(u);
  }
}
function compare(a: HTMLImageElement, b: HTMLImageElement) {
  const w = a.naturalWidth,
    h = a.naturalHeight;
  if (w !== b.naturalWidth || h !== b.naturalHeight)
    return "寸法相違。画素比較対象外";
  const g = surface(w, Math.min(h, 96), true);
  let n = 0,
    sum = 0,
    max = 0,
    alpha = 0,
    pre = 0;
  try {
    for (let y = 0; y < h; y += 96) {
      const [l, r] = [a, b].map((img) => {
        g.clearRect(0, 0, w, 96);
        g.drawImage(img, 0, -y);
        return g.getImageData(0, 0, w, Math.min(96, h - y)).data;
      });
      for (let j = 0; j < l.length; j++) {
        const v = Math.abs(l[j] - r[j]);
        n += Number(v !== 0);
        sum += v;
        max = Math.max(v, max);
        if (j % 4 === 3) alpha = Math.max(alpha, v);
        else
          pre = Math.max(
            pre,
            Math.abs(l[j] * l[j | 3] - r[j] * r[j | 3]) / 255,
          );
      }
    }
    return (
      (n ? "RGBA相違 " + n + "成分" : "全画素一致") +
      "　最大差 " +
      max +
      "　平均差 " +
      (sum / (4 * w * h)).toFixed(5) +
      "　α最大差 " +
      alpha +
      "　乗算済みRGB最大差 " +
      pre.toFixed(3)
    );
  } finally {
    release(g);
  }
}
function tile(i: number, img: HTMLImageElement) {
  const c = tiles[i],
    d = Math.min(3, devicePixelRatio || 1);
  c.width = Math.round(c.clientWidth * d);
  c.height = Math.round(c.clientHeight * d);
  const g = c.getContext("2d")!,
    w = media!.asset.width * d * zoom,
    h = media!.asset.height * d * zoom;
  g.imageSmoothingEnabled = false;
  // Only draw the visible source rectangle, even at 400% on a Retina display.
  const sx = w / img.naturalWidth,
    sy = h / img.naturalHeight;
  const dx = Math.round(c.width / 2 - x * w),
    dy = Math.round(c.height / 2 - y * h);
  const x0 = Math.max(0, Math.floor(-dx / sx)),
    y0 = Math.max(0, Math.floor(-dy / sy));
  const iw = Math.min(img.naturalWidth, Math.ceil((c.width - dx) / sx)) - x0;
  const ih = Math.min(img.naturalHeight, Math.ceil((c.height - dy) / sy)) - y0;
  if (iw > 0 && ih > 0)
    g.drawImage(
      img,
      x0,
      y0,
      iw,
      ih,
      dx + x0 * sx,
      dy + y0 * sy,
      iw * sx,
      ih * sy,
    );
}
let rendering = false,
  dirty = false;
async function redraw() {
  dirty = true;
  if (rendering || busy || !file || !media) return;
  rendering = true;
  try {
    while (dirty && !busy && media && file) {
      dirty = false;
      const token = epoch;
      for (let i = 0; i < tiles.length && !dirty && !busy; i++) {
        if (i === 0) tile(i, media.image);
        else if (i === 1 + (el("tone") as HTMLSelectElement).selectedIndex)
          tile(i, output);
        else
          await useImage(variants[i], (img) => {
            if (token === epoch) tile(i, img);
          });
      }
    }
  } catch {
    el("notice").textContent =
      "部分表示のメモリが不足しました。縮小をお試しください。";
  } finally {
    rendering = false;
  }
}
let drag: number[] | undefined;
tiles.forEach((c) => {
  c.onpointerdown = (e) => {
    if (!busy) {
      c.setPointerCapture(e.pointerId);
      drag = [x, y, e.clientX, e.clientY];
    }
  };
  c.onpointermove = (e) => {
    if (!media || !drag || busy) return;
    x = Math.max(
      0,
      Math.min(1, drag[0] + (drag[2] - e.clientX) / (zoom * media.asset.width)),
    );
    y = Math.max(
      0,
      Math.min(
        1,
        drag[1] + (drag[3] - e.clientY) / (zoom * media.asset.height),
      ),
    );
    void redraw();
  };
  c.onlostpointercapture =
    c.onpointercancel =
    c.onpointerup =
      () => (drag = undefined);
});
function clear() {
  epoch++;
  file = undefined;
  variants = [];
  report = [];
  data = "";
  el("work").hidden = true;
  el("summary").hidden = true;
  el("results").textContent = el("notice").textContent = "";
  output.removeAttribute("src");
  dl.removeAttribute("href");
  if (url) URL.revokeObjectURL(url);
  url = "";
}
async function run(source?: File, sample = false) {
  if (busy) return;
  lock(true);
  clear();
  el("status").textContent = "準備中…";
  try {
    if (source) {
      media = undefined;
      x = y = 0.5;
      zoom = 1;
      factor = 1;
      el("meta").textContent = "";
      media = await prepare(source, source.name);
      if (sample) {
        x = 321 / 1440;
        y = 372 / 1080;
      }
    }
    if (!media) throw Error("画像を選んでください");
    const a = media.asset;
    const W = a.width,
      H = a.height;
    if (source && W * H > 16777216) factor = 0.425;
    const w = Math.max(1, Math.round(W * factor)),
      h = Math.max(1, Math.round(H * factor));
    mark("size", factor);
    mark("zoom", zoom);
    el("meta").textContent =
      "原本 " +
      media.raw.join(" × ") +
      " px ｜ 復号・配置 " +
      W +
      " × " +
      H +
      " px\n出力 " +
      w +
      " × " +
      h +
      " px";
    if (Math.max(w, h) > 16384 || w * h > 16777216)
      throw Error("出力上限を超えます。縮小か、小さめの画像を選んでください。");
    const p = blank(),
      pg = p.pages[0],
      l = makeLayer("image", "試験", { w: W, h: H, x: W / 2, y: H / 2 }, a.id);
    Object.assign(pg, { width: W, height: H, layers: [l], order: [l.id] });
    p.assets = [a];
    l.photo = defaults();
    const lib = new Map([[a.id, media]]);
    const generate = () => exportPNG(p, pg, lib, w, h, true, "伸縮");
    const png = await generate();
    variants[1] = png;
    l.photo.fx.brightness = 17;
    variants[2] = await generate();
    for (const i of [3, 4, 5]) {
      el("status").textContent =
        tiles[i].nextElementSibling!.textContent + " を比較中…";
      await new Promise((ok) => setTimeout(ok, 20));
      if (factor === 1) {
        variants[i] = png;
        continue;
      }
      const g =
        i === 3
          ? surface(w, h)
          : resample(media, w, h, i === 4 ? "cubic" : "lanczos");
      try {
        if (i === 3) g.drawImage(media.image, 0, 0, w, h);
        variants[i] = await encode(g.canvas);
      } finally {
        release(g);
      }
    }
    const tone = (el("tone") as HTMLSelectElement).selectedIndex;
    l.photo.fx.brightness = tone ? 17 : 0;
    for (const i of [6, 7]) {
      const c = document.createElement("canvas");
      try {
        paint(c, p, pg, lib, w, h, true, "伸縮", i === 6 ? "draft" : "proof");
        variants[i] = await encode(c);
      } finally {
        c.width = c.height = 0;
      }
    }
    file = new File(
      [variants[1 + tone]],
      (tone ? "bright17-" : "studio-") + w + "x" + h + ".png",
      {
        type: "image/png",
      },
    );
    url = URL.createObjectURL(file);
    dl.href = url;
    dl.download = file.name;
    output.src = url;
    await output.decode();
    data = await hash(file);
    el("original").textContent =
      file.name +
      "　" +
      file.size.toLocaleString() +
      " B\n" +
      (factor === 1 && !tone
        ? "原本と出力　" + compare(media.image, output)
        : "寸法または明るさを変更しました。");
    tiles[1].nextElementSibling!.textContent =
      factor < 1
        ? "無加工・面積平均"
        : factor > 1
          ? "無加工・工房の拡大"
          : "無加工 PNG";
    el("work").hidden = false;
    el("status").textContent = "比較の準備ができました。";
  } catch (e) {
    clear();
    el("status").textContent = String(e);
  } finally {
    lock(false);
    void redraw();
  }
}
el("tone").onchange = () => {
  if (media) void run();
};
input("source").onchange = () => {
  const f = input("source").files?.[0];
  input("source").value = "";
  if (f) void run(f);
};
el("sample").onclick = async () => {
  if (busy) return;
  lock(true);
  el("status").textContent = "試験画像を取得中…";
  try {
    const r = await fetch("detail.png");
    if (!r.ok) throw Error();
    const source = await r.blob();
    lock(false);
    await run(new File([source], "detail.png", { type: "image/png" }), true);
  } catch {
    lock(false);
    el("status").textContent = "試験画像を取得できません。";
  }
};
for (const b of el("size").querySelectorAll("button"))
  b.onclick = () => {
    factor = Number(b.dataset.value);
    void run();
  };
for (const b of el("zoom").querySelectorAll("button"))
  b.onclick = () => {
    zoom = Number(b.dataset.value);
    mark("zoom", zoom);
    void redraw();
  };
el("share").onclick = async () => {
  if (!file) return;
  try {
    if (!navigator.canShare?.({ files: [file] })) throw Error();
    await navigator.share({ files: [file] });
  } catch {
    el("notice").textContent =
      "共有を中止したか、非対応の環境です。ダウンロードまたは長押しも使えます。";
  }
};
input("saved").onchange = async () => {
  const f = input("saved").files?.[0];
  input("saved").value = "";
  if (!f || !file) return;
  lock(true);
  try {
    if (f.size > 40000000) throw Error("40 MB以内で比較してください");
    const savedHash = await hash(f),
      same = savedHash === data;
    const stats = await useImage(
      f,
      (img) =>
        img.naturalWidth +
        " × " +
        img.naturalHeight +
        " px　" +
        compare(output, img),
    );
    report.push(
      (el("route") as HTMLSelectElement).value +
        "（自己申告） " +
        f.type +
        "　SHA-256 " +
        (same ? "一致" : "相違") +
        "　" +
        stats +
        " / " +
        savedHash,
    );
    el("results").textContent = report.join("\n");
    el("notice").textContent = "";
  } catch (e) {
    el("notice").textContent = String(e);
  } finally {
    lock(false);
    el("summary").hidden = true;
  }
};
el("copy").onclick = async () => {
  const t = [
    "作品紹介画像工房　画質試験",
    el("meta").textContent,
    el("original").textContent,
    "出力 SHA-256 " + data,
    "保存後の再読込（未記載の経路は未確認）",
    ...report,
  ].join("\n");
  try {
    await navigator.clipboard.writeText(t);
    el("notice").textContent = "コピーしました";
  } catch {
    const a = el("summary") as HTMLTextAreaElement;
    a.hidden = false;
    a.value = t;
    a.select();
    el("notice").textContent = "選択した文章をコピーしてください。";
  }
};
window.onresize = () => void redraw();
window.onpagehide = (e) => {
  if (!e.persisted) clear();
};
