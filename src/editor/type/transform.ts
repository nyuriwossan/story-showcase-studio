import { bounds, layout, turn, type Layer, type Page } from "../model";
import { frame } from "./layout";
import { defaults, type Rich } from "./settings";

export const formatOf = (l: Layer) =>
  l.rich ?? { ...defaults(), ja: l.font, latin: l.font };
export function direction(l: Layer, rich: Rich, page: Page) {
  if (rich.vertical === !!l.rich?.vertical) return { rich };
  // Carry the line length to the new inline axis. Keep a frame already
  // oriented for the requested direction, e.g. a manually set tall frame.
  const swap = rich.vertical ? l.w > l.h : l.h > l.w;
  const w = swap ? l.h : l.w,
    h = swap ? l.w : l.h;
  const box = bounds([frame({ ...l, rich, w, h })]);
  const { entries, height } = layout(page);
  const dy = entries.find((e) => e.l.id === l.id)?.dy ?? 0;
  const shift = (min: number, max: number, limit: number) =>
    max - min > limit ? 0 : Math.max(-min, Math.min(0, limit - max));
  return {
    rich,
    w,
    h,
    x: l.x + shift(box.left, box.right, page.width),
    y: l.y + shift(box.top + dy, box.bottom + dy, height),
  };
}
export function scaled(l: Layer, factor: number, ax = 0, ay = 0) {
  const k = l.textScale ?? 1;
  const ratio = Math.max(
    0.01 / k,
    1 / l.w,
    1 / l.h,
    Math.min(factor, 100 / k, 32000 / l.w, 32000 / l.h),
  );
  const b = frame(l);
  const anchor = turn((ax * b.w) / 2, (ay * b.h) / 2, l.angle);
  return {
    textScale: k * ratio,
    w: l.w * ratio,
    h: l.h * ratio,
    x: l.x + (b.x - l.x + anchor.x) * (1 - ratio),
    y: l.y + (b.y - l.y + anchor.y) * (1 - ratio),
  };
}
export function resized(
  l: Layer,
  i: number,
  j: number,
  dx: number,
  dy: number,
) {
  const b = frame(l);
  const d = turn(dx, dy, -l.angle);
  if (i && j) {
    const ratio = 1 + (i * d.x * b.w + j * d.y * b.h) / (b.w * b.w + b.h * b.h);
    return scaled(l, ratio, -i, -j);
  }
  const clamp = (n: number) => Math.max(1, Math.min(32000, n));
  const w = i ? clamp(b.w + i * d.x) : l.w,
    h = j ? clamp(b.h + j * d.y) : l.h;
  const rich = formatOf(l);
  const next = frame({ ...l, w, h, rich });
  const move = turn(
    (i * (next.w - b.w)) / 2,
    (j * (next.h - b.h)) / 2,
    l.angle,
  );
  return {
    w,
    h,
    rich,
    x: l.x + b.x - next.x + move.x,
    y: l.y + b.y - next.y + move.y,
  };
}
