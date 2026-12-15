import type { Media } from "../storage";
import { surface, release } from "./sampling";
export type Kernel = "cubic" | "lanczos";
function weight(x: number, k: Kernel) {
  x = Math.abs(x);
  if (k === "cubic")
    return x < 1
      ? 1 + x * x * (1.5 * x - 2.5)
      : x < 2
        ? 2 + x * (-4 + x * (2.5 - 0.5 * x))
        : 0;
  const t = x * Math.PI;
  return x < 1e-9
    ? 1
    : x >= 3
      ? 0
      : (3 * Math.sin(t) * Math.sin(t / 3)) / (t * t);
}
// Pixel centers at i+0.5. Widen the support for decimation and normalize
// truncated edge taps. Keep signed weights until final alpha conversion.
function taps(n: number, m: number, k: Kernel) {
  const step = n / m,
    scale = Math.max(1, step),
    radius = (k === "cubic" ? 2 : 3) * scale;
  return Array.from({ length: m }, (_, i) => {
    const center = (i + 0.5) * step - 0.5,
      first = Math.max(0, Math.ceil(center - radius));
    const end = Math.min(n, Math.floor(center + radius) + 1);
    const v = new Float64Array(end - first);
    let sum = 0;
    for (let j = first; j < end; j++)
      sum += v[j - first] = weight((j - center) / scale, k);
    for (let j = 0; j < v.length; j++) v[j] /= sum;
    return { first, v };
  });
}
export function resample(media: Media, w: number, h: number, k: Kernel) {
  const { width: sw, height: sh } = media.asset;
  const out = surface(w, h, true);
  const strip = surface(sw, Math.min(64, sh), true);
  try {
    const cols = taps(sw, w, k),
      rows = taps(sh, h, k),
      result = out.createImageData(w, 1);
    let start = -1,
      bytes = new Uint8ClampedArray();
    const pool: Float32Array[] = [],
      cache = new Map<number, Float32Array>();
    // For anisotropic reductions, stream rows used once instead of caching the whole filter support.
    const maxRows = Math.max(1, Math.floor(8388608 / (w * 16)));
    const sums = new Float64Array(4 * w),
      scratch = new Float32Array(4 * w);
    for (let y = 0; y < h; y++) {
      const { first, v } = rows[y];
      for (const [i, line] of cache)
        if (i < first) {
          cache.delete(i);
          pool.push(line);
        }
      sums.fill(0);
      for (let j = 0; j < v.length; j++) {
        const sy = first + j;
        let line = cache.get(sy);
        if (!line) {
          if (start < 0 || sy < start || sy >= start + strip.canvas.height) {
            start = sy;
            strip.clearRect(0, 0, sw, strip.canvas.height);
            strip.drawImage(media.image, 0, -start);
            bytes = strip.getImageData(0, 0, sw, strip.canvas.height).data;
          }
          const keep = sy >= (rows[y + 1]?.first ?? sh) && cache.size < maxRows;
          line = keep ? (pool.pop() ?? new Float32Array(w * 4)) : scratch;
          if (keep) cache.set(sy, line);
          for (let x = 0; x < w; x++) {
            const col = cols[x];
            let r = 0,
              g = 0,
              b = 0,
              a = 0;
            for (let i = 0; i < col.v.length; i++) {
              const p = 4 * ((sy - start) * sw + col.first + i),
                f = col.v[i] * bytes[p + 3];
              r += f * bytes[p];
              g += f * bytes[p + 1];
              b += f * bytes[p + 2];
              a += f;
            }
            const p = x * 4;
            line[p] = r;
            line[p + 1] = g;
            line[p + 2] = b;
            line[p + 3] = a;
          }
        }
        for (let i = 0; i < w * 4; i++) sums[i] += line[i] * v[j];
      }
      for (let i = 0; i < w * 4; i += 4) {
        const a = sums[i + 3];
        for (let j = 0; j < 3; j++)
          result.data[i + j] = a > 0 ? sums[i + j] / a : 0;
        result.data[i + 3] = a;
      }
      out.putImageData(result, 0, y);
    }
    return out;
  } catch (e) {
    release(out);
    throw e;
  } finally {
    release(strip);
  }
}
