import type { Layer } from "../model";
import { sweep, rgb } from "../photo/filters";
import { surface, release, axes, type C } from "../photo/sampling";
import { compose, setFont, type Piece } from "./layout";
import type { Effect, Rich } from "./settings";
const radians = (n: number) => (n * Math.PI) / 180;
function frost(g: C, x: number, y: number, w: number, h: number, r: number) {
  const m = g.getTransform(),
    radius = Math.max(1, Math.round(r * Math.max(...axes(g))));
  const corners = [x, x + w].flatMap((a) =>
    [y, y + h].map((b) => m.transformPoint({ x: a, y: b })),
  );
  const left = Math.max(
    0,
    Math.floor(Math.min(...corners.map((c) => c.x))) - radius,
  );
  const top = Math.max(
    0,
    Math.floor(Math.min(...corners.map((c) => c.y))) - radius,
  );
  const width =
    Math.min(
      g.canvas.width,
      Math.ceil(Math.max(...corners.map((c) => c.x))) + radius,
    ) - left;
  const height =
    Math.min(
      g.canvas.height,
      Math.ceil(Math.max(...corners.map((c) => c.y))) + radius,
    ) - top;
  if (width <= 0 || height <= 0) return;
  const buf = surface(width, height, true);
  try {
    const image = g.getImageData(left, top, width, height);
    sweep(image.data, width, height, radius, "blur");
    buf.putImageData(image, 0, 0);
    g.save();
    g.clip();
    g.resetTransform();
    g.drawImage(buf.canvas, left, top);
    g.restore();
  } finally {
    release(buf);
  }
}
function back(g: C, r: Rich, b: ReturnType<typeof compose>) {
  if (r.plate === "なし" || !b.pieces.length) return;
  const x = b.left - r.pad,
    y = b.top - r.pad,
    w = b.right - b.left + 2 * r.pad,
    h = b.bottom - b.top + 2 * r.pad;
  g.save();
  g.globalAlpha *= r.alpha;
  g.translate(x, y);
  g.fillStyle = r.paper;
  g.strokeStyle = r.edge;
  g.lineWidth = r.border || 2;
  g.beginPath();
  switch (r.plate) {
    case "リボン":
      g.moveTo(-h * 0.22, 0);
      g.lineTo(w + h * 0.22, 0);
      g.lineTo(w, h * 0.5);
      g.lineTo(w + h * 0.22, h);
      g.lineTo(-h * 0.22, h);
      g.lineTo(0, h * 0.5);
      g.closePath();
      break;
    case "マーカー":
      g.rotate(-0.025);
      g.rect(0, h * 0.56, w, h * 0.38);
      break;
    case "筆跡":
      for (let i = 0; i < 36; i++) {
        const y = (i * h) / 36;
        g.fillRect(-Math.sin(i * 4) * 15, y, w + Math.sin(i * 9) * 22, h / 34);
      }
      break;
    case "古紙":
      for (let i = 0; i <= 60; i++)
        g.lineTo((i * w) / 60, Math.sin(i * 41) * 3);
      for (let i = 60; i >= 0; i--)
        g.lineTo((i * w) / 60, h + Math.cos(i * 32) * 3);
      g.closePath();
      break;
    case "吹き出し":
      g.roundRect(0, 0, w, h, r.radius);
      g.moveTo(w * 0.27, h);
      g.lineTo(w * 0.21, h + 18);
      g.lineTo(w * 0.16, h);
      break;
    case "見出しラベル":
      g.roundRect(0, 0, w, h, r.radius);
      g.fillStyle = r.edge;
      g.fillRect(-9, 0, 9, h);
      g.fillStyle = r.paper;
      break;
    default:
      g.roundRect(0, 0, w, h, r.radius);
  }
  if (r.plate === "グラデーション帯") {
    const grad = g.createLinearGradient(0, 0, w, 0);
    grad.addColorStop(0, r.paper);
    grad.addColorStop(1, r.edge);
    g.fillStyle = grad;
  }
  if (r.plate === "すりガラス") {
    frost(g, 0, 0, w, h, r.frost);
    g.globalAlpha *= 0.25;
  }
  if (r.plate === "装飾枠") {
    g.strokeRect(-5, -5, w + 10, h + 10);
    g.stroke();
  } else g.fill();
  if (r.border) g.stroke();
  if (r.plate === "古紙") {
    g.clip();
    g.fillStyle = r.edge;
    g.globalAlpha *= 0.24;
    for (let i = 1; i < 600; i++)
      g.fillRect(
        w * (0.5 + 0.5 * Math.sin(21 * i)),
        h * (0.5 + 0.5 * Math.cos(i * 4)),
        1 + (i % 4),
        1,
      );
  }
  g.restore();
}
function gradient(g: C, e: Effect, w: number, h: number) {
  const a = radians(e.angle),
    d = (Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a))) / 2 || 1;
  const dx = d * Math.cos(a),
    dy = d * Math.sin(a);
  const grad = g.createLinearGradient(-dx, -dy, dx, dy);
  if (e.kind === "虹色")
    ["#ec3055", "#ff842c", "#ffd343", "#30b67b", "#298afa", "#913dd7"].forEach(
      (c, i) => grad.addColorStop(i / 5, c),
    );
  else {
    for (const s of e.stops) grad.addColorStop(s.at, s.color);
    if (e.kind === "金属光沢")
      for (const [i, c] of [
        e.second,
        "#ffffff",
        e.color,
        e.second,
        e.color,
      ].entries())
        grad.addColorStop([0.23, 0.43, 0.47, 0.76, 0.95][i], c);
  }
  return grad;
}
// Process only the glyph mask. Never erase the photograph under distressed text.
function masked(g: C, p: Piece, fx: Effect[], base: string | CanvasGradient) {
  const k = Math.max(...axes(g)),
    pad = p.size * 0.8;
  const w = Math.ceil((p.width + 2 * pad) * k),
    h = Math.ceil((p.size + 2 * pad) * k);
  const tmp = surface(w, h, true);
  try {
    tmp.translate(w / 2, h / 2);
    tmp.scale(k, k);
    setFont(tmp, p);
    tmp.textAlign = "center";
    tmp.textBaseline = "middle";
    tmp.fillStyle = base;
    tmp.fillText(p.text, 0, 0);
    const image = tmp.getImageData(0, 0, w, h),
      a = image.data;
    for (const e of fx) {
      if (e.kind === "内側発光") {
        const blur = a.slice(),
          color = rgb(e.color);
        sweep(blur, w, h, Math.max(1, (k * e.blur * p.size) / 300), "alpha");
        for (let i = 3; i < a.length; i += 4)
          if (a[i]) {
            const m = Math.min(1, ((255 - blur[i]) / 208) * e.strength);
            for (let j = 0; j < 3; j++)
              a[i - 3 + j] += (color[j] - a[i - 3 + j]) * m;
          }
      } else if (e.kind === "かすれ") {
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++) {
            const n =
              Math.sin(
                Math.floor(x / k / Math.max(1, e.width)) * 12.98 +
                  Math.floor(y / k) * 78.23,
              ) * 43758;
            if (n - Math.floor(n) < e.strength) a[(y * w + x) * 4 + 3] = 0;
          }
      }
    }
    tmp.putImageData(image, 0, 0);
    g.drawImage(tmp.canvas, -w / k / 2, -h / k / 2, w / k, h / k);
  } finally {
    release(tmp);
  }
}
function run(g: C, p: Piece, r: Rich, ink: string) {
  g.save();
  g.translate(p.x, p.y);
  g.rotate(radians(p.angle));
  g.transform(p.sx, 0, -Math.tan(radians(r.slant)), p.sy, 0, 0);
  setFont(g, p);
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.lineJoin = "round";
  const fx = p.role === "body" ? [...r.fx, ...p.fx] : [],
    k = Math.max(...axes(g));
  const w = p.width,
    h = p.size;
  let base: string | CanvasGradient = p.ink ?? ink;
  let hollow = false;
  g.globalAlpha *= p.alpha;
  for (const e of fx) if (e.kind === "半透明") g.globalAlpha *= e.strength;
  const stroke = (color: string, width: number) => {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.strokeText(p.text, 0, 0);
  };
  for (const e of fx) {
    g.save();
    g.globalAlpha *= e.strength;
    const x = e.distance * Math.cos(radians(e.angle)),
      y = e.distance * Math.sin(radians(e.angle));
    g.fillStyle = e.color;
    switch (e.kind) {
      case "グラデーション":
      case "金属光沢":
      case "虹色":
        base = gradient(g, e, w, h);
        break;
      case "二重縁取り":
        stroke(e.second, e.width * 4);
        stroke(e.color, e.width * 2);
        break;
      case "縁取り":
        stroke(e.color, e.width * 2);
        break;
      case "中抜き":
        hollow = true;
        stroke(e.color, e.width);
        break;
      case "影":
      case "外側発光":
      case "ネオン": {
        const neon = e.kind === "ネオン",
          shadow = e.kind === "影";
        g.shadowColor = e.color;
        g.shadowBlur = e.blur * k;
        g.shadowOffsetX = shadow ? x * k : 0;
        g.shadowOffsetY = shadow ? y * k : 0;
        g.fillText(p.text, 0, 0);
        if (neon) {
          stroke(e.color, e.width);
          g.shadowBlur *= 2;
          stroke(e.second, e.width / 2);
        }
        break;
      }
      case "立体":
        for (let i = Math.ceil(e.distance); i > 0; i--)
          g.fillText(p.text, (x * i) / e.distance, (y * i) / e.distance);
        break;
      case "グリッチ":
        for (let i = 0; i < 6; i++) {
          g.save();
          g.beginPath();
          g.rect(
            -w / 2 - e.distance,
            ((i - 3) * h) / 6,
            w + 2 * e.distance,
            h / 9,
          );
          g.clip();
          g.fillStyle = i % 2 ? e.second : e.color;
          g.fillText(p.text, (i % 2 ? 1 : -1) * e.distance, 0);
          g.restore();
        }
        break;
      case "背景付き":
        g.fillRect(
          -w / 2 - e.width,
          -h / 2 - e.width,
          w + 2 * e.width,
          h + 2 * e.width,
        );
        break;
      case "下線":
      case "上線":
      case "打ち消し": {
        const side =
          e.kind === "打ち消し"
            ? 0
            : (e.kind === "上線" ? -1 : 1) * (h / 2 + e.distance);
        if (r.vertical && !p.sideways) g.fillRect(-side, -h / 2, e.width, h);
        else g.fillRect(-w / 2, side, w, e.width);
      }
    }
    g.restore();
  }
  if (!hollow) {
    if (fx.some((e) => e.kind === "内側発光" || e.kind === "かすれ"))
      masked(g, p, fx, base);
    else {
      g.fillStyle = base;
      g.fillText(p.text, 0, 0);
    }
  }
  g.restore();
}
export function drawText(g: C, l: Layer) {
  const b = compose(l),
    r = l.rich!,
    ink = String(g.fillStyle);
  const k = l.textScale ?? 1;
  g.translate((l.w / k - b.w) / 2, (b.h - l.h / k) / 2);
  g.rotate(radians(r.rotation));
  back(g, r, b);
  for (const p of b.pieces) run(g, p, r, ink);
}
