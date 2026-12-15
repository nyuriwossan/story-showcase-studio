import { layout, type Layer, type Project, type Page } from "./model";
import type { Library } from "./storage";
type C = CanvasRenderingContext2D;
export function pixels(c: HTMLCanvasElement, w: number, h: number) {
  if (!(
    Number.isInteger(w) &&
    Number.isInteger(h) &&
    Math.min(w, h) > 0 &&
    Math.max(w, h) <= 16384 &&
    w * h <= 16777216
  ))
    throw Error("出力上限は1辺16,384px、合計16,777,216画素です");
  if (c.width !== w) c.width = w;
  if (c.height !== h) c.height = h;
  const g = c.getContext("2d");
  if (!g) throw Error("描画メモリ不足です。サイズを小さくしてください");
  return g;
}
function draw(g: C, l: Layer, lib: Library, p: Project) {
  if (!l.visible || !l.opacity) return;
  g.save();
  try {
    g.translate(l.x, l.y);
    g.rotate((l.angle * Math.PI) / 180);
    g.globalAlpha *= l.opacity;
    if (l.blend !== "source-over") g.globalCompositeOperation = l.blend;
    g.fillStyle = l.binding === "linked" ? p.theme.ink : l.fill;
    const { w, h } = l;
    switch (l.type) {
      case "group":
        g.scale(w / l.initial.w, h / l.initial.h);
        for (const c of l.children!) draw(g, c, lib, p);
        break;
      case "image": {
        const media = lib.get(l.assetId!);
        if (!media) throw Error("参照している画像がありません");
        g.drawImage(media.image, -w / 2, -h / 2, w, h);
        break;
      }
      case "shape":
        g.beginPath();
        if (l.shape === "ellipse")
          g.ellipse(0, 0, w / 2, h / 2, 0, 0, 2 * Math.PI);
        else if (l.shape === "triangle") {
          g.moveTo(0, -h / 2);
          g.lineTo(-w / 2, h / 2);
          g.lineTo(w / 2, h / 2);
          g.closePath();
        } else g.rect(-w / 2, -h / 2, w, h);
        g.fill();
        break;
      case "text": {
        const lines = l.text.split("\n"),
          f = Math.min(l.fontSize, h / ((lines.length - 1) * 1.28 + 1));
        g.font =
          l.font === "serif"
            ? "500 " +
              f +
              'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif'
            : "500 " + f + 'px "Hiragino Sans","Noto Sans CJK JP",sans-serif';
        g.textBaseline = "middle";
        g.textAlign = "center";
        for (const [i, line] of lines.entries())
          g.fillText(line, 0, (i - (lines.length - 1) / 2) * f * 1.28, w);
        break;
      }
    }
  } finally {
    g.restore();
  }
}
export function paint(
  canvas: HTMLCanvasElement,
  p: Project,
  page: Page,
  lib: Library,
  width: number,
  height: number,
  alpha = false,
) {
  const g = pixels(canvas, width, height);
  g.save();
  try {
    g.resetTransform();
    g.clearRect(0, 0, width, height);
    if (!alpha) {
      g.fillStyle = page.linked ? p.theme.background : page.background;
      g.fillRect(0, 0, width, height);
    }
    const area = layout(page);
    g.scale(width / page.width, height / area.height);
    for (const { l, dy } of area.entries) {
      g.save();
      try {
        g.translate(0, dy);
        draw(g, l, lib, p);
      } finally {
        g.restore();
      }
    }
  } finally {
    g.restore();
  }
}
export const encode = (c: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) =>
    c.toBlob(
      (b) =>
        b
          ? resolve(b)
          : reject(Error("PNGを生成できません。サイズを下げてください")),
      "image/png",
    ),
  );
export async function exportPNG(
  p: Project,
  page: Page,
  lib: Library,
  w: number,
  h: number,
  transparent: boolean,
) {
  const c = document.createElement("canvas");
  try {
    paint(c, p, page, lib, w, h, transparent);
    const blob = await encode(c),
      view = new DataView(await blob.slice(0, 24).arrayBuffer());
    if (
      view.getUint32(16) !== w ||
      view.getUint32(20) !== h ||
      blob.type !== "image/png"
    )
      throw Error("出力寸法が一致しません");
    const name = (p.name + "-" + page.name)
      .replace(/[/\\:*?"<>|\u0000-\u001f]/g, "_")
      .slice(0, 60);
    return new File([blob], name + (transparent ? "-alpha" : "") + ".png", {
      type: "image/png",
    });
  } finally {
    c.width = c.height = 0;
  }
}
