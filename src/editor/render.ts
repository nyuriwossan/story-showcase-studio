import { drawDecor } from "./decor/draw";
import { resolveLinks } from "./decor/link";
import { drawText } from "./type/draw";
import { prepareFonts } from "./type/fonts";
import { drawEffect } from "./fx/draw";
import { resolveEffect, bounds } from "./model";
import { compose, frame } from "./type/layout";
import { descendants, roots } from "./model";
import { drawPhoto } from "./photo/draw";
import { surface, release, type Pass } from "./photo/sampling";
import { sizing, type Fit } from "./photo/settings";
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
function draw(
  g: C,
  l: Layer,
  lib: Library,
  p: Project,
  bg: string,
  pass: Pass,
  alpha: boolean,
  links: ReturnType<typeof resolveLinks>,
) {
  if (!l.visible || !l.opacity) return;
  if (l.decor) l = frame({ ...l, ...links.get(l.id) });
  g.save();
  try {
    g.translate(l.x, l.y);
    g.rotate((l.angle * Math.PI) / 180);
    g.globalAlpha *= l.opacity;
    if (l.blend !== "source-over") g.globalCompositeOperation = l.blend;
    g.fillStyle = l.binding === "linked" ? p.theme.ink : l.fill;
    const { w, h } = l;
    if (l.decor) {
      drawDecor(g, l, p, lib);
      return;
    }
    switch (l.type) {
      case "group":
        g.scale(w / l.initial.w, h / l.initial.h);
        if (l.isolate) {
          const isolated = surface(g.canvas.width, g.canvas.height);
          try {
            isolated.setTransform(g.getTransform());
            for (const child of l.children!)
              draw(isolated, child, lib, p, bg, pass, alpha, links);
            g.resetTransform();
            g.drawImage(isolated.canvas, 0, 0);
          } finally {
            release(isolated);
          }
        } else
          for (const child of l.children!)
            draw(g, child, lib, p, bg, pass, alpha, links);
        break;
      case "effect":
        drawEffect(g, l, lib, bg, alpha, pass);
        break;
      case "image":
        drawPhoto(g, l, lib, bg, pass);
        break;
      case "shape":
        if (l.gradient) {
          const t = g.createLinearGradient(0, -h / 2, 0, h / 2);
          t.addColorStop(0, "transparent");
          t.addColorStop(1, l.fill);
          g.fillStyle = t;
        }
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
        if (g.canvas.lang !== "ja") g.canvas.lang = "ja";
        const k = l.textScale ?? 1;
        g.scale(k, k);
        if (l.rich) {
          drawText(g, l);
          break;
        }
        const lines = l.text.split("\n"),
          f = Math.min(l.fontSize, h / k / ((lines.length - 1) * 1.28 + 1));
        g.font =
          l.font === "serif"
            ? "500 " +
              f +
              'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP",serif'
            : "500 " + f + 'px "Hiragino Sans","Noto Sans CJK JP",sans-serif';
        g.textBaseline = "middle";
        g.textAlign = "center";
        for (const [i, line] of lines.entries())
          g.fillText(line, 0, (i - (lines.length - 1) / 2) * f * 1.28, w / k);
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
  fit: Fit = "伸縮",
  pass: Pass = "proof",
  viewport?: { left: number; top: number; scale: number },
) {
  // Detached export canvases have no ancestor from which to inherit Japanese.
  if (canvas.lang !== "ja") canvas.lang = "ja";
  alpha ||= !!page.transparent;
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
    const { sx, sy, dx, dy } = sizing(
      width,
      height,
      page.width,
      area.height,
      fit,
    );
    if (viewport) {
      g.translate(-viewport.left, -viewport.top);
      g.scale(viewport.scale, viewport.scale);
    } else {
      g.translate(dx, dy);
      g.scale(sx, sy);
    }
    g.beginPath();
    g.rect(0, 0, page.width, area.height);
    g.clip();
    continuous(g, p, page, false);
    const links = resolveLinks(page);
    for (const { l, dy } of area.entries) {
      g.save();
      try {
        g.translate(0, dy);
        draw(
          g,
          resolveEffect(page, l, area),
          lib,
          p,
          page.linked ? p.theme.background : page.background,
          pass,
          alpha,
          links,
        );
      } finally {
        g.restore();
      }
    }
    continuous(g, p, page, true);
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
  fit: Fit = "比率を維持",
  accept?: (messages: string[]) => boolean,
) {
  transparent ||= !!page.transparent;
  const texts = descendants(roots(page)).filter((l) => l.visible && l.rich);
  const issues = await prepareFonts(texts, true);
  if (issues.some((issue) => issue.includes("読み込み失敗")))
    throw Error(
      "書体の読み込みに失敗しました。再取得するか別の書体を選択してください。",
    );
  for (const l of texts)
    if (!l.decor && compose(l).over)
      issues.push(l.name + " が文字枠を超えています");
  const area = layout(page);
  for (const { l, dy } of area.entries)
    if (l.rich && l.visible) {
      const b = bounds([frame(l)]);
      if (
        b.left < -0.01 ||
        b.right > page.width + 0.01 ||
        b.top + dy < -0.01 ||
        b.bottom + dy > area.height + 0.01
      )
        issues.push(
          l.name + " の文字枠がページ外です。ページの外は出力されません",
        );
      if (l.rich.path !== "標準" && !compose(l).path)
        issues.push(
          "特殊配置は横書き1行・ルビなしで有効です。標準配置を使用します",
        );
    }
  if (issues.length && !accept?.(issues))
    throw Error("書き出しを中止しました。" + issues.slice(0, 5).join(" / "));
  const c = document.createElement("canvas");
  try {
    const out = sizing(w, h, page.width, layout(page).height, fit);
    w = out.width;
    h = out.height;
    paint(c, p, page, lib, w, h, transparent, fit, "output");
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
import { continuous } from "./publication";
