import type { Effects, Photo } from "./settings";
import { fadeAt } from "./mask";
type Bytes = Uint8ClampedArray;
const clamp = (x: number) => Math.max(0, Math.min(1, x));
export function rgb(c: string) {
  return [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
}
function noise(x: number, y: number, seed: number) {
  let n =
    Math.imul(x, 374761393) +
    Math.imul(y, 668265263) +
    Math.imul(seed, 1597334677);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
// Sliding line windows; temporary storage is proportional to the longest side.
export function sweep(
  a: Bytes,
  w: number,
  h: number,
  radius: number,
  mode: "blur" | "alpha" | "expand",
) {
  const r = Math.round(radius);
  if (!r) return;
  const line = new Uint8ClampedArray(Math.max(w, h)),
    q = new Int32Array(line.length);
  const first = mode === "blur" ? 0 : 3;
  if (!first)
    for (let i = 0; i < a.length; i += 4) {
      const t = a[i + 3] / 255;
      for (let c = 0; c < 3; c++) a[i + c] *= t;
    }
  for (let pass = 0; pass < 2; pass++) {
    const len = pass ? h : w,
      step = pass ? 4 * w : 4;
    for (let row = 0; row < (pass ? w : h); row++)
      for (let c = first; c < 4; c++) {
        const start = (pass ? row : row * w) * 4 + c;
        for (let x = 0; x < len; x++) line[x] = a[start + x * step];
        let end = 0,
          sum = 0,
          head = 0,
          tail = 0;
        for (let x = 0; x < len; x++) {
          const hi = Math.min(x + r + 1, len),
            lo = Math.max(0, x - r);
          if (mode === "expand") {
            while (end < hi) {
              while (tail > head && line[q[tail - 1]] <= line[end]) tail--;
              q[tail++] = end++;
            }
            if (head < tail && q[head] < lo) head++;
            a[start + x * step] = line[q[head]];
          } else {
            while (end < hi) sum += line[end++];
            if (x > r) sum -= line[lo - 1];
            a[start + x * step] = sum / (hi - lo);
          }
        }
      }
  }
  if (!first)
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3]) {
        const t = 255 / a[i + 3];
        for (let c = 0; c < 3; c++) a[i + c] *= t;
      }
    }
}
function region(f: Effects, x: number, y: number) {
  return clamp((f.radius - Math.hypot(x * 100 - f.cx, y * 100 - f.cy)) / 4);
}
function tone(d: Bytes, f: Effects) {
  const theta = (f.hue * Math.PI) / 180,
    cos = Math.cos(theta),
    sin = Math.sin(theta),
    sat = 1 + f.saturation / 100,
    gain = Math.pow(2, f.contrast / 70),
    bias = f.brightness * 2.55;
  const low = rgb(f.dark),
    high = rgb(f.light);
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue;
    let r =
        (d[i] - 128) * gain + 128 + bias + f.temperature * 0.95 + f.tint * 0.32,
      g = (d[i + 1] - 128) * gain + 128 + bias - f.tint * 0.8,
      b =
        (d[i + 2] - 128) * gain +
        128 +
        bias -
        f.temperature * 0.95 +
        f.tint * 0.32;
    const l = 0.299 * r + 0.587 * g + 0.114 * b;
    const u = (b - l) * 0.564,
      v = (r - l) * 0.713;
    r = l + ((u * sin + v * cos) * sat) / 0.713;
    b = l + ((u * cos - v * sin) * sat) / 0.564;
    g = (l - 0.299 * r - 0.114 * b) / 0.587;
    for (let j = 0; j < 3; j++) {
      let t = j === 0 ? r : j === 1 ? g : b;
      t += ((l - t) * f.mono) / 100;
      t += ((l * (j === 0 ? 1.3 : j === 1 ? 1.12 : 0.86) - t) * f.sepia) / 100;
      t += ((low[j] + ((high[j] - low[j]) * l) / 255 - t) * f.duo) / 100;
      d[i + j] = t + ((255 - 2 * t) * f.invert) / 100;
    }
  }
}
function texture(d: Bytes, w: number, h: number, f: Effects, k: number) {
  if (f.blur) sweep(d, w, h, Math.max(1, k * f.blur), "blur");
  for (const mode of ["partial", "soft", "sharpen"] as const) {
    if (!f[mode]) continue;
    const tmp = d.slice();
    sweep(
      tmp,
      w,
      h,
      Math.max(
        1,
        k * (mode === "partial" ? f.partial : mode === "soft" ? 6 : 1),
      ),
      "blur",
    );
    for (let i = 0; i < d.length; i += 4) {
      const t =
        mode === "partial"
          ? region(f, ((i / 4) % w) / w, Math.floor(i / 4 / w) / h)
          : mode === "soft"
            ? f.soft * 0.01
            : -f.sharpen * 0.018;
      for (let j = 0; j < (mode === "partial" ? 4 : 3); j++)
        d[i + j] += t * (tmp[i + j] - d[i + j]);
    }
  }
  if (!f.vignette && !f.grain) return;
  for (let i = 0; i < d.length; i += 4) {
    const x = (i / 4) % w,
      y = Math.floor(i / 4 / w),
      v =
        1 -
        f.vignette *
          0.01 *
          clamp(((x / w - 0.5) ** 2 + (y / h - 0.5) ** 2) * 3.4);
    const t =
      f.grain * (noise(Math.floor(x / k), Math.floor(y / k), f.seed) - 0.5);
    for (let j = 0; j < 3; j++) d[i + j] = d[i + j] * v + t;
  }
}
function special(d: Bytes, w: number, h: number, f: Effects, k: number) {
  if (f.mosaic) {
    const step = Math.max(1, Math.round(k * f.mosaic));
    for (let y = 0; y < h; y += step)
      for (let x = 0; x < w; x += step) {
        const start = Math.min(h - 1, y + Math.floor(step / 2)),
          center = Math.min(w - 1, x + Math.floor(step / 2)),
          i = 4 * (start * w + center);
        for (let row = y; row < Math.min(y + step, h); row++)
          for (let col = x; col < Math.min(x + step, w); col++) {
            const o = 4 * (row * w + col);
            for (let j = 0; j < 4; j++) d[o + j] = d[i + j];
          }
      }
  }
  const local = rgb(f.localColor),
    sil = rgb(f.silhouetteColor);
  const src = f.shift || f.glitch ? d.slice() : d;
  for (let y = 0; y < h; y++) {
    const glitch = noise(Math.floor(y / (k * 8)), 4, f.seed);
    const dx =
      glitch < f.glitch * 0.006 ? Math.round((glitch - 0.3) * w * 0.18) : 0;
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4,
        x0 = (x + w + dx) % w,
        amount = f.local ? f.local * 0.01 * region(f, x / w, y / h) : 0;
      if (dx) d[i + 3] = src[(y * w + x0) * 4 + 3];
      for (let j = 0; j < 3; j++) {
        const u = Math.min(
          w - 1,
          Math.max(0, x0 + (1 - j) * Math.round(k * f.shift)),
        );
        let v = src[(y * w + u) * 4 + j];
        v += (local[j] - v) * amount;
        d[i + j] = v + ((sil[j] - v) * f.silhouette) / 100;
      }
    }
  }
  if (f.scratch)
    for (let n = 0; n < Math.ceil(f.scratch * 0.6); n++) {
      const x = Math.floor(noise(n, 8, f.seed) * w),
        y0 = Math.floor(noise(n, 4, f.seed) * h * 0.85);
      for (let y = y0; y < Math.min(h, y0 + h * 0.35); y++) {
        const i = (y * w + x) * 4;
        for (let j = 0; j < 3; j++) d[i + j] += 100;
      }
    }
}
function any(f: Effects, keys: (keyof Effects)[]) {
  return keys.some((k) => !!f[k]);
}
export function filterPixels(
  g: CanvasRenderingContext2D,
  ph: Photo,
  bg: string,
  scale: number,
) {
  const f = ph.fx,
    cut = ph.cut,
    fade = ph.fade;
  const color = any(f, [
    "brightness",
    "contrast",
    "saturation",
    "hue",
    "temperature",
    "tint",
    "mono",
    "sepia",
    "duo",
    "invert",
  ]);
  const surface = any(f, [
    "blur",
    "partial",
    "soft",
    "sharpen",
    "vignette",
    "grain",
  ]);
  const extra = any(f, [
    "shift",
    "glitch",
    "mosaic",
    "silhouette",
    "local",
    "scratch",
  ]);
  if (!color && !surface && !extra && !cut.key && fade.direction === "なし")
    return;
  const w = g.canvas.width,
    h = g.canvas.height,
    im = g.getImageData(0, 0, w, h),
    d = im.data;
  if (cut.key) {
    const [r, g0, b] = rgb(cut.color);
    for (let i = 0; i < d.length; i += 4) {
      const t =
        (Math.hypot(d[i] - r, d[i + 1] - g0, d[i + 2] - b) * 100) / 441.673;
      d[i + 3] *= clamp((t - cut.tolerance) / Math.max(0.0001, cut.softness));
    }
  }
  for (const key of f.order.split(" → ")) {
    if (key === "色調" && color) tone(d, f);
    if (key === "質感" && surface) texture(d, w, h, f, scale);
    if (key === "特殊" && extra) special(d, w, h, f, scale);
  }
  if (fade.direction !== "なし") {
    const b = rgb(bg);
    for (let i = 0; i < d.length; i += 4) {
      const a = fadeAt(
        fade,
        (((i / 4) % w) + 0.5) / w,
        (Math.floor(i / 4 / w) + 0.5) / h,
      );
      if (fade.method === "透明度") d[i + 3] *= 1 - a;
      else for (let j = 0; j < 3; j++) d[i + j] += (b[j] - d[i + j]) * a;
    }
  }
  g.putImageData(im, 0, 0);
}
