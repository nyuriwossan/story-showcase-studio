import type { FX } from "./catalog";
export function random(seed: number) {
  let n = seed;
  return () => {
    n = (n + 0x6d2b79f5) | 0;
    let t = Math.imul(n ^ (n >>> 15), 1 | n);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const avoids = (f: FX) =>
  f.exclude === "中心を置かない" || f.exclude === "両方";
export const cuts = (f: FX) =>
  f.exclude === "描画を抜く" || f.exclude === "両方";
export function inside({ x, y, w, h }: FX["hole"], u: number, v: number) {
  return u * 100 >= x && v * 100 >= y && u * 100 <= x + w && v * 100 <= y + h;
}
const cache = new Map<string, Point[]>();
export type Point = {
  x: number;
  y: number;
  size: number;
  rotation: number;
  alpha: number;
  color: string;
  asset?: string;
  seed: number;
};
export function points(f: FX, w: number, h: number) {
  const key = JSON.stringify([w, h, f]);
  const hit = cache.get(key);
  if (hit) return hit;
  const out: Point[] = [],
    r = random(f.seed),
    span = f.width / 100,
    taper = () => Math.pow(r(), 1 + f.focus / 35),
    side = () => (r() < 0.5 ? -1 : 1),
    edge = () => (side() > 0 ? (span * taper()) / 2 : 1 - (span * taper()) / 2);
  const total = f.mix.reduce((a, b) => a + b.weight, 0);
  for (let i = 0; i < f.count; i++) {
    let x = r(),
      y = r();
    switch (f.placement) {
      case "左":
        x = taper() * span;
        break;
      case "右":
        x = 1 - taper() * span;
        break;
      case "上":
        y = taper() * span;
        break;
      case "下":
        y = 1 - taper() * span;
        break;
      case "両端":
        x = edge();
        break;
      case "四隅":
        x = edge();
        y = edge();
        break;
      case "斜め":
        y = x + side() * taper() * span;
        break;
      case "中央集中":
      case "円形": {
        const rad =
            f.placement === "円形"
              ? span * (1 - taper() * 0.4)
              : span * taper(),
          a = r() * Math.PI * 2;
        x = 0.5 + (rad * Math.cos(a) * Math.min(w, h)) / w;
        y = 0.5 + (rad * Math.sin(a) * Math.min(w, h)) / h;
        break;
      }
      case "外周":
        if (r() < 0.5) x = edge();
        else y = edge();
        break;
      case "自由範囲":
        x = (f.region.x + x * f.region.w) / 100;
        y = (f.region.y + y * f.region.h) / 100;
        break;
    }
    if (f.placement !== "自由範囲") {
      x += f.x / 100 - 0.5;
      y += f.y / 100 - 0.5;
    }
    const size = f.max - ((f.max - f.min) * r() * f.variation) / 100,
      rotation = ((f.angle + (r() * 2 - 1) * f.spin) * Math.PI) / 180,
      alpha = 1 - (r() * f.scatter) / 100,
      pick = r(),
      color =
        f.colors[
          f.palette === "単色"
            ? 0
            : f.palette === "順番"
              ? i % 3
              : Math.floor(pick * 3)
        ];
    let weight = r() * total;
    const asset = f.mix.find((m) => (weight -= m.weight) < 0)?.asset,
      seed = Math.floor(r() * 4294967296);
    if (x < 0 || x > 1 || y < 0 || y > 1 || (avoids(f) && inside(f.hole, x, y)))
      continue;
    if (f.masks?.length && !permitted(f.masks, x * 100, y * 100)) continue;
    out.push({ x: x * w, y: y * h, size, rotation, alpha, color, asset, seed });
  }
  if (cache.size >= 48) cache.delete(cache.keys().next().value!);
  cache.set(key, out);
  return out;
}

export type Mask = NonNullable<FX["masks"]>[number];
export function permitted(masks: Mask[], x: number, y: number) {
  let accepted = !masks.some((m) => m.mode === "適用");
  for (const { points, mode } of masks) {
    if (mode === "描画") continue;
    let hit = false;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const [a, b] = points[i],
        [c, d] = points[j];
      if (b > y !== d > y && x < a + ((y - b) * (c - a)) / (d - b)) hit = !hit;
    }
    if (hit) {
      if (mode !== "適用") return false;
      accepted = true;
    }
  }
  return accepted;
}
