import { material, type FX } from "./catalog";
import { points, cuts, type Point } from "./layout";
import { field } from "./fields";
import { motif } from "./motifs";
import { sweep } from "../photo/filters";
import { surface, release, axes, type C, type Pass } from "../photo/sampling";
import type { Library } from "../storage";
import type { Layer } from "../model";
function soften(g: C, blur: number) {
  if (!blur) return;
  const { width: w, height: h } = g.canvas;
  const im = g.getImageData(0, 0, w, h);
  sweep(im.data, w, h, Math.max(1, blur), "blur");
  g.putImageData(im, 0, 0);
}
function edges(g: C, f: FX, w: number, h: number, bg: string, alpha: boolean) {
  g.save();
  const mix = !alpha && f.edge === "背景色";
  for (const [i, d] of f.fade.entries()) {
    if (!d || !f.strength) continue;
    const x = i === 1 ? w : 0,
      y = i === 2 ? h : 0;
    const grad = g.createLinearGradient(
      x,
      y,
      x + ([0, -w, 0, w][i] * d) / 100,
      y + ([h, 0, -h, 0][i] * d) / 100,
    );
    const c = mix ? bg : "#000000";
    grad.addColorStop(
      0,
      c +
        Math.round((255 * f.strength) / 100)
          .toString(16)
          .padStart(2, "0"),
    );
    grad.addColorStop(1, c + "00");
    g.globalCompositeOperation = mix ? "source-atop" : "destination-out";
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  }
  if (cuts(f)) {
    const b = f.hole;
    g.clearRect(
      (b.x * w) / 100,
      (b.y * h) / 100,
      (b.w * w) / 100,
      (b.h * h) / 100,
    );
  }
  g.restore();
}
// Read only the preceding layers in this group/page, sampled in local space.
function displace(g: C, back: C, w: number, h: number, f: FX, items: Point[]) {
  const inv = back.getTransform().inverse();
  const snapshot = surface(g.canvas.width, g.canvas.height);
  try {
    snapshot.setTransform(g.getTransform());
    snapshot.translate(w / 2, h / 2);
    snapshot.transform(inv.a, inv.b, inv.c, inv.d, inv.e, inv.f);
    snapshot.drawImage(back.canvas, 0, 0);
    for (const p of items) {
      const dx = Math.cos(p.rotation) * f.intensity * (p.seed % 2 ? 1 : -1),
        dy = Math.sin(p.rotation) * f.intensity * (p.seed % 2 ? 1 : -1);
      g.save();
      g.globalAlpha = p.alpha;
      g.beginPath();
      g.rect(p.x - p.size / 2, p.y - f.detail / 2, p.size, f.detail);
      g.clip();
      g.drawImage(snapshot.canvas, dx, dy, w, h);
      g.restore();
    }
  } finally {
    release(snapshot);
  }
}
function stamps(g: C, f: FX, lib: Library, items: Point[]) {
  let pixels = 0;
  const tints = new Map<string, C>();
  try {
    for (const p of items) {
      g.save();
      g.globalAlpha = p.alpha;
      g.translate(p.x, p.y);
      g.rotate(p.rotation);
      g.scale(p.size, p.size);
      if (p.asset) {
        const img = lib.get(p.asset)?.image;
        if (!img) throw Error("粒子素材が見つかりません");
        const d = Math.max(img.naturalWidth, img.naturalHeight),
          x = img.naturalWidth / d,
          y = img.naturalHeight / d;
        let source: CanvasImageSource = img;
        if (f.tint) {
          const key = p.asset + p.color;
          let t = tints.get(key);
          if (!t) {
            const factor = Math.min(
              d,
              Math.ceil((f.max * Math.max(...axes(g))) / p.size),
            );
            const W = Math.ceil(x * factor),
              H = Math.ceil(y * factor);
            pixels += W * H;
            if (pixels > 5000000)
              throw Error(
                "着色用の素材が大きすぎます。粒子サイズを下げてください",
              );
            t = surface(W, H);
            tints.set(key, t);
            t.drawImage(img, 0, 0, W, H);
            t.globalCompositeOperation = "source-in";
            t.fillStyle = p.color;
            t.fillRect(0, 0, W, H);
          }
          source = t.canvas;
        }
        g.drawImage(source, -x / 2, -y / 2, x, y);
      } else motif(g, f, p);
      g.restore();
    }
  } finally {
    for (const t of tints.values()) release(t);
  }
}
// Retain only small, independent interactive surfaces. Never cache a backdrop,
// a user bitmap or an output pass. Release idle buffers even without edits.
const surfaces = new Map<string, C>();
let retained = 0,
  idle: number | undefined;
