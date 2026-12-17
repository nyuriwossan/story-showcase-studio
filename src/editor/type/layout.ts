import type { Layer } from "../model";
import { split, type Effect, type Ruby, type Rich } from "./settings";
import { family, forChar, latin, covered, fontVersion } from "./fonts";
const noStart =
  /^[、。，．,.:;!?！？：；・ー〜…‥）］｝〉》」』】〕〗〙〛’”ぁぃぅぇぉっゃゅょァィゥェォッャュョヵヶゝゞ々)\]}]/;
const noEnd = /[（［｛〈《「『【〔〖〘〚‘“(\[{]$/;
const verticalForms: Record<string, string> = Object.fromEntries(
  Array.from(
    "、。，．：；！？…‥（）｛｝〔〕【】《》〈〉「」『』［］",
    (c, i) => [
      c,
      "︑︒︐︒︓︔︕︖︙︰︵︶︷︸︹︺︻︼︽︾︿﹀﹁﹂﹃﹄﹇﹈"[i],
    ],
  ),
);
export type Piece = {
  text: string;
  start: number;
  end: number;
  x: number;
  y: number;
  font: string;
  size: number;
  spacing: number;
  angle: number;
  sx: number;
  sy: number;
  width: number;
  ink?: string;
  alpha: number;
  fx: Effect[];
  role: "body" | "ruby" | "mark";
  sideways?: boolean;
  tcy?: boolean;
};
type Part = Piece & { advance: number; mark?: string };
type Unit = {
  text: string;
  parts: Part[];
  len: number;
  thick: number;
  extra: number;
  ruby?: Ruby;
};
let measure: CanvasRenderingContext2D;
export function setFont(g: CanvasRenderingContext2D, p: Piece) {
  // Measurement and glyph effects can use detached canvases too.
  if (g.canvas.lang !== "ja") g.canvas.lang = "ja";
  g.font = p.font;
  g.fontKerning = "normal";
  if ("letterSpacing" in g) g.letterSpacing = p.spacing + "px";
}
function width(p: Piece) {
  measure ??= document.createElement("canvas").getContext("2d")!;
  setFont(measure, p);
  return measure.measureText(p.text).width;
}
const rad = (degrees: number) => (Math.PI * degrees) / 180;
function compute(l: Layer, r: Rich, f: number) {
  const v = r.vertical,
    path =
      r.path !== "標準" && !v && !r.rubies.length && !l.text.includes("\n");
  // Layout stays in unscaled typographic units. The shared painter scales once.
  const scale = l.textScale ?? 1,
    width0 = l.w / scale,
    height0 = l.h / scale;
  const limit = v ? height0 : width0,
    t = r.tracking;
  const lines: {
    units: Unit[];
    len: number;
    thick: number;
    extra: number;
    first: boolean;
    last: boolean;
  }[] = [];
  const units = split(l.text),
    parts: Part[] = [];
  const tcy = new Map(r.tcy.map((b) => [b.start, b.end]));
  const rubies = new Map(r.rubies.map((b) => [b.start, b]));
  const boundaries = new Set(r.rubies.flatMap((b) => [b.start, b.end]));
  for (let i = 0; i < units.length; i++) {
    const u = units[i],
      runs = r.runs.filter((a) => a.start <= u.start && a.end > u.start);
    const a = Object.assign({}, ...runs) as Partial<import("./settings").Run>;
    let text = u.text,
      end = u.end,
      inline = false,
      sideways = false,
      angle = 0;
    const id = a.font ?? forChar(r, text);
    const size = f * (a.size ?? 1);
    if (v) {
      const explicit = tcy.get(u.start);
      if (explicit) {
        inline = true;
        while (end < explicit) {
          text += units[++i].text;
          end = units[i].end;
        }
      } else if (
        /^\d$/.test(text) &&
        /^\d$/.test(units[i + 1]?.text) &&
        !/^\d$/.test(units[i - 1]?.text) &&
        !/^\d$/.test(units[i + 2]?.text) &&
        !boundaries.has(end) &&
        !tcy.has(end) &&
        !r.runs.some((b) => b.start === end || b.end === end)
      ) {
        inline = true;
        text += units[++i].text;
        end = units[i].end;
      } else if (verticalForms[text] && covered(id, verticalForms[text]))
        text = verticalForms[text];
      else if (latin(text) || /[ー〜～―—]/.test(text) || verticalForms[text]) {
        angle = 90;
        sideways = true;
      }
    }
    const p: Part = {
      text,
      start: u.start,
      end,
      x: 0,
      y: 0,
      size,
      font:
        (a.italic ? "italic " : "") +
        (a.weight ?? r.weight) +
        " " +
        size +
        "px " +
        family(id),
      angle,
      spacing: v || path ? 0 : t,
      sx: r.scaleX,
      sy: r.scaleY,
      ink: a.color,
      alpha: a.opacity ?? 1,
      mark:
        a.mark === "なし" || /^[、。！？「『」』\s]/.test(u.text)
          ? undefined
          : a.mark,
      fx: a.fx ?? [],
      role: "body",
      width: 0,
      advance: 0,
      sideways,
      tcy: inline,
    };
    p.width = width(p);
    if (inline && p.width > size) p.sx *= size / p.width;
    const prev = parts.at(-1);
    // Shape Latin words together even when set sideways. Preserve graphemes at run edges.
    if (
      prev &&
      !path &&
      (!v || (sideways && prev.sideways)) &&
      !p.mark &&
      !prev.mark &&
      latin(u.text) &&
      latin(prev.text) &&
      !/[\s]/.test(text + prev.text) &&
      prev.font === p.font &&
      prev.ink === p.ink &&
      prev.alpha === p.alpha &&
      prev.angle === angle &&
      !boundaries.has(p.start) &&
      !r.runs.some((b) => b.start === p.start || b.end === p.start) &&
      !prev.tcy &&
      !inline
    ) {
      const joined = { ...prev, text: prev.text + p.text, end };
      joined.width = width(joined);
      if (joined.width * joined.sx <= limit || !r.wrap) {
        parts[parts.length - 1] = joined;
        continue;
      }
    }
    parts.push(p);
  }
  let row: Unit[] = [],
    len = 0,
    first = true;
  function flush(last: boolean) {
    const thick = Math.max(
        f * (v ? r.scaleX : r.scaleY),
        ...row.map((b) => b.thick),
      ),
      extra = Math.max(0, ...row.map((b) => b.extra));
    lines.push({ units: row, len, thick, extra, first, last });
    row = [];
    len = 0;
    first = last;
  }
  const push = (b: Unit) => {
    row.push(b);
    len += b.len;
  };
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (/[\r\n]/.test(p.text)) {
      flush(true);
      continue;
    }
    const ruby = rubies.get(p.start),
      group = [p];
    if (ruby) while (group.at(-1)!.end < ruby.end) group.push(parts[++i]);
    let thick = 0,
      extra = 0,
      body = 0;
    for (const a of group) {
      a.advance = Math.max(
        1,
        v
          ? (a.sideways ? a.width * a.sx : a.size * a.sy) + t
          : a.width * a.sx + (path ? t : 0),
      );
      body += a.advance;
      thick = Math.max(thick, a.size * (v ? a.sx : a.sy));
      if (a.mark) extra = Math.max(extra, a.size * 0.38);
    }
    const unit: Unit = {
      text: l.text.slice(p.start, group.at(-1)!.end),
      parts: group,
      len: body,
      thick,
      extra,
      ruby,
    };
    if (ruby) {
      const size = f * ruby.size;
      unit.extra = size + ruby.gap;
      unit.len = Math.max(
        body,
        v
          ? split(ruby.reading).length * size
          : width({
              ...p,
              text: ruby.reading,
              font: "400 " + size + "px " + family(ruby.font),
              spacing: 0,
            }),
      );
    }
    if (
      !path &&
      r.wrap &&
      row.length &&
      len + unit.len + (first ? r.indent : 0) > limit
    ) {
      let cut = row.length;
      while (
        cut &&
        (noEnd.test(row[cut - 1].text) ||
          noStart.test(row[cut]?.text ?? unit.text))
      )
        cut--;
      if (cut) {
        const carried = row.splice(cut);
        len -= carried.reduce((n, b) => n + b.len, 0);
        flush(false);
        carried.forEach(push);
      }
    }
    push(unit);
  }
  flush(true);
  const block = lines.reduce(
    (n, line, i) =>
      n +
      line.thick +
      line.extra +
      (i
        ? (line.first ? r.paragraph : 0) + lines[i - 1].thick * (r.leading - 1)
        : 0),
    0,
  );
  const expand = r.fit === "自動拡張";
  const w = v && expand ? Math.max(width0, block) : width0,
    h = !v && expand ? Math.max(height0, block) : height0;
  const cross = v ? w : h;
  const shift = (space: number, align: string) =>
    align === "中央" ? space / 2 : align === "末尾" ? space : 0;
  let pos = shift(cross - block, r.cross);
  const pieces: Piece[] = [];
  let over = block > cross + 0.01;
  for (const [i, line] of lines.entries()) {
    if (i)
      pos +=
        lines[i - 1].thick * (r.leading - 1) + (line.first ? r.paragraph : 0);
    const center = pos + line.extra + line.thick / 2;
    const spare = limit - line.len - (line.first ? r.indent : 0);
    if (spare < -0.01) over = true;
    const justify =
      !line.last && r.align === "両端" && line.units.length > 1
        ? Math.max(0, spare) / (line.units.length - 1)
        : 0;
    let cursor = shift(spare, r.align) + (line.first ? r.indent : 0);
    const coords = (along: number, c: number) =>
      v
        ? { x: w / 2 - c, y: along - h / 2 }
        : { x: along - w / 2, y: c - h / 2 };
    for (const b of line.units) {
      const gap = (b.len - b.parts.reduce((n, a) => n + a.advance, 0)) / 2;
      let pen = cursor + gap;
      const side = center - line.thick / 2;
      for (const a of b.parts) {
        const at = pen + a.advance / 2;
        const piece = { ...a, ...coords(at, center) };
        const prev = pieces.at(-1);
        if (
          !v &&
          !path &&
          !justify &&
          !b.ruby &&
          !a.mark &&
          prev &&
          prev.role === "body" &&
          prev.y === piece.y &&
          prev.end === a.start &&
          prev.font === a.font &&
          prev.ink === a.ink &&
          prev.alpha === a.alpha &&
          !r.runs.some((x) => x.start === a.start || x.end === a.start) &&
          !boundaries.has(a.start) &&
          !boundaries.has(prev.start)
        ) {
          const origin = prev.x - (prev.width * prev.sx) / 2;
          prev.text += a.text;
          prev.end = a.end;
          prev.width = width(prev);
          prev.x = origin + (prev.width * prev.sx) / 2;
        } else pieces.push(piece);
        if (a.mark && !b.ruby) {
          const size = a.size * 0.3;
          pieces.push({
            ...piece,
            ...coords(at, side - size * 0.6),
            role: "mark",
            text: a.mark,
            size,
            font: size + "px serif",
            spacing: 0,
            width: size,
            angle: 0,
            sx: 1,
            sy: 1,
            fx: [],
          });
        }
        pen += a.advance;
      }
      if (b.ruby) {
        const rb = b.ruby,
          size = f * rb.size;
        const chars = v ? split(rb.reading).map((q) => q.text) : [rb.reading];
        chars.forEach((text, k) => {
          const q: Piece = {
            ...b.parts[0],
            ...coords(
              cursor + b.len / 2 + (k - (chars.length - 1) / 2) * size,
              side - rb.gap - size / 2,
            ),
            ...{ start: rb.start, end: rb.end },
            role: "ruby",
            text,
            font: "400 " + size + "px " + family(rb.font),
            size,
            spacing: 0,
            alpha: 1,
            ink: rb.color,
            fx: [],
            angle: v && /[ー〜～―—]/.test(text) ? 90 : 0,
            sx: 1,
            sy: 1,
          };
          q.width = width(q);
          pieces.push(q);
        });
      }
      cursor += b.len + justify;
    }
    pos += line.extra + line.thick;
  }
  if (path) {
    const body = pieces.filter((p) => p.role === "body"),
      total = Math.max(1, lines[0].len),
      arc = rad(r.curve),
      start = rad(r.startAngle);
    // A mixed title needs arc length proportional to the shaped advances.
    const mid =
      (body[0]?.x ?? 0) -
      ((body[0]?.width ?? 0) * (body[0]?.sx ?? 1)) / 2 +
      total / 2;
    const offsets = new Map(body.map((b) => [b.start, (b.x - mid) / total]));
    for (const q of pieces) {
      const p = offsets.get(q.start) ?? 0;
      const d = q.role === "mark" ? -f * 0.68 : 0;
      let a = 0;
      if (["円形", "円弧", "逆円弧"].includes(r.path)) {
        const circle = r.path === "円形",
          span = circle ? Math.PI * 2 : arc,
          dir = r.path === "逆円弧" ? -1 : 1;
        const radius = circle
          ? (Math.max(f * 1.5, total / span + f * 0.65) * r.curve) / 95
          : total / span + f * 0.48;
        a = start + (circle ? p + 0.5 : p) * span * dir;
        q.x = (radius * dir - d) * Math.sin(a);
        q.y =
          (circle ? 0 : radius * dir * Math.cos(span / 2)) -
          (radius * dir - d) * Math.cos(a);
      } else {
        const phase = p * Math.PI * 2 + start;
        if (r.path === "波形") {
          q.y += (Math.sin(phase) * r.curve) / 3;
          a = Math.atan(
            ((2 / 3) * Math.PI * r.curve * Math.cos(phase)) / total,
          );
        }
        if (r.path === "階段状") {
          q.y += (Math.floor(p * 6 + start) * r.curve) / 6;
          q.x *= 1.15;
        }
        if (r.path === "斜め") {
          a = start - rad(r.curve / 4);
          q.y += Math.sin(a) * q.x * 1.15;
          q.x *= Math.cos(a) * 1.15;
        }
      }
      if (r.tangent) q.angle += (a * 180) / Math.PI;
    }
  }
  let left = Infinity,
    right = -Infinity,
    top = Infinity,
    bottom = -Infinity;
  for (const p of pieces) {
    const a = rad(p.angle),
      dx =
        (p.width * p.sx + Math.abs(Math.tan(rad(r.slant))) * p.size * p.sy) / 2,
      dy = (p.size * p.sy) / 2;
    const x = Math.abs(dx * Math.cos(a)) + Math.abs(dy * Math.sin(a)),
      y = Math.abs(dx * Math.sin(a)) + Math.abs(dy * Math.cos(a));
    left = Math.min(left, p.x - x);
    right = Math.max(right, p.x + x);
    top = Math.min(top, p.y - y);
    bottom = Math.max(bottom, p.y + y);
  }
  if (!pieces.length) left = right = top = bottom = 0;
  if (
    left < -w / 2 - 0.5 ||
    right > w / 2 + 0.5 ||
    top < -h / 2 - 0.5 ||
    bottom > h / 2 + 0.5
  )
    over = true;
  if (r.rotation) {
    const angle = rad(r.rotation);
    for (const x of [left, right])
      for (const y of [top, bottom]) {
        if (
          Math.abs(x * Math.cos(angle) - y * Math.sin(angle)) > w / 2 + 0.5 ||
          Math.abs(y * Math.cos(angle) + x * Math.sin(angle)) > h / 2 + 0.5
        )
          over = true;
      }
  }
  return {
    w,
    h,
    pieces,
    lines: lines.map((a) => a.units.map((b) => b.text).join("")),
    left,
    right,
    top,
    bottom,
    over,
    size: f,
    path,
  };
}
const cache = new WeakMap<
  Layer,
  { key: string; result: ReturnType<typeof compute> }
>();
export function compose(l: Layer) {
  const r = l.rich!,
    key = JSON.stringify([
      fontVersion,
      l.text,
      l.fontSize,
      l.w,
      l.h,
      l.textScale,
      r,
    ]);
  const hit = cache.get(l);
  if (hit?.key === key) return hit.result;
  let result = compute(l, r, l.fontSize);
  if (r.fit === "自動縮小" && result.over && r.min < l.fontSize) {
    let lo = r.min,
      hi = l.fontSize;
    result = compute(l, r, lo);
    if (!result.over)
      for (let i = 0; i < 10; i++) {
        const mid = (hi + lo) / 2,
          test = compute(l, r, mid);
        if (test.over) hi = mid;
        else {
          lo = mid;
          result = test;
        }
      }
  }
  cache.set(l, { key, result });
  return result;
}
export function frame(l: Layer) {
  if (
    l.decor &&
    l.rich &&
    l.rich.fit === "自動拡張" &&
    typeof document !== "undefined"
  ) {
    const d = l.decor,
      pad = d.pad + (d.id === "DC154" ? 18 : d.id === "DC160" ? 10 : 0);
    const q = {
      ...l,
      w: Math.max(l.fontSize * 2, l.w - pad * 2),
      h: Math.max(1, l.h - pad * 2),
    };
    const b = compose(q),
      w = Math.max(b.w, b.right - b.left) + pad * 2,
      h = Math.max(b.h, b.bottom - b.top) + pad * 2;
    const a = rad(l.angle),
      dy = (h - l.h) / 2;
    return { ...l, w, h, x: l.x - dy * Math.sin(a), y: l.y + dy * Math.cos(a) };
  }
  if (l.decor) return l;
  if (!l.rich || l.rich.fit !== "自動拡張" || typeof document === "undefined")
    return l;
  const b = compose(l),
    k = l.textScale ?? 1,
    w = b.w * k,
    h = b.h * k,
    a = rad(l.angle),
    dx = (l.w - w) / 2,
    dy = (h - l.h) / 2;
  return {
    ...l,
    w,
    h,
    x: l.x + dx * Math.cos(a) - dy * Math.sin(a),
    y: l.y + dx * Math.sin(a) + dy * Math.cos(a),
  };
}
