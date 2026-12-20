import faces from "./type/faces";
import { z } from "zod";
import { layout, bounds, type Project, type Page } from "./model";
import { frame, compose } from "./type/layout";
const color = z.string().regex(/^#[a-fA-F0-9]{6}$/),
  text = z.string().max(500),
  num = z.int().min(0).max(16384);
const jp = z
  .string()
  .refine((id) => faces.some((x) => x.id === id && x.lang === "ja"));
export const profile = z.strictObject({
  name: text,
  typography: z
    .strictObject({
      bodyFace: jp,
      titleFace: jp,
      bodySize: z.number().min(4).max(600),
      titleSize: z.number().min(4).max(600),
      bodyLine: z.number().min(1).max(4),
      titleLine: z.number().min(1).max(4),
    })
    .optional(),
  bg: color,
  ink: color,
  title: color,
  accent: color,
  width: num.nullable(),
  margin: num,
  gap: num,
  count: num.nullable(),
  bytes: z.int().positive().nullable(),
  formats: text.nullable(),
  alpha: z.boolean().nullable(),
  date: text,
  source: text,
});
export type Profile = z.infer<typeof profile>;
export const zeta: Profile = {
  name: "ZETA（背景同化を確認・書体と本文色は候補）",
  bg: "#151516",
  ink: "#B9B9BB",
  title: "#E5E7EB",
  accent: "#6728FF",
  width: null,
  margin: 12,
  gap: 8,
  count: null,
  bytes: null,
  formats: null,
  alpha: null,
  typography: {
    bodyFace: "PretendardJP",
    titleFace: "PretendardJP",
    bodySize: 36,
    titleSize: 64,
    bodyLine: 1.6,
    titleLine: 1.3,
  },
  date: "",
  source: "",
};
export const station = z.strictObject({
  profiles: z.array(profile).min(1).max(100),
  active: num,
  colors: z.array(color).max(100),
  stream: z
    .array(
      z.union([
        z.strictObject({ page: text }),
        z.strictObject({ md: z.string().max(30000) }),
      ]),
    )
    .max(500),
  history: z.array(z.strictObject({ date: text, status: text, note: text })),
  prints: z.array(z.strictObject({ id: text, hash: text, date: text })),
  mode: z.enum(["なし", "連続配置", "境界同化"]),
  line: z.boolean(),
  numbers: z.boolean(),
  light: z.boolean(),
  stars: z.boolean().optional(),
  vine: z.boolean().optional(),
  color,
});
export type Station = z.infer<typeof station>;
export const settings = (p: Project): Station =>
  p.publication.station ?? {
    profiles: [zeta],
    active: 0,
    colors: [],
    stream: [
      ...p.publication.pages.map((page) => ({ page })),
      ...(p.publication.markdown ?? []).map((md) => ({ md })),
    ],
    history: [],
    prints: [],
    mode: "なし",
    line: false,
    numbers: false,
    light: false,
    color: "#be92ff",
  };
export function sequence(p: Project) {
  const all = settings(p).stream.flatMap((x) =>
    "page" in x ? p.pages.filter((q) => q.id === x.page) : [],
  );
  return all.filter((q) => !q.hidden && !q.skip);
}
export function continuous(
  g: CanvasRenderingContext2D,
  p: Project,
  q: Page,
  front: boolean,
) {
  const s = p.publication.station;
  if (!s) return;
  const list = sequence(p),
    i = list.findIndex((t) => t.id === q.id);
  if (i < 0) return;
  const k = q.width / 1080,
    h = layout(q).height / k,
    top = list
      .slice(0, i)
      .reduce((n, t) => n + (layout(t).height * 1080) / t.width, 0);
  g.save();
  g.scale(k, k);
  if (!front && s.mode !== "なし" && s.light) {
    for (let j = Math.floor((top - 500) / 640); j * 640 < top + h + 500; j++) {
      const x = 540 + 390 * Math.sin(j * 5),
        y = j * 640 - top,
        r = g.createRadialGradient(x, y, 0, x, y, 500);
      r.addColorStop(0, s.color + "66");
      r.addColorStop(1, s.color + "00");
      g.fillStyle = r;
      g.fillRect(0, y - 500, 1080, 1000);
    }
  }
  if (front && s.mode !== "なし" && (s.stars || s.vine)) {
    // One global ornament grid, including shapes crossing either edge.
    g.save();
    g.translate(0, -top);
    g.strokeStyle = s.color;
    g.fillStyle = s.color;
    for (
      let j = Math.floor(top / 180) - 1;
      j <= Math.ceil((top + h) / 180);
      j++
    ) {
      const y = j * 180;
      if (s.stars) {
        const x = 540 + 424 * Math.sin(j * 3.78);
        g.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 ? 4 : 14;
          g.lineTo(
            x + r * Math.cos((i * Math.PI) / 4),
            y + r * Math.sin((i * Math.PI) / 4),
          );
        }
        g.closePath();
        g.fill();
      }
      if (s.vine)
        for (const x of [36, 1044]) {
          const d = (j % 2 === 0 ? 28 : -28) * (x === 36 ? 1 : -1);
          g.beginPath();
          g.moveTo(x, y);
          g.bezierCurveTo(x + d, y + 60, x + d, y + 120, x, y + 180);
          g.lineWidth = 3;
          g.stroke();
          g.beginPath();
          g.ellipse(
            x + d * 0.75,
            y + 90,
            6,
            14,
            d > 0 ? 0.5 : -0.5,
            0,
            Math.PI * 2,
          );
          g.fill();
        }
    }
    g.restore();
  }
  if (front) {
    if (s.line && s.mode !== "なし") {
      g.strokeStyle = s.color;
      g.lineWidth = 4;
      g.setLineDash([48, 12]);
      g.lineDashOffset = top;
      for (const x of [24, 1056]) {
        g.beginPath();
        g.moveTo(x, 0);
        g.lineTo(x, h);
        g.stroke();
      }
    }
    for (const sign of [1, -1]) {
      const d =
        (sign === 1 ? q.fadeTop : q.fadeBottom) ??
        (s.mode === "境界同化" ? 100 : 0);
      if (!d) continue;
      const y = sign === 1 ? 0 : h,
        r = g.createLinearGradient(0, y, 0, y + sign * d);
      r.addColorStop(0, "black");
      r.addColorStop(1, "transparent");
      g.globalCompositeOperation = "destination-out";
      g.fillStyle = r;
      g.fillRect(0, y, 1080, sign * d);
    }
    g.globalCompositeOperation = "source-over";
    if (s.numbers) {
      g.fillStyle = s.color;
      g.font = "32px sans-serif";
      g.textAlign = "center";
      g.fillText(i + 1 + " / " + list.length, 540, h - 40);
    }
  }
  g.restore();
}
export function cuts(q: Page, max: number, target: number, manual: string) {
  const area = layout(q),
    h = area.height;
  const spans = area.entries
    .filter(({ l }) => l.visible && !l.mark?.parked)
    .flatMap(({ l, dy }) => {
      const b = bounds([frame(l)]);
      // Plain horizontal paragraphs can continue across cuts. Keep special shaping,
      // captions, rotated text, groups and images indivisible.
      const r = l.rich;
      if (
        l.type === "text" &&
        r &&
        !r.vertical &&
        !r.rotation &&
        !l.angle &&
        r.path === "標準" &&
        r.plate === "なし" &&
        !r.fx.length &&
        !r.rubies.length &&
        !r.runs.length &&
        l.mark?.role !== "見" &&
        l.mark?.role !== "題" &&
        !/見出し|タイトル/.test(l.name)
      ) {
        const box = compose(l),
          scale = l.textScale ?? 1,
          mid = l.y + dy + (box.h * scale - l.h) / 2;
        const rows = new Map<number, number>();
        for (const t of box.pieces)
          rows.set(t.y, Math.max(rows.get(t.y) ?? 0, t.size * t.sy * 0.57));
        if (rows.size > 1)
          return [...rows].map(([y, d]) => ({
            a: mid + (y - d) * scale,
            b: mid + (y + d) * scale,
            l,
          }));
      }
      return [{ a: b.top + dy, b: b.bottom + dy, l }];
    })
    .sort((u, v) => u.a - v.a);
  const safe = (n: number) =>
    n >= 64 &&
    h - n >= 64 &&
    !spans.some(
      ({ a, b, l }, i) =>
        a < n &&
        (b > n ||
          ((/見出し|タイトル/.test(l.name) ||
            l.mark?.role === "見" ||
            l.mark?.role === "題") &&
            spans[i + 1]?.a >= n)),
    );
  const candidates = [
    ...new Set([
      ...area.offsets.values(),
      ...spans.slice(1).map((v, i) => Math.floor((spans[i].b + v.a) / 2)),
    ]),
  ]
    .filter(safe)
    .sort((a, b) => a - b);
  const out = [0];
  if (manual.trim()) {
    for (const n of manual
      .trim()
      .split(/[,、\s]+/)
      .map(Number)) {
      if (!Number.isInteger(n) || !safe(n) || n - out.at(-1)! < 64)
        throw Error("分割線が内容と重なるか、間隔が不足しています");
      out.push(n);
    }
  } else if (!max && !target) {
    for (const n of area.offsets.values())
      if (safe(n) && n - out.at(-1)! >= 64) out.push(n);
  } else {
    const step = max || Math.ceil(h / target);
    while (max ? h - out.at(-1)! > step : out.length < target) {
      const start = out.at(-1)!,
        available = candidates.filter((n) => n >= start + 64);
      const n = max
        ? (available.filter((n) => n <= start + step).at(-1) ??
          [start + step, ...spans.map((v) => Math.floor(v.a)).reverse()].find(
            (n) => n >= start + 64 && n <= start + step && safe(n),
          ))
        : available.sort(
            (a, b) => Math.abs(a - start - step) - Math.abs(b - start - step),
          )[0];
      if (!n) {
        if (max)
          throw Error(
            "上限内の安全な分割点がありません。ブロックを分けてください",
          );
        break;
      }
      out.push(n);
      if (target && !max && out.length >= target) break;
    }
  }
  out.push(h);
  if (max && out.some((x, i) => i && x - out[i - 1] > max))
    throw Error("指定高さを超えています");
  return out;
}
