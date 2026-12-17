import { material, type FX } from "./catalog";
import { inside, random } from "./layout";
import { rgb } from "../photo/filters";
import type { C } from "../photo/sampling";
const clamp = (v: number) => Math.min(1, Math.max(0, v));
function coverage(f: FX, u: number, v: number, w: number, h: number) {
  if (f.placement === "自由範囲") return inside(f.region, u, v) ? 1 : 0;
  const x = u - f.x / 100 + 0.5,
    y = v - f.y / 100 + 0.5,
    a = Math.min(x, 1 - x),
    b = Math.min(y, 1 - y),
    s = f.width / 100;
  const d = Math.hypot((x - 0.5) * w, (y - 0.5) * h) / Math.min(w, h);
  let distance = 0;
  switch (f.placement) {
    case "全面":
      return 1;
    case "左":
      distance = x;
      break;
    case "右":
      distance = 1 - x;
      break;
    case "上":
      distance = y;
      break;
    case "下":
      distance = 1 - y;
      break;
    case "両端":
      distance = a * 2;
      break;
    case "四隅":
      distance = Math.max(a, b) * 2;
      break;
    case "外周":
      distance = Math.min(a, b) * 2;
      break;
    case "中央集中":
      distance = d;
      break;
    case "円形":
      distance = Math.abs(d - s) * 3;
      break;
    case "斜め":
      distance = Math.abs(x - y);
      break;
  }
  return clamp((s - distance) / s) ** (0.3 + f.focus / 30);
}
function wave(g: C, f: FX, w: number, h: number) {
  const r = random(f.seed),
    s = f.max,
    step = s * (1 + f.spread / 360),
    range = Math.hypot(w, h) / 2;
  if (((2 * range) / step + 4) ** 2 * f.detail > 200000)
    throw Error("模様が細かすぎます。サイズを上げてください");
  g.save();
  g.translate(w / 2, h / 2);
  g.rotate((f.angle * Math.PI) / 180);
  g.translate(r() * step, (r() * step) / 2);
  g.lineWidth = f.stroke;
  const n = Math.ceil(range / step) + 2;
  for (let row = -4 * n; row <= 4 * n; row++)
    for (let col = -n; col <= n; col++) {
      const x = (col + (row % 2) * 0.5) * step,
        y = row * step * 0.28;
      g.save();
      g.beginPath();
      g.rect(x - s / 2 - 1, y - s / 2 - 2, s + 2, s / 2 + 3);
      g.clip();

      g.globalCompositeOperation = "destination-out";
      g.fillStyle = "#000";
      g.beginPath();
      g.arc(x, y, s / 2, Math.PI, 2 * Math.PI);
      g.fill();
      g.globalCompositeOperation = "source-over";
      g.strokeStyle =
        f.colors[
          f.palette === "単色"
            ? 0
            : f.palette === "順番"
              ? (row + col + 5 * n) % 3
              : Math.floor(r() * 3)
        ];
      g.beginPath();
      for (let j = 1; j <= f.detail; j++) {
        const radius = (s * j) / (f.detail * 2);
        g.moveTo(x - radius, y);
        g.arc(x, y, radius, Math.PI, Math.PI * 2);
      }
      g.stroke();
      g.restore();
    }
  g.restore();
}
function noise(x: number, y: number, seed: number) {
  let a = Math.imul(x, 1836311903) ^ Math.imul(y, 2971215073) ^ seed;
  a = Math.imul(a ^ (a >>> 16), 0x7feb352d);
  a = Math.imul(a ^ (a >>> 15), 0x846ca68b);
  return ((a ^ (a >>> 16)) >>> 0) / 4294967296;
}
export function field(g: C, f: FX, w: number, h: number) {
  const paper = material(f.id).source === "paper",
    pattern = material(f.id).rendererKind === "模様",
    colors = f.colors.map(rgb);
  if (pattern) (material(f.id).source === "wave" ? wave : tile)(g, f, w, h);
  if (pattern && f.placement === "全面") return;
  const W = g.canvas.width,
    H = g.canvas.height,
    im = g.getImageData(0, 0, W, H),
    a = im.data;
  for (let j = 0; j < H; j++)
    for (let i = 0; i < W; i++) {
      const u = (i + 0.5) / W,
        v = (j + 0.5) / H,
        k = 4 * (j * W + i),
        mask = coverage(f, u, v, w, h);
      if (pattern) {
        a[k + 3] *= mask;
        continue;
      }
      const x = Math.floor((u * w) / f.max),
        y = Math.floor((v * h) / f.max),
        t = noise(x, y, f.seed);
      const q = noise(x, y, f.seed ^ 0x71330721);
      const c =
        colors[
          f.palette === "順番"
            ? (x + y) % 3
            : f.palette === "単色"
              ? 0
              : Math.floor(noise(x, y, f.seed ^ 23515) * 3)
        ];
      const stain =
        paper && f.version === 2
          ? 0.12 +
            Math.pow(Math.hypot(u - 0.5, v - 0.5) * 1.4, 3) * 0.56 +
            noise(x >> 4, y, f.seed) * 0.11 +
            0.17 * noise(x >> 2, y >> 2, f.seed) +
            0.07 * Math.sin(u * 21 + Math.sin(v * 19) * 3)
          : paper
            ? Math.pow(Math.max(Math.abs(u - 0.5), Math.abs(v - 0.5)) * 2, 4) *
                0.56 +
              noise(x >> 3, y, f.seed) * 0.15 +
              (0.5 +
                0.5 *
                  Math.sin(u * 33 + Math.sin(v * 45) * 0.8) *
                  Math.sin(v * 23 + Math.cos(u * 42))) *
                0.17
            : 0;
      if (!paper && q > f.count / 500) continue;
      const value = ((t - 0.5) * f.intensity) / 100;
      for (let n = 0; n < 3; n++)
        a[k + n] = paper
          ? colors[f.palette === "単色" ? 0 : 1][n] * (1 - stain) +
            c[n] * stain +
            value * 56
          : c[n] + value * 88;
      a[k + 3] =
        255 *
        mask *
        clamp(
          paper ? ((stain + 0.32 + value * 0.3) * f.count) / 270 : 0.5 + value,
        );
    }
  g.putImageData(im, 0, 0);
}

