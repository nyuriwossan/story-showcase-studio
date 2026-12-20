import {
  layout,
  roots,
  descendants,
  bounds,
  type Page,
  type Project,
  type Session,
} from "./model";
import { settings, sequence, type Profile } from "./publication";
import { geometry, defaults as photo } from "./photo/settings";
import { prepareFonts, warnings } from "./type/fonts";
import { compose, frame } from "./type/layout";
import { paint, pixels } from "./render";
import type { Library } from "./storage";
import { digest } from "./bundle";
import { strToU8 } from "fflate";
export const defaults = {
  format: "PNG",
  quality: 92,
  matte: "#ffffff",
  width: 0,
  ratio: "",
  margin: 0,
  trim: false,
  prefix: "",
  scope: "掲載順",
  background: false,
  rect: "0,0,400,400",
};
export type Options = typeof defaults;
export function filename(p: Project, q: Page, o: Options) {
  const n = sequence(p).findIndex((t) => t.id === q.id);
  return (
    (n < 0
      ? "外" + (p.pages.findIndex((t) => t.id === q.id) + 1)
      : String(n + 1).padStart(3, "0")) +
    "_" +
    [o.prefix, p.name, q.name]
      .filter(Boolean)
      .join("_")
      .replace(/[/\\:*?"<>|\x00-\x1f]/g, "_")
      .slice(0, 68) +
    "." +
    ({ JPEG: "jpg", WebP: "webp" }[o.format] ?? "png")
  );
}
export function guide(p: Project, o: Options) {
  const list = sequence(p);
  return settings(p)
    .stream.flatMap((x) => {
      if ("md" in x) return [x.md];
      const q = list.find((q) => q.id === x.page);
      return q ? [filename(p, q, o)] : [];
    })
    .join("\n\n");
}
export async function fingerprint(p: Project, q: Page, o: Options) {
  const s = settings(p),
    order = sequence(p);
  return digest(
    strToU8(
      JSON.stringify(
        [
          filename(p, q, o),
          q,
          p.theme,
          s.mode,
          s.line,
          s.light,
          ...(s.stars || s.vine ? [!!s.stars, !!s.vine] : []),
          s.numbers,
          s.color,
          s.numbers ? order.length : null,
          s.mode !== "なし"
            ? order
                .slice(0, order.indexOf(q))
                .map((t) => layout(t).height / t.width)
            : null,
          { ...o, scope: null },
        ],
        (k, v) => (k === "updatedAt" ? undefined : v),
      ),
    ),
  );
}
export function rgb(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}
function lum(hex: string) {
  return rgb(hex).reduce(
    (n, c, i) =>
      n +
      [0.2126, 0.7152, 0.0722][i] *
        (c <= 10 ? c / 3294.6 : ((c / 255 + 0.055) / 1.055) ** 2.4),
    0.05,
  );
}
export function edge(c: HTMLCanvasElement, color: string) {
  const g = c.getContext("2d")!,
    bg = rgb(color);
  let max = 0;
  for (const [x, y, w, h] of [
    [0, 0, c.width, 1],
    [0, c.height - 1, c.width, 1],
    [0, 0, 1, c.height],
    [c.width - 1, 0, 1, c.height],
  ]) {
    const d = g.getImageData(x, y, w, h).data;
    for (let i = 0; i < d.length; i += 4)
      max = Math.max(
        max,
        (Math.hypot(d[i] - bg[0], d[i + 1] - bg[1], d[i + 2] - bg[2]) *
          d[i + 3]) /
          255,
      );
  }
  return Math.round(max);
}
export async function check(
  p: Project,
  q: Page,
  lib: Library,
  pr: Profile,
  width: number,
  min: number,
) {
  const notes: { message: string; id?: string }[] = [],
    layers = descendants(roots(q)).filter((l) => l.visible && !l.mark?.parked);
  await prepareFonts(layers, true);
  for (const l of layers)
    for (const message of warnings(l))
      notes.push({ message: l.name + " · " + message, id: l.id });
  const h = layout(q).height;
  for (const l of layers) {
    const add = (message: string) =>
      notes.push({ message: l.name + " · " + message, id: l.id });
    if (l.type === "text") {
      const size = (l.fontSize * (l.textScale ?? 1) * width) / q.width;
      if (size < min) add("推定 " + size.toFixed(1) + "px");
      const box = bounds([frame(l)]),
        dy = layout(q).entries.find((t) => t.l.id === l.id)?.dy ?? 0;
      if (
        (l.rich && compose(l).over) ||
        box.left < 0 ||
        box.right > q.width ||
        box.top + dy < 0 ||
        box.bottom + dy > h
      )
        add("文字枠のはみ出し");
      const a = lum(l.binding === "linked" ? p.theme.ink : l.fill),
        b = lum(
          q.transparent ? pr.bg : q.linked ? p.theme.background : q.background,
        );
      if (Math.max(a / b, b / a) < 4.5) add("地色とのコントラスト 4.5未満");
    }
    if (l.assetId) {
      const m = lib.get(l.assetId);
      if (!m) add("重大：素材欠落");
      else {
        const b = geometry(
          l.w,
          l.h,
          m.asset.width,
          m.asset.height,
          l.photo ?? photo(),
          "content",
        );
        if (m.asset.width < b.w || m.asset.height < b.h)
          add("原本解像度が配置より小さい");
      }
    }
  }
  if (JSON.stringify(q.design) !== JSON.stringify(sequence(p)[0]?.design))
    notes.push({ message: "先頭と異なるデザイン" });
  return notes;
}
export async function output(s: Session, page: Page, lib: Library, o: Options) {
  if (o.quality > 100 || o.quality < 0) throw Error("圧縮品質は0〜100");
  const p = s.project,
    q = structuredClone(page),
    partial = ["レイヤー", "グループ", "ブロック"].includes(o.scope);
  if (partial) {
    const ids =
      o.scope === "ブロック"
        ? q.blocks.find((b) => b.id === s.scope)?.layers.map((l) => l.id)
        : s.selection;
    if (
      !ids?.length ||
      (o.scope === "グループ" &&
        !roots(q).some((l) => ids.includes(l.id) && l.type === "group"))
    )
      throw Error("編集画面で対象を選択してください");
    for (const l of roots(q))
      if (!ids.includes(l.id) && !(o.background && l.type === "background"))
        l.visible = false;
  }
  const issues = await prepareFonts(
    descendants(roots(q)).filter((l) => l.visible),
    true,
  );
  if (issues.some((x) => x.includes("失敗"))) throw Error(issues.join("、"));
  const c = document.createElement("canvas"),
    out = document.createElement("canvas");
  try {
    const w = o.width || q.width,
      k = w / q.width,
      h = Math.round(layout(page).height * k);
    const alpha =
      o.format === "透過PNG" || q.transparent || (partial && !o.background);
    paint(
      c,
      partial
        ? { ...p, publication: { ...p.publication, station: undefined } }
        : p,
      q,
      lib,
      w,
      h,
      alpha,
      "伸縮",
      "output",
    );
    let x = 0,
      y = 0,
      r = w,
      b = h;
    if (o.scope === "範囲") {
      const [left, top, width, height] = o.rect
        .split(",")
        .map((n) => Math.round(Number(n) * k));
      if (!(
        left >= 0 &&
        top >= 0 &&
        width > 0 &&
        height > 0 &&
        left + width <= w &&
        top + height <= h
      ))
        throw Error("範囲を確認してください");
      x = left;
      y = top;
      r = x + width;
      b = y + height;
    }
    if (o.trim) {
      const d = c.getContext("2d")!.getImageData(x, y, r - x, b - y).data;
      let left = r,
        top = b,
        right = 0,
        bottom = 0;
      for (let j = y; j < b; j++)
        for (let i = x; i < r; i++)
          if (d[4 * ((j - y) * (r - x) + i - x) + 3]) {
            left = Math.min(i, left);
            top = Math.min(j, top);
            right = Math.max(i + 1, right);
            bottom = Math.max(j + 1, bottom);
          }
      if (!right) throw Error("描画内容がありません");
      x = left;
      y = top;
      r = right;
      b = bottom;
    }
    const cw = r - x,
      ch = b - y;
    let ow = cw + o.margin * 2,
      oh = ch + o.margin * 2;
    if (o.ratio) {
      const [a, b] = o.ratio.split(":").map(Number);
      if (!(a > 0 && b > 0)) throw Error("比率は 幅:高さ");
      ow = Math.max(ow, Math.ceil((oh * a) / b));
      oh = Math.max(oh, Math.ceil(((cw + 2 * o.margin) * b) / a));
    }
    const g = pixels(out, ow, oh);
    if (o.format === "JPEG") {
      g.fillStyle = o.matte;
      g.fillRect(0, 0, ow, oh);
    }
    g.drawImage(
      c,
      x,
      y,
      cw,
      ch,
      Math.floor((ow - cw) / 2),
      Math.floor((oh - ch) / 2),
      cw,
      ch,
    );
    const mime =
      { JPEG: "image/jpeg", WebP: "image/webp" }[o.format] ?? "image/png";
    const blob = await new Promise<Blob | null>((ok) =>
      out.toBlob(ok, mime, o.quality / 100),
    );
    if (!blob || blob.type !== mime)
      throw Error("この端末では指定形式の生成に失敗しました");
    return new File([blob], filename(p, page, o), { type: mime });
  } finally {
    c.width = c.height = out.width = out.height = 0;
  }
}
