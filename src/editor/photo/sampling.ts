import { resample } from "./kernels";
import type { Media } from "../storage";
export type C = CanvasRenderingContext2D;
export function surface(w: number, h: number, read = false) {
  if (w * h > 16777216 || Math.max(w, h) > 16384)
    throw Error("加工用の画像が大きすぎます。倍率か出力サイズを下げてください");
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d", { willReadFrequently: read });
  if (!g) throw Error("作業メモリ不足です。寸法を下げてください");
  return g;
}
export function release(g: C) {
  g.canvas.width = g.canvas.height = 0;
}
export function axes(g: C) {
  const m = g.getTransform();
  return [Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)];
}
// Exact pixel-area integration in premultiplied sRGB. Stream input rows
// in strips so a large original never needs a second full-size RGBA buffer.
export function areaSample(media: Media, w: number, h: number) {
  const { width: sw, height: sh } = media.asset;
  const a = surface(sw, Math.min(96, sh), true),
    b = surface(w, h);
  const row = new Float64Array(w * 4),
    result = b.createImageData(w, 1);
  const sx = sw / w,
    sy = sh / h,
    scale = sx * sy;
  let offset = -1,
    bytes = new Uint8ClampedArray();
  try {
    for (let y = 0; y < h; y++) {
      row.fill(0);
      const bottom = Math.min(sh, (y + 1) * sy);
      for (let j = Math.floor(y * sy); j < bottom; j++) {
        if (offset < 0 || j >= offset + a.canvas.height) {
          offset = j;
          a.clearRect(0, 0, sw, a.canvas.height);
          a.drawImage(media.image, 0, -offset);
          bytes = a.getImageData(0, 0, sw, a.canvas.height).data;
        }
        const vy = Math.min(j + 1, bottom) - Math.max(j, y * sy);
        for (let x = 0; x < w; x++) {
          const right = Math.min(sw, (x + 1) * sx),
            r = x * 4;
          for (let i = Math.floor(x * sx); i < right; i++) {
            const k = ((j - offset) * sw + i) * 4,
              t =
                bytes[k + 3] *
                vy *
                (Math.min(right, i + 1) - Math.max(i, x * sx));
            row[r] += bytes[k] * t;
            row[r + 1] += bytes[k + 1] * t;
            row[r + 2] += bytes[k + 2] * t;
            row[r + 3] += t;
          }
        }
      }
      for (let k = 0; k < row.length; k += 4) {
        const alpha = row[k + 3],
          d = result.data;
        for (let c = 0; c < 3; c++) d[k + c] = alpha ? row[k + c] / alpha : 0;
        d[k + 3] = alpha / scale;
      }
      b.putImageData(result, 0, y);
    }
    return b;
  } catch (e) {
    release(b);
    throw e;
  } finally {
    release(a);
  }
}
export type Pass = "draft" | "proof" | "output";
export function raster(
  g: C,
  media: Media,
  w: number,
  h: number,
  pass: Pass,
  legacy = false,
  detail = false,
) {
  const [kx, ky] = axes(g),
    { width: sw, height: sh } = media.asset;
  // Canvas transform round trips can move 542.5 to either side of a tie.
  const nearest = (n: number) => Math.round(n + Math.max(1, n) * 1e-7);
  const tw = Math.min(sw, Math.max(1, nearest(w * kx))),
    th = Math.min(sh, Math.max(1, nearest(h * ky)));
  g.imageSmoothingEnabled = true;
  if ("imageSmoothingQuality" in g)
    g.imageSmoothingQuality = legacy || pass === "draft" ? "low" : "high";
  let sampled: C | undefined;
  try {
    if (
      !legacy &&
      pass !== "draft" &&
      (tw / sw < 0.85 || th / sh < 0.85) &&
      tw * th <= 16777216
    )
      sampled = detail
        ? resample(media, tw, th, "lanczos")
        : areaSample(media, tw, th);
    g.drawImage(sampled?.canvas ?? media.image, -w / 2, -h / 2, w, h);
  } finally {
    if (sampled) release(sampled);
  }
}