function evict() {
  const key = surfaces.keys().next().value!;
  const g = surfaces.get(key)!;
  surfaces.delete(key);
  retained -= g.canvas.width * g.canvas.height;
  release(g);
}
export function drawEffect(
  back: C,
  l: Layer,
  lib: Library,
  bg: string,
  alpha: boolean,
  pass: Pass,
) {
  const { w, h } = l,
    f = l.effect!,
    kind = material(f.id).rendererKind;
  const [kx, ky] = axes(back);
  const quality =
    pass === "draft" ? Math.min(1, 720 / Math.max(w * kx, h * ky)) : 1;
  const W = Math.ceil(w * kx * quality),
    H = Math.ceil(h * ky * quality);
  if (W * H > 12000000)
    throw Error(
      "効果面は1200万画素以内にしてください。倍率・範囲を下げてください",
    );
  const key =
    pass !== "output" && kind !== "歪み" && !f.mix.length && W * H < 1500000
      ? JSON.stringify([w, h, W, H, f, bg, alpha, pass])
      : null;
  const prev = key && surfaces.get(key);
  if (prev) {
    back.drawImage(prev.canvas, -w / 2, -h / 2, w, h);
    return;
  }
  let keep = false;
  const g = surface(W, H, !!f.blur || kind === "質感");
  try {
    g.scale(W / w, H / h);
    const k = Math.max(W / w, H / h);
    if (kind === "模様" || kind === "質感") field(g, f, w, h);
    else {
      const items = points(f, w, h);
      if (kind === "歪み") displace(g, back, w, h, f, items);
      else {
        if (items.reduce((n, p) => n + p.size * p.size, 0) * k * k > 180000000)
          throw Error("粒子の密度かサイズを下げてください");
        stamps(g, f, lib, items);
      }
    }
    soften(g, f.blur * k);
    if (f.glow) {
      const halo = surface(W, H, true);
      try {
        halo.drawImage(g.canvas, 0, 0);
        soften(halo, f.glow * k);
        g.save();
        g.resetTransform();
        g.globalCompositeOperation = "destination-over";
        for (let i = 0; i < 3; i++) g.drawImage(halo.canvas, 0, 0);
        g.restore();
      } finally {
        release(halo);
      }
    }
    edges(g, f, w, h, bg, alpha);
    clipMasks(g, f);
    back.drawImage(g.canvas, -w / 2, -h / 2, w, h);
    if (key) {
      while (retained + W * H > 3000000 || surfaces.size >= 12) evict();
      surfaces.set(key, g);
      keep = true;
      retained += W * H;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => {
        while (surfaces.size) evict();
      }, 15000);
    }
  } finally {
    if (!keep) release(g);
  }
}

// Union each class separately. Soften on the retained side only.
function clipMasks(g: C, f: FX) {
  const masks = f.masks?.filter((m) => m.mode !== "中心");
  if (!masks?.length) return;
  const { width: w, height: h } = g.canvas;
  const m = surface(w, h, true);
  g.save();
  try {
    g.resetTransform();
    if (!masks.some((v) => v.mode === "適用")) m.fillRect(0, 0, w, h);
    for (const include of [true, false]) {
      m.globalCompositeOperation = include ? "source-over" : "destination-out";
      for (const v of masks) {
        if ((v.mode === "適用") !== include) continue;
        m.beginPath();
        for (const [x, y] of v.points) m.lineTo((x * w) / 100, (y * h) / 100);
        m.closePath();
        m.fill("evenodd");
      }
    }
    g.globalCompositeOperation = "destination-in";
    g.drawImage(m.canvas, 0, 0);
    if (f.feather) {
      const im = m.getImageData(0, 0, w, h);
      sweep(
        im.data,
        w,
        h,
        Math.max(1, (Math.min(w, h) * f.feather) / 100),
        "alpha",
      );
      for (let i = 3; i < im.data.length; i += 4)
        im.data[i] = Math.max(0, im.data[i] * 2 - 255);
      m.putImageData(im, 0, 0);
      g.drawImage(m.canvas, 0, 0);
    }
  } finally {
    g.restore();
    release(m);
  }
}
