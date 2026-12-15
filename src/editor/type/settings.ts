import { z } from "zod";
const num = (lo: number, hi: number) => z.number().min(lo).max(hi);
const ink = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const face = z.string().regex(/^[A-Za-z0-9_-]{1,80}$/);
export const effects = [
  "グラデーション",
  "金属光沢",
  "縁取り",
  "二重縁取り",
  "影",
  "外側発光",
  "内側発光",
  "ネオン",
  "立体",
  "中抜き",
  "かすれ",
  "グリッチ",
  "下線",
  "上線",
  "半透明",
  "虹色",
  "背景付き",
  "打ち消し",
] as const;
export const plates = [
  "なし",
  "半透明帯",
  "グラデーション帯",
  "すりガラス",
  "リボン",
  "古紙",
  "吹き出し",
  "筆跡",
  "見出しラベル",
  "マーカー",
  "装飾枠",
] as const;
export const paths = [
  "標準",
  "円弧",
  "逆円弧",
  "円形",
  "波形",
  "斜め",
  "階段状",
] as const;
const effectSchema = z.strictObject({
  kind: z.enum(effects),
  color: ink,
  second: ink,
  angle: num(-360, 360),
  width: num(0.1, 60),
  distance: num(0, 100),
  blur: num(0, 100),
  strength: num(0, 1),
  stops: z
    .array(z.strictObject({ at: num(0, 1), color: ink }))
    .min(2)
    .max(12),
});
export type Effect = z.infer<typeof effectSchema>;
export function effect(
  kind: Effect["kind"],
  color = "#342742",
  second = "#ffd886",
): Effect {
  return {
    kind,
    color,
    second,
    width: 3,
    distance: 5,
    blur: 9,
    angle: 90,
    strength: ["半透明", "背景付き", "かすれ"].includes(kind) ? 0.45 : 1,
    stops: [
      { at: 0, color },
      { at: 1, color: second },
    ],
  };
}
const range = { start: z.int().nonnegative(), end: z.int().positive() };
const weight = z.int().min(1).max(1000);
const run = z.strictObject({
  ...range,
  color: ink.optional(),
  size: num(0.2, 5).optional(),
  weight: weight.optional(),
  italic: z.boolean().optional(),
  opacity: num(0, 1).optional(),
  font: face.optional(),
  mark: z.enum(["なし", "●", "﹅", "○", "・"]).optional(),
  fx: z.array(effectSchema).max(12).optional(),
});
const atomic = z.strictObject(range);
const ruby = atomic.extend({
  reading: z
    .string()
    .min(1)
    .max(200)
    .regex(/^[^\n\r]+$/),
  color: ink,
  font: face,
  size: num(0.15, 1),
  gap: num(0, 80),
});
export type Ruby = z.infer<typeof ruby>;
export type Run = z.infer<typeof run>;
export type Range = z.infer<typeof atomic>;
export const style = z.strictObject({
  ja: face.default("serif"),
  latin: face.default("sans-serif"),
  weight: weight.default(400),
  tracking: num(-10, 100).default(0),
  leading: num(1, 4).default(1.3),
  paragraph: num(0, 400).default(0),
  indent: num(0, 500).default(0),
  align: z.enum(["先頭", "中央", "末尾", "両端"]).default("中央"),
  cross: z.enum(["先頭", "中央", "末尾"]).default("中央"),
  vertical: z.boolean().default(false),
  scaleX: num(0.2, 3).default(1),
  scaleY: num(0.2, 3).default(1),
  slant: num(-60, 60).default(0),
  rotation: num(-180, 180).default(0),
  fit: z.enum(["固定", "自動拡張", "自動縮小"]).default("固定"),
  min: num(4, 600).default(10),
  wrap: z.boolean().default(true),
  fx: z.array(effectSchema).max(16).default([]),
  plate: z.enum(plates).default("なし"),
  paper: ink.default("#fff1ca"),
  edge: ink.default("#754e38"),
  pad: num(0, 300).default(14),
  radius: num(0, 200).default(10),
  border: num(0, 60).default(0),
  alpha: num(0, 1).default(0.7),
  frost: num(1, 50).default(8),
  path: z.enum(paths).default("標準"),
  curve: num(1, 360).default(95),
  startAngle: num(-360, 360).default(0),
  tangent: z.boolean().default(true),
});
export const rich = style.extend({
  runs: z.array(run).max(500).default([]),
  rubies: z.array(ruby).max(300).default([]),
  tcy: z.array(atomic).max(300).default([]),
});
export type Rich = z.infer<typeof rich>;
export type Style = z.infer<typeof style>;
export const preset = z.strictObject({
  name: z.string().min(1).max(80),
  style,
  fill: ink,
  fontSize: num(4, 600),
});
export const defaults = () => rich.parse({});
const segmenter =
  typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("ja", { granularity: "grapheme" })
    : null;
