import { textile, engraving, plaque } from "./engraving";
import { type Layer, type Project } from "../model";
import { type Library } from "../storage";
import { type C, axes, surface, release } from "../photo/sampling";
import { sweep } from "../photo/filters";
import { drawText } from "../type/draw";
import { compose } from "../type/layout";
import { material, type Decor } from "./catalog";
import { vector, pattern, shade, stroke, fill, tau } from "./geometry";
import { border, divider, disc, ribbon, emblem, motif } from "./ornaments";
import { paintSVG } from "./svg";
export function cardPadding(d: Decor) {
  return d.pad + (d.id === "DC154" ? 18 : d.id === "DC160" ? 10 : 0);
}
function bubble(g: C, d: Decor, w: number, h: number) {
  const x = w / 2,
    y = h / 2,
    r = Math.min(d.radius, x, y),
    shout = d.id === "DC154",
    think = d.id === "DC153";
  const p = new Path2D();
  if (shout) {
    const n = Math.min(120, Math.max(10, Math.floor((w + h) / 24)));
    for (let i = 0; i < n * 2; i++) {
      const u = i / (n * 2),
        v = u * 2 * (w + h),
        k = i % 2 ? 0 : 10 + Math.sin(i * 8) * 6;
      if (v < w) p.lineTo(-x + v, -y - k);
      else if (v < w + h) p.lineTo(x + k, -y + v - w);
      else if (v < 2 * w + h) p.lineTo(x - (v - w - h), y + k);
      else p.lineTo(-x - k, y - (v - 2 * w - h));
    }
    p.closePath();
  } else if (d.id === "DC155" || d.id === "DC156") {
    const scallop = d.id === "DC156";
    const steps = Math.min(
      50,
      Math.max(5, Math.round(w / (scallop ? 54 : 30))),
    );
    p.moveTo(-x, -y + r);
    for (let side = 0; side < 4; side++) {
      const point = (u: number, v: number): [number, number] =>
        [
          [-x + u, -y - v],
          [x + v, -y + u],
          [x - u, y + v],
          [-x - v, y - u],
        ][side] as [number, number];
      const len = side % 2 ? h : w;
      const count = side % 2 ? Math.max(3, Math.floor((steps * h) / w)) : steps;
      const step = (len - 2 * r) / Math.min(50, count);
      p.quadraticCurveTo(...point(0, 0), ...point(r, 0));
      for (let i = 0; i < Math.min(50, count); i++)
        p.quadraticCurveTo(
          ...point(
            r + step * (i + 0.5),
            scallop ? 18 : Math.sin(i * 5 + side) * 6,
          ),
          ...point(r + step * (i + 1), 0),
        );
    }
    p.closePath();
  } else p.roundRect(-x, -y, w, h, r);
  const horizontal = d.tail === "上" || d.tail === "下",
    half = horizontal ? x : y,
    edge = horizontal ? y : x;
  const sign = d.tail === "左" || d.tail === "上" ? -1 : 1,
    span = Math.min(d.part * 0.39, half * 0.25);
  const center = (d.at / 50 - 1) * Math.max(0, half - r - span);
  const t = new Path2D();
  if (d.tail !== "なし") {
    const xy = (a: number, b: number): [number, number] =>
      horizontal ? [a, sign * b] : [sign * b, a];
    if (think) {
      for (const [q, s] of [
        [0.32, 0.21],
        [0.83, 0.12],
        [1.12, 0.06],
      ]) {
        const [u, v] = xy(center + q * d.part * 0.33, edge + d.part * q);
        t.addPath(disc(u, v, d.part * s));
      }
    } else {
      const base = edge - Math.min(edge / 2, Math.max(2, d.width));
      t.moveTo(...xy(center - span, base));
      t.quadraticCurveTo(
        ...xy(center, edge + d.part * 0.26),
        ...xy(center + span, edge + d.part),
      );
      t.quadraticCurveTo(
        ...xy(center + span * 0.6, edge + d.part * 0.32),
        ...xy(center + span, base),
      );
    }
  }
  stroke(g, t, d);
  fill(g, t, d, w, h);
  fill(g, p, d, w, h);
  stroke(g, p, d);
  if (!think && d.tail !== "なし") fill(g, t, d, w, h);
  g.save();
  g.fillStyle = d.ink;
  if (d.id === "DC159") {
    g.fillRect(-x + 12, -y + 17, 5, h - 34);
    g.fillStyle = d.accent;
    g.fill(disc(x - 21, y - 18, 5));
  }
  if (d.id === "DC160") {
    g.fillRect(-x + 9, -y + 17, 6, (h - 34) / 2);
    g.fillStyle = d.accent;
    g.fillRect(-x + 9, 0, 6, (h - 34) / 2);
  }
  g.restore();
}
function label(g: C, l: Layer) {
  const d = l.decor!,
    card = material(d.id).kind === "card",
    pad = card ? cardPadding(d) : 0;
  const r = Math.min(l.w, l.h) * 0.47;
  const rich = {
    ...l.rich!,
    fit: card ? ("固定" as const) : ("自動縮小" as const),
    min: 4,
  };
  const q = {
    ...l,
    w: card ? l.w - 2 * pad : r * 1.32,
    h: card ? l.h - 2 * pad : r * 0.43,
    rich,
  };
  g.save();
  g.fillStyle = d.txt;
  g.translate(0, card ? 0 : r * 0.04);
  drawText(g, q);
  g.restore();
  if (!card && d.around) {
    const flat = d.id === "DC091";
    const a = {
      ...l,
      text: d.around,
      w: r * 1.8,
      h: flat ? r * 0.22 : 2 * r,
      fontSize: r * 0.128,
      rich: {
        ...rich,
        tracking: r * 0.008,
        wrap: false,
        runs: [],
        rubies: [],
        tcy: [],
      },
    };
    g.save();
    g.fillStyle = d.txt;
    if (flat) {
      g.translate(0, -r * 0.63);
      drawText(g, a);
    } else {
      // Use shaped grapheme runs along the upper rim, preserving the selected face.
      const curved = {
        ...a,
        rich: {
          ...a.rich,
          path: "円弧" as const,
          curve: 122,
          fit: "固定" as const,
        },
      };
      // The arc radius used by Phase 3 depends on the shaped advances.
      const first = compose(curved),
        span = Math.max(1, first.right - first.left);
      curved.rich.curve = Math.max(
        12,
        Math.min(139, (122 * span) / (r * 1.56)),
      );
      const b = compose(curved);
      const scale = Math.min(1, (r * 1.64) / Math.max(1, b.right - b.left));
      g.translate(0, -r * 0.885 - b.top * scale);
      g.scale(scale, scale);
      drawText(g, curved);
    }
    g.restore();
  }
}
function body(g: C, l: Layer, p: Project, lib: Library) {
  const d = l.decor!,
    { w, h } = l,
    kind = material(d.id).kind;
  g.save();
  g.scale(d.flipX ? -1 : 1, d.flipY ? -1 : 1);
  g.lineJoin = "round";
  g.lineCap = "round";
  g.lineWidth = d.width;
  g.fillStyle = shade(g, d.paint, d.color, d.second, w, h, d.direction);
  g.strokeStyle = shade(g, d.edge, d.ink, d.accent, w, h, d.direction);
  const n = +d.id.slice(2);
  if (
    n >= 56 &&
    n <= 150 &&
    ![57, 70, 72, 79, 87, 91, 100, 111, 124, 136].includes(n)
  ) {
    if (kind === "ribbon") plaque(g, d, w, h);
    else engraving(g, d, w, h);
  } else
    switch (kind) {
      case "shape":
        vector(g, d, w, h);
        break;
      case "frame":
      case "corner":
        border(g, d, w, h, kind === "corner");
        break;
      case "rule":
        divider(g, d, w);
        break;
      case "ribbon":
        ribbon(g, d, w, h);
        break;
      case "badge":
        emblem(g, d, w, h);
        break;
      case "card":
        bubble(g, d, w, h);
        break;
      case "pattern": {
        const b = new Path2D();
        b.rect(-w / 2, -h / 2, w, h);
        g.clip(b);
        if (n === 163 || n === 170) pattern(g, d, w, h, n === 170);
        else textile(g, d, w, h);
        break;
      }
      case "asset": {
        const art = p.art?.find((a) => a.id === d.source);
        if (!art) throw Error("装飾の原本が見つかりません");
        if (art.raw) paintSVG(g, art.raw, w, h);
        else {
          g.imageSmoothingQuality = "high";
          g.drawImage(lib.get(d.source)!.image, -w / 2, -h / 2, w, h);
        }
        break;
      }
      default:
        motif(g, d, w, h);
    }
  g.restore();
  if (l.rich) label(g, l);
}
export function drawDecor(g: C, l: Layer, p: Project, lib: Library) {
  const d = l.decor!,
    { w, h } = l,
    [sx, sy] = axes(g),
    k = Math.max(sx, sy);
  const pad =
    4 +
    d.width * 2 +
    d.blur * 2 +
    (material(d.id).kind === "card"
      ? d.part * 1.6 + 20
      : material(d.id).kind === "rule"
        ? d.part
        : Math.min(120, Math.max(w, h) * 0.16));
  const W = Math.ceil((w + 2 * pad) * sx),
    H = Math.ceil((h + 2 * pad) * sy);
  if (W * H > 16777216)
    throw Error("装飾の描画面が大きすぎます。サイズか出力倍率を下げてください");
  const a = surface(W, H, !!d.blur || d.id === "DC087");
  try {
    a.canvas.lang = "ja";
    a.translate(W / 2, H / 2);
    a.scale(sx, sy);
    body(a, l, p, lib);
    if (d.blur) {
      const im = a.getImageData(0, 0, W, H);
      sweep(im.data, W, H, Math.max(1, k * d.blur), "blur");
      a.putImageData(im, 0, 0);
    }
    const show = () =>
      g.drawImage(a.canvas, -W / sx / 2, -H / sy / 2, W / sx, H / sy);
    if (d.shade && d.glow) {
      // Cast both shadows from one silhouette and composite the layer once.
      const extra = Math.ceil(k * Math.max(d.shade * 2.6, d.glow * 2));
      const fx = surface(W + 2 * extra, H + 2 * extra);
      try {
        const offset = fx.canvas.width + extra + W;
        fx.shadowOffsetX = offset + d.shade * k * 0.45;
        fx.shadowOffsetY = d.shade * k * 0.7;
        fx.shadowBlur = d.shade * k;
        fx.shadowColor = d.dark + "cc";
        fx.drawImage(a.canvas, extra - offset, extra);
        fx.shadowOffsetX = fx.shadowOffsetY = 0;
        fx.shadowColor = d.light;
        fx.shadowBlur = d.glow * k;
        fx.drawImage(a.canvas, extra, extra);
        g.drawImage(
          fx.canvas,
          -fx.canvas.width / sx / 2,
          -fx.canvas.height / sy / 2,
          fx.canvas.width / sx,
          fx.canvas.height / sy,
        );
      } finally {
        release(fx);
      }
    } else if (d.shade || d.glow) {
      g.save();
      if (d.shade) {
        g.shadowOffsetX = d.shade * k * 0.45;
        g.shadowOffsetY = d.shade * k * 0.7;
        g.shadowBlur = d.shade * k;
        g.shadowColor = d.dark + "cc";
        show();
      }
      if (d.glow) {
        g.shadowOffsetX = g.shadowOffsetY = 0;
        g.shadowColor = d.light;
        g.shadowBlur = d.glow * k;
        show();
      }
      g.restore();
    } else show();
  } finally {
    release(a);
  }
}
