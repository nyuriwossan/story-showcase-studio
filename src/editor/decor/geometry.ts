import type { Geometry, Decor } from "./catalog";
import { openShape } from "./catalog";
import type { C } from "../photo/sampling";
export const tau = 2 * Math.PI;
export function polygon(
  n: number,
  w: number,
  h: number,
  inner = 1,
  start = -Math.PI / 2,
) {
  const p = new Path2D(),
    count = inner === 1 ? n : n * 2;
  for (let i = 0; i < count; i++) {
    const a = start + (tau * i) / count,
      k = i % 2 ? inner : 1;
    p.lineTo((Math.cos(a) * w * k) / 2, (Math.sin(a) * h * k) / 2);
  }
  p.closePath();
  return p;
}
export function path(d: Geometry, w: number, h: number) {
  const p = new Path2D(),
    x = w / 2,
    y = h / 2,
    r = Math.min(x, y),
    b = d.bend / 100;
  switch (d.shape) {
    case "四角形":
      p.rect(-x, -y, w, h);
      break;
    case "角丸四角形":
      p.roundRect(-x, -y, w, h, Math.min(r, d.radius));
      break;
    case "円":
      p.arc(0, 0, r, 0, tau);
      break;
    case "楕円":
      p.ellipse(0, 0, x, y, 0, 0, tau);
      break;
    case "三角形":
      p.moveTo(0, -y);
      p.lineTo(x, y);
      p.lineTo(-x, y);
      p.closePath();
      break;
    case "菱形":
      return polygon(4, w, h);
    case "五角形":
      return polygon(5, w, h);
    case "六角形":
      return polygon(6, w, h);
    case "八角形":
      return polygon(8, w, h, 1, Math.PI / 8);
    case "星":
      return polygon(d.sides, w, h, d.depth / 100);
    case "多角形":
      return polygon(d.sides, w, h);
    case "ハート":
      p.moveTo(0, y);
      p.bezierCurveTo(-1.94 * x, -0.18 * y, -0.63 * x, -1.61 * y, 0, -0.66 * y);
      p.bezierCurveTo(0.63 * x, -1.61 * y, 1.94 * x, -0.18 * y, 0, y);
      p.closePath();
      break;
    case "直線":
      p.moveTo(-x, 0);
      p.lineTo(x, 0);
      break;
    case "矢印": {
      const a = x * (1 - (2 * d.depth) / 100);
      p.moveTo(-x, -y * 0.32);
      p.lineTo(a, -y * 0.32);
      p.lineTo(a, -y);
      p.lineTo(x, 0);
      p.lineTo(a, y);
      p.lineTo(a, y * 0.32);
      p.lineTo(-x, y * 0.32);
      p.closePath();
      break;
    }
    case "曲線":
      p.moveTo(-x, b * y * 0.6);
      p.quadraticCurveTo(0, -b * y * 2.5, x, b * y * 0.6);
      break;
    case "波線":
      for (let i = 0; i <= d.sides * 24; i++) {
        const u = i / (d.sides * 24);
        p.lineTo((u - 0.5) * w, Math.sin(u * tau * d.sides) * y * b);
      }
      break;
    case "十字": {
      const a = d.depth / 100;
      p.moveTo(-a * x, -y);
      for (let i = 0; i < 4; i++) {
        const t = (i * tau) / 4,
          c = Math.cos(t),
          s = Math.sin(t);
        for (const [u, v] of [
          [a, -1],
          [a, -a],
          [1, -a],
        ])
          p.lineTo(x * (u * c - v * s), y * (u * s + v * c));
      }
      p.closePath();
      break;
    }
    case "三日月":
      p.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, true);
      p.bezierCurveTo(
        (-r * d.depth) / 80,
        r * 0.48,
        (-r * d.depth) / 80,
        -r * 0.48,
        0,
        -r,
      );
      p.closePath();
      break;
    case "リング":
      p.arc(0, 0, r, 0, tau);
      p.moveTo((r * d.depth) / 100, 0);
      p.arc(0, 0, (r * d.depth) / 100, 0, tau, true);
      break;
    case "扇形":
      p.moveTo(0, 0);
      p.arc(
        0,
        0,
        r,
        ((-90 - d.sweep / 2) * tau) / 360,
        ((-90 + d.sweep / 2) * tau) / 360,
      );
      p.closePath();
      break;
    case "自由形状":
      for (const [a, b] of d.points)
        p.lineTo((a / 100 - 0.5) * w, (b / 100 - 0.5) * h);
      p.closePath();
      break;
  }
  return p;
}
export function stroke(g: C, p: Path2D, d: Decor) {
  if (d.edge === "なし") return;
  g.save();
  g.lineWidth = d.width;
  g.lineJoin = "round";
  g.lineCap = d.line === "点線" ? "round" : d.cap;
  if (d.line === "点線") g.setLineDash([0.01, d.width * 2.3]);
  if (d.line === "破線") g.setLineDash([d.width * 3, d.width * 1.8]);
  if (d.line === "二重線") {
    // On an isolated surface cut the channel before adding the fill underneath.
    g.lineWidth = d.width * 3;
    g.stroke(p);
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = d.width;
  }
  g.stroke(p);
  g.restore();
}
export function pattern(g: C, d: Decor, w: number, h: number, stars: boolean) {
  const step = d.part + d.gap,
    R = Math.hypot(w, h) / 2;
  const n = Math.ceil(R / step) + 3;
  if (n * n > 12500) throw Error("模様が細かすぎます。間隔を広げてください");
  g.save();
  g.rotate((d.direction * tau) / 360);
  g.translate(d.ox % (step * 2), d.oy % (step * 2));
  const star = polygon(5, d.part, d.part, 0.42);
  if (!d.gap && !stars) {
    g.fillStyle = d.color;
    g.fillRect(
      -R - step * 2,
      -R - step * 2,
      2 * R + 4 * step,
      2 * R + 4 * step,
    );
  }
  for (let y = -n; y <= n; y++)
    for (let x = -n; x <= n; x++) {
      const odd = (x + y) % 2;
      g.fillStyle = odd ? d.second : d.color;
      if (stars) {
        g.save();
        g.translate(x * step + (Math.abs(y % 2) * step) / 2, y * step);
        g.rotate(odd ? 0.38 : 0);
        g.fill(star);
        g.restore();
      } else if (d.gap || odd) g.fillRect(x * step, y * step, d.part, d.part);
    }
  g.restore();
}
export function shade(
  g: C,
  mode: string,
  c: string,
  c2: string,
  w: number,
  h: number,
  direction: number,
  opacity = 100,
) {
  const alpha =
    opacity === 100
      ? ""
      : Math.round((255 * opacity) / 100)
          .toString(16)
          .padStart(2, "0");
  if (mode === "単色" || mode === "なし") return c + alpha;
  const rad = (direction * tau) / 360,
    u = Math.cos(rad),
    v = Math.sin(rad),
    r = (Math.abs(u * w) + Math.abs(v * h)) / 2;
  const grad = g.createLinearGradient(-r * u, -r * v, r * u, r * v);
  const colors =
    mode === "金属光沢"
      ? [c2, c, "#fffdf1", c, c2, c, "#fff8d6", c2, c]
      : [c, c2];
  colors.forEach((color, i) =>
    grad.addColorStop(i / (colors.length - 1), color + alpha),
  );
  return grad;
}
export function fill(g: C, p: Path2D, d: Decor, w: number, h: number) {
  if (d.paint === "なし") return;
  g.save();
  g.globalAlpha *= d.fillOpacity / 100;
  if (["市松", "星柄"].includes(d.paint)) {
    g.clip(p);
    pattern(g, d, w, h, d.paint === "星柄");
  } else g.fill(p);
  g.restore();
}
export function vector(g: C, d: Decor, w: number, h: number) {
  const p = path(d, w, h);
  stroke(g, p, d);
  if (!openShape(d.shape)) {
    g.save();
    g.globalCompositeOperation = "destination-over";
    fill(g, p, d, w, h);
    g.restore();
  }
}