export const split = (s: string) => {
  if (!segmenter)
    throw Error("文字組版にはIntl.Segmenter対応ブラウザーが必要です");
  return Array.from(segmenter.segment(s), ({ index, segment }) => ({
    start: index,
    end: index + segment.length,
    text: segment,
  }));
};
export const overlaps = (a: Range, b: Range) =>
  a.start < b.end && a.end > b.start;
export function snap(text: string, start: number, end: number) {
  const units = split(text);
  return {
    start: units.find((u) => u.end > start)?.start ?? text.length,
    end: units.find((u) => u.end >= end)?.end ?? text.length,
  };
}
export function validate(text: string, r: Rich) {
  const boundaries = new Set([...split(text).map((u) => u.start), text.length]);
  for (const list of [r.runs, r.rubies, r.tcy])
    for (const [i, v] of list.entries()) {
      if (
        !boundaries.has(v.start) ||
        !boundaries.has(v.end) ||
        v.start >= v.end
      )
        throw Error("文字範囲が書記素境界に一致しません");
      if (
        list !== r.runs &&
        (/[\r\n]/.test(text.slice(v.start, v.end)) ||
          list.slice(0, i).some((x) => overlaps(v, x)))
      )
        throw Error("ルビ・縦中横の範囲を確認してください");
    }
  if (
    r.tcy.some((v) =>
      r.rubies.some(
        (b) => overlaps(b, v) && (v.start < b.start || v.end > b.end),
      ),
    )
  )
    throw Error("縦中横はルビの親文字の内側に指定してください");
}
// UTF-16 offsets match textarea. Diff whole graphemes, keeping an IME commit atomic.
export function revise(
  before: string,
  after: string,
  r: Rich,
  selection?: Range,
) {
  const a = split(before),
    b = split(after);
  let i = 0,
    j = 0;
  while (
    i < Math.min(a.length, b.length) &&
    a[i].text === b[i].text &&
    (!selection || a[i].end <= selection.start)
  )
    i++;
  while (
    j < Math.min(a.length, b.length) - i &&
    a[a.length - 1 - j].text === b[b.length - 1 - j].text &&
    (!selection || a[a.length - 1 - j].start >= selection.end)
  )
    j++;
  const left = a[i]?.start ?? before.length,
    right = a[a.length - j]?.start ?? before.length,
    d = after.length - before.length;
  function move<T extends Range>(items: T[], atomic = false) {
    return items.flatMap((v) => {
      if (v.end <= left) return [v];
      if (v.start >= right)
        return [{ ...v, start: v.start + d, end: v.end + d }];
      if (atomic && v.start >= left && v.end <= right) return [];
      if (atomic && left < right && (v.start > left || v.end < right)) {
        // A replacement spanning two annotations must not bind both to the replacement.
        const start = v.start < left ? v.start : right + d,
          end = v.end > right ? v.end + d : left;
        return start < end ? [{ ...v, start, end }] : [];
      }
      const start = Math.min(left, v.start),
        end = Math.max(right, v.end) + d;
      if (end <= start || (atomic && /[\r\n]/.test(after.slice(start, end))))
        return [];
      return [{ ...v, start, end }];
    });
  }
  return {
    ...r,
    runs: move(r.runs),
    rubies: move(r.rubies, true),
    tcy: move(r.tcy, true),
  };
}
export function clearRange(r: Rich, range: Range) {
  return {
    ...r,
    runs: r.runs.flatMap((v) =>
      !overlaps(range, v)
        ? [v]
        : [
            ...(v.start < range.start ? [{ ...v, end: range.start }] : []),
            ...(v.end > range.end ? [{ ...v, start: range.end }] : []),
          ],
    ),
    rubies: r.rubies.filter((v) => !overlaps(range, v)),
    tcy: r.tcy.filter((v) => !overlaps(range, v)),
  };
}
