import { geometry as vectorMask } from "../decor/catalog";
import { z } from "zod";
export const masks = [
  "長方形",
  "角丸",
  "円",
  "楕円",
  "菱形",
  "六角形",
  "八角形",
  "アーチ",
  "逆アーチ",
  "斜めカット",
  "平行四辺形",
  "台形",
  "三角形",
  "ハート",
  "星",
  "花形",
  "破れた紙",
  "筆跡",
] as const;
export const fades = [
  "なし",
  "上",
  "下",
  "左",
  "右",
  "左上",
  "右上",
  "左下",
  "右下",
  "円形",
  "全周",
] as const;
export const composites = [
  "source-over",
  "multiply",
  "screen",
  "overlay",
  "soft-light",
  "hard-light",
  "color-dodge",
  "color-burn",
  "difference",
  "color",
  "darken",
  "lighten",
  "exclusion",
  "hue",
  "saturation",
  "luminosity",
] as const;
export const blendLabels = [
  "通常",
  "乗算",
  "スクリーン",
  "オーバーレイ",
  "ソフトライト",
  "ハードライト",
  "覆い焼きカラー",
  "焼き込みカラー",
  "差の絶対値",
  "カラー",
  "比較（暗）",
  "比較（明）",
  "除外",
  "色相",
  "彩度",
  "輝度",
];
const num = (min: number, max: number, d = 0) =>
  z.number().min(min).max(max).default(d);
const pct = (d = 0) => num(0, 100, d),
  adjust = num(-100, 100),
  hex = (d: string) =>
    z
      .string()
      .regex(/^#[0-9a-f]{6}$/i)
      .default(d);
const toggle = z.boolean().default(false);
const ref = z
  .string()
  .regex(/^img_[0-9a-f]{64}$/)
  .optional();
const point = z.tuple([
  z.number().min(-10).max(10),
  z.number().min(-10).max(10),
]);
const stroke = z.strictObject({
  restore: z.boolean(),
  size: num(0.1, 100, 5),
  points: z.array(point).min(1).max(2048),
});
export type Stroke = z.infer<typeof stroke>;
const pose = {
  x: num(-500, 500),
  y: num(-500, 500),
  angle: num(-180, 180),
  flipX: toggle,
  flipY: toggle,
};
export const effects = z.strictObject({
  brightness: adjust,
  contrast: adjust,
  saturation: adjust,
  hue: num(-180, 180),
  temperature: adjust,
  tint: adjust,
  mono: pct(),
  sepia: pct(),
  duo: pct(),
  dark: hex("#132d51"),
  light: hex("#ffe2ad"),
  invert: pct(),
  blur: num(0, 48),
  partial: num(0, 48),
  sharpen: pct(),
  soft: pct(),
  vignette: pct(),
  grain: pct(),
  shadow: pct(),
  shadowColor: hex("#102330"),
  shadowX: num(-120, 120, 6),
  shadowY: num(-120, 120, 9),
  shadowBlur: num(0, 60, 12),
  stroke: num(0, 50),
  strokeColor: hex("#ffffff"),
  glow: num(0, 70),
  glowColor: hex("#72eeff"),
  reflection: pct(),
  echo: pct(),
  shift: num(0, 50),
  glitch: pct(),
  silhouette: pct(),
  silhouetteColor: hex("#152336"),
  mosaic: num(0, 100),
  scratch: pct(),
  local: pct(),
  localColor: hex("#ff7060"),
  cx: pct(50),
  cy: pct(50),
  radius: pct(24),
  order: z
    .enum(["色調 → 質感 → 特殊", "特殊 → 質感 → 色調", "質感 → 色調 → 特殊"])
    .default("色調 → 質感 → 特殊"),
  seed: num(1, 999999, 71),
});
export type Effects = z.infer<typeof effects>;
export const photoSchema = z.strictObject({
  content: z
    .strictObject({
      ...pose,
      fit: z.enum(["全体", "切り抜き", "伸縮"]).default("全体"),
      zoom: num(1, 2000, 100),
      detail: z.boolean().optional(),
    })
    .prefault({}),
  mask: z
    .strictObject({
      ...pose,
      vector: vectorMask
        .extend({ stroke: z.number().min(0.25).max(90) })
        .optional(),
      kind: z.enum(masks).default("長方形"),
      width: num(1, 500, 100),
      height: num(1, 500, 100),
      round: pct(24),
      slant: num(-80, 80, 24),
      feather: num(0, 64),
      asset: ref,
    })
    .prefault({}),
  fade: z
    .strictObject({
      direction: z.enum(fades).default("なし"),
      method: z.enum(["透明度", "背景色"]).default("透明度"),
      start: pct(),
      range: num(1, 100, 45),
      strength: pct(100),
      curve: num(0.2, 4, 1),
      protect: pct(),
      x: pct(50),
      y: pct(50),
    })
    .prefault({}),
  cut: z
    .strictObject({
      key: toggle,
      color: hex("#ffffff"),
      tolerance: pct(10),
      softness: pct(4),
      strokes: z.array(stroke).max(500).default([]),
      polygon: z.array(point).max(2048).default([]),
    })
    .prefault({}),
  fx: effects.prefault({}),
  double: z
    .strictObject({
      asset: ref,
      opacity: pct(50),
      blend: z.enum(composites).default("screen"),
    })
    .prefault({}),
  legacy: toggle,
});
export type Photo = z.infer<typeof photoSchema>;
export const defaults = () => photoSchema.parse({});
export const presets: Record<string, Partial<Effects>> = {
  標準: {},
  モノクロ: { mono: 100 },
  セピア: { sepia: 95 },
  冷たい夜: { temperature: -36, brightness: -12, contrast: 12 },
  淡い夢: { soft: 48, brightness: 14, contrast: -17 },
  鮮やか: { saturation: 42, contrast: 12 },
  ダーク: { brightness: -32, vignette: 55, contrast: 17 },
};
export type Part = "content" | "mask";
export function geometry(
  w: number,
  h: number,
  aw: number,
  ah: number,
  ph: Photo,
  part: Part,
) {
  const c = ph.content,
    m = ph.mask,
    t = ph[part];
  const k = (c.fit === "切り抜き" ? Math.max : Math.min)(w / aw, h / ah);
  return {
    x: (t.x * w) / 100,
    y: (t.y * h) / 100,
    angle: t.angle,
    w:
      part === "mask"
        ? (w * m.width) / 100
        : ((c.fit === "伸縮" ? w : k * aw) * c.zoom) / 100,
    h:
      part === "mask"
        ? (h * m.height) / 100
        : ((c.fit === "伸縮" ? h : k * ah) * c.zoom) / 100,
  };
}
export type Quality = "自動" | "高精細" | "軽量";
export const fits = ["比率を維持", "余白を追加", "切り抜き", "伸縮"] as const;
export type Fit = (typeof fits)[number];
export function sizing(w: number, h: number, pw: number, ph: number, fit: Fit) {
  const k = (fit === "切り抜き" ? Math.max : Math.min)(w / pw, h / ph);
  const width = fit === "比率を維持" ? Math.max(1, Math.round(pw * k)) : w,
    height = fit === "比率を維持" ? Math.max(1, Math.round(ph * k)) : h;
  const sx = fit === "伸縮" || fit === "比率を維持" ? width / pw : k,
    sy = fit === "伸縮" || fit === "比率を維持" ? height / ph : k;
  return {
    width,
    height,
    sx,
    sy,
    dx: (width - pw * sx) / 2,
    dy: (height - ph * sy) / 2,
  };
}
