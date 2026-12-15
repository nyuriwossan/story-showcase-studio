import type { Layer } from "../model";
import type { Library } from "../storage";
import { geometry, defaults, type Photo } from "./settings";
import { raster, axes, surface, release, type C, type Pass } from "./sampling";
import { filterPixels, rgb, sweep } from "./filters";
import { path } from "./mask";
const normal = defaults();
function place(
  g: C,
  l: Layer,
  lib: Library,
  ph: Photo,
  pass: Pass,
  second = false,
) {
  const media = lib.get(second ? ph.double.asset! : l.assetId!);
  if (!media) throw Error("参照している画像がありません");
  const c = ph.content,
    box = geometry(
      l.w,
      l.h,
      media.asset.width,
      media.asset.height,
      ph,
      "content",
    );
  g.save();
  try {
    g.translate(box.x, box.y);
    g.rotate((box.angle * Math.PI) / 180);
    g.scale(c.flipX ? -1 : 1, c.flipY ? -1 : 1);
    if (second) {
      g.globalAlpha = ph.double.opacity / 100;
      g.globalCompositeOperation = ph.double.blend;
    }
    raster(g, media, box.w, box.h, pass, ph.legacy);
  } finally {
    g.restore();
  }
}
function crop(g: C, l: Layer, lib: Library, ph: Photo, k: number) {
  const m = ph.mask,
    cut = ph.cut,
    w = g.canvas.width,
    h = g.canvas.height;
  const clip = (layer: C) => {
    g.save();
    g.resetTransform();
    g.globalCompositeOperation = "destination-in";
    g.drawImage(layer.canvas, 0, 0);
    g.restore();
  };
  if (
    m.kind !== "長方形" ||
    m.angle ||
    m.x ||
    m.y ||
    m.width !== 100 ||
    m.height !== 100 ||
    m.feather ||
    m.asset
  ) {
    const a = surface(w, h, true);
    try {
      a.translate(w / 2, h / 2);
      a.scale(w / l.w, h / l.h);
      a.translate((l.w * m.x) / 100, (l.h * m.y) / 100);
      a.rotate((m.angle * Math.PI) / 180);
      a.scale(m.flipX ? -1 : 1, m.flipY ? -1 : 1);
      const mw = (l.w * m.width) / 100,
        mh = (l.h * m.height) / 100;
      a.fillStyle = "white";
      path(a, m, mw, mh);
      a.fill();
      if (m.asset) {
        a.globalCompositeOperation = "destination-in";
        a.drawImage(lib.get(m.asset)!.image, -mw / 2, -mh / 2, mw, mh);
      }
      if (m.feather) {
        const im = a.getImageData(0, 0, w, h);
        sweep(im.data, w, h, Math.max(1, k * m.feather), "alpha");
        // Include the outside of the frame in the soft edge of a full rectangle.
        const r = Math.max(1, k * m.feather);
        for (let y = 0; y < h; y++)
          for (let x = 0; x < w; x++)
            im.data[4 * (y * w + x) + 3] *= Math.min(
              1,
              (Math.min(x, y, w - 1 - x, h - 1 - y) + 0.5) / r,
            );
        a.putImageData(im, 0, 0);
      }
      clip(a);
    } finally {
      release(a);
    }
  }
  if (cut.polygon.length >= 3 || cut.strokes.length) {
    const a = surface(w, h);
    try {
      a.fillStyle = "#fff";
      a.fillRect(0, 0, w, h);
      a.lineCap = a.lineJoin = "round";
      a.strokeStyle = "white";
      for (const stroke of cut.strokes) {
        a.globalCompositeOperation = stroke.restore
          ? "source-over"
          : "destination-out";
        a.lineWidth = stroke.size * 0.01 * Math.min(w, h);
        a.beginPath();
        const [x, y] = stroke.points[0];
        a.moveTo(x * w, y * h);
        for (const point of stroke.points) a.lineTo(point[0] * w, point[1] * h);
        a.lineTo(
          stroke.points.at(-1)![0] * w + 0.001,
          stroke.points.at(-1)![1] * h,
        );
        a.stroke();
      }
      clip(a);
      if (cut.polygon.length >= 3) {
        a.globalCompositeOperation = "source-over";
        a.clearRect(0, 0, w, h);
        a.beginPath();
        for (const [x, y] of cut.polygon) a.lineTo(x * w, y * h);
        a.closePath();
        a.fill();
        clip(a);
      }
    } finally {
      release(a);
    }
  }
}
function decorate(g: C, l: Layer, src: C, ph: Photo, k: number) {
  const { w, h } = l,
    f = ph.fx,
    W = src.canvas.width,
    H = src.canvas.height;
  function edge(
    radius: number,
    color: string,
    alpha: number,
    x = 0,
    y = 0,
    outline = false,
  ) {
    const pad = Math.ceil(k * radius),
      a = surface(W + 2 * pad, H + 2 * pad, true);
    try {
      const u = a.canvas.width,
        v = a.canvas.height,
        t = rgb(color);
      a.drawImage(src.canvas, pad, pad);
      const im = a.getImageData(0, 0, u, v);
      sweep(im.data, u, v, pad, outline ? "expand" : "alpha");
      for (let i = 0; i < im.data.length; i += 4)
        for (let j = 0; j < 3; j++) im.data[i + j] = t[j];
      a.putImageData(im, 0, 0);
      g.save();
      g.globalAlpha *= alpha / 100;
      g.drawImage(
        a.canvas,
        x - w / 2 - (w * pad) / W,
        y - h / 2 - (h * pad) / H,
        (w * u) / W,
        (h * v) / H,
      );
      g.restore();
    } finally {
      release(a);
    }
  }
  if (f.shadow)
    edge(f.shadowBlur, f.shadowColor, f.shadow, f.shadowX, f.shadowY);
  if (f.glow) edge(f.glow, f.glowColor, 100);
  if (f.stroke) edge(f.stroke, f.strokeColor, 100, 0, 0, true);
  if (f.reflection) {
    const a = surface(W, H);
    try {
      a.drawImage(src.canvas, 0, 0);
      a.globalCompositeOperation = "destination-in";
      const grad = a.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, "transparent");
      grad.addColorStop(1, "#000");
      a.fillStyle = grad;
      a.fillRect(0, 0, W, H);
      g.save();
      g.globalAlpha *= f.reflection / 100;
      g.translate(0, h);
      g.scale(1, -1);
      g.drawImage(a.canvas, -w / 2, -h / 2, w, h);
      g.restore();
    } finally {
      release(a);
    }
  }
  if (f.echo)
    for (let n = 3; n > 0; n--) {
      g.save();
      g.globalAlpha *= f.echo / 100 / (n + 1);
      g.drawImage(src.canvas, -w / 2 - n * w * 0.13, -h / 2, w, h);
      g.restore();
    }
  g.drawImage(src.canvas, -w / 2, -h / 2, w, h);
}
export function drawPhoto(
  g: C,
  l: Layer,
  lib: Library,
  bg: string,
  pass: Pass,
) {
  const ph = l.photo ?? normal;
  // With no pixel operations, draw directly into the destination (also on v1 import).
  if (
    !l.photo ||
    (!ph.double.asset &&
      !ph.cut.key &&
      !ph.cut.strokes.length &&
      !ph.cut.polygon.length &&
      ph.fade.direction === "なし" &&
      JSON.stringify(ph.mask) === JSON.stringify(normal.mask) &&
      JSON.stringify(ph.fx) === JSON.stringify(normal.fx))
  ) {
    const c = ph.content;
    if (c.x || c.y || c.zoom !== 100 || c.angle || c.fit === "切り抜き") {
      g.beginPath();
      g.rect(-l.w / 2, -l.h / 2, l.w, l.h);
      g.clip();
    }
    place(g, l, lib, ph, pass);
    return;
  }
  const [kx, ky] = axes(g),
    limit = pass === "draft" ? 800 : pass === "proof" ? 4096 : Infinity;
  const ratio = Math.min(1, limit / Math.max(kx * l.w, ky * l.h));
  const w = Math.max(1, Math.round(l.w * kx * ratio)),
    h = Math.max(1, Math.round(l.h * ky * ratio)),
    k = Math.min(w / l.w, h / l.h);
  const a = surface(w, h, true);
  try {
    a.translate(w / 2, h / 2);
    a.scale(w / l.w, h / l.h);
    place(a, l, lib, ph, pass);
    if (ph.double.asset) place(a, l, lib, ph, pass, true);
    filterPixels(a, ph, bg, k);
    crop(a, l, lib, ph, k);
    decorate(g, l, a, ph, k);
  } finally {
    release(a);
  }
}