function tile(g: C, f: FX, w: number, h: number) {
  const r = random(f.seed),
    radius = Math.hypot(w, h) / 2,
    hemp = f.id === "FX070",
    scan = f.id === "FX073";
  const size = f.max / (hemp ? 1 : 3);
  if (size < 3 || (!scan && (radius / size) ** 2 > 60000))
    throw Error("模様径を大きくしてください");
  g.save();
  g.translate(w / 2, h / 2);
  g.rotate((f.angle * Math.PI) / 180);
  g.translate(r() * size, r() * size);
  const pick = (i: number) =>
    f.colors[
      f.palette === "単色"
        ? 0
        : f.palette === "順番"
          ? Math.abs(i) % 3
          : Math.floor(r() * 3)
    ];
  const count = Math.ceil(radius / size) + 3;
  if (hemp) {
    const path = new Path2D();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      path.addPath(
        new Path2D(
          "M0 0L0 -0.5 0.433013 -0.25 M0 -0.5L0.144338 -0.25 0.433013 -0.25M0.144338 -0.25L0 0",
        ),
        new DOMMatrix().rotate((a * 180) / Math.PI),
      );
    }
    g.scale(size, size);
    g.lineWidth = f.stroke / size;
    for (let i = -2 * count; i <= 2 * count; i++)
      for (let j = -2 * count; j <= 2 * count; j++) {
        g.save();
        g.translate(((j + (i % 2) * 0.5) * Math.sqrt(3)) / 2, i * 0.75);
        g.strokeStyle = pick(i + j);
        g.stroke(path);
        g.restore();
      }
  } else {
    for (let i = -count; i <= count; i++) {
      g.fillStyle = pick(i);
      if (scan) {
        g.fillRect(-radius - size, i * size, 2 * (radius + size), f.stroke);
        continue;
      }
      g.globalAlpha = 0.52;
      g.fillRect(i * size, -radius - size, size * 0.68, 2 * (radius + size));
      g.fillRect(-radius - size, i * size, 2 * (radius + size), size * 0.58);
      g.globalAlpha = 0.86;
      g.beginPath();
      for (let j = -count; j <= count; j++) {
        const x = i * size,
          y = j * size;
        if (f.id === "FX085") {
          if ((i + j) % 2 === 0) g.rect(x, y, size * 0.68, size * 0.58);
        } else {
          g.moveTo(x, y + size);
          g.lineTo(x + size * 0.86, y - size * 0.19);
          g.lineTo(x + size, y);
          g.lineTo(x + size * 0.18, y + size * 1.15);
          g.closePath();
        }
      }
      g.fill();
    }
  }
  g.restore();
}
