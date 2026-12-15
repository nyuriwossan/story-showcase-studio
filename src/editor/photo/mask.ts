import type { Photo } from "./settings";
import type { C } from "./sampling";
export function path(g: C, m: Photo["mask"], w: number, h: number) {
  const r = Math.min(w, h) * 0.5,
    sl = m.slant / 100;
  g.beginPath();
  function poly(points: number[][]) {
    points.forEach(([x, y], i) =>
      i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h),
    );
    g.closePath();
  }
  switch (m.kind) {
    case "長方形":
      g.rect(-w / 2, -h / 2, w, h);
      break;
    case "角丸":
      g.roundRect(-w / 2, -h / 2, w, h, (m.round * r) / 100);
      break;
    case "円":
      g.arc(0, 0, r, 0, Math.PI * 2);
      break;
    case "楕円":
      g.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
      break;
    case "アーチ":
    case "逆アーチ": {
      const sign = m.kind === "アーチ" ? 1 : -1;
      g.save();
      g.scale(1, sign);
      g.moveTo(-w / 2, h / 2);
      g.lineTo(-w / 2, 0);
      g.ellipse(0, 0, w / 2, h / 2, 0, Math.PI, 2 * Math.PI);
      g.lineTo(w / 2, h / 2);
      g.closePath();
      g.restore();
      break;
    }
    case "三角形":
      poly([
        [0, -0.5],
        [0.5, 0.5],
        [-0.5, 0.5],
      ]);
      break;
    case "台形": {
      const u = Math.max(-0.47, Math.min(0.47, sl));
      const a = 0.5 - Math.max(u, 0),
        b = 0.5 + Math.min(u, 0);
      poly([
        [-a, -0.5],
        [a, -0.5],
        [b, 0.5],
        [-b, 0.5],
      ]);
      break;
    }
    case "斜めカット":
      poly([
        [-0.5, -0.5 + Math.max(sl, 0)],
        [0.5, -0.5 - Math.min(sl, 0)],
        [0.5, 0.5],
        [-0.5, 0.5],
      ]);
      break;
    case "平行四辺形":
      poly([
        [-0.5 + Math.max(sl, 0), -0.5],
        [0.5 + Math.min(sl, 0), -0.5],
        [0.5 - Math.max(sl, 0), 0.5],
        [-0.5 - Math.min(sl, 0), 0.5],
      ]);
      break;
    case "ハート":
      g.save();
      g.scale(w, h);
      g.moveTo(0, 0.48);
      g.bezierCurveTo(-1, -0.2, -0.24, -0.81, 0, -0.32);
      g.bezierCurveTo(0.24, -0.81, 1, -0.2, 0, 0.48);
      g.closePath();
      g.restore();
      break;
    case "破れた紙":
    case "筆跡": {
      const brush = m.kind === "筆跡",
        pts: number[][] = [];
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 100; i++) {
          const x = i / 100 - 0.5,
            d = Math.abs(Math.sin(i * 341.817 + j) * Math.cos(i * 52.2));
          const y =
            0.5 -
            (brush
              ? j % 2
                ? 0.27 * d
                : 0.08 * d + 0.045 * Math.sin(x * 6)
              : d * 0.075);
          pts.push(
            j === 0 ? [x, -y] : j === 1 ? [y, x] : j === 2 ? [-x, y] : [-y, -x],
          );
        }
      poly(pts);
      break;
    }
    default: {
      const n = { 菱形: 4, 六角形: 6, 八角形: 8, 星: 10, 花形: 192 }[m.kind];
      poly(
        Array.from({ length: n }, (_, i) => {
          const t = (i * Math.PI * 2) / n,
            a = t - Math.PI / 2 + (n === 8 ? Math.PI / 8 : 0),
            r =
              n === 10 && i % 2
                ? 0.223
                : n === 192
                  ? 0.42 + 0.08 * Math.cos(t * 8)
                  : 0.5;
          return [r * Math.cos(a), r * Math.sin(a)];
        }),
      );
    }
  }
}
export function fadeAt(f: Photo["fade"], x: number, y: number) {
  let t = 0;
  switch (f.direction) {
    case "上":
      t = y;
      break;
    case "下":
      t = 1 - y;
      break;
    case "左":
      t = x;
      break;
    case "右":
      t = 1 - x;
      break;
    case "左上":
      t = (x + y) / 2;
      break;
    case "左下":
      t = (x + 1 - y) / 2;
      break;
    case "右上":
      t = (1 - x + y) / 2;
      break;
    case "右下":
      t = (2 - x - y) / 2;
      break;
    case "円形":
      t = 1 - Math.hypot(x - 0.5, y - 0.5) * 2;
      break;
    case "全周":
      t = 2 * Math.min(x, 1 - x, y, 1 - y);
      break;
    default:
      return 0;
  }
  if (f.protect && Math.hypot(x * 100 - f.x, y * 100 - f.y) < f.protect)
    return 0;
  return (
    f.strength *
    0.01 *
    Math.pow(
      Math.min(1, Math.max(0, 1 - (t * 100 - f.start) / f.range)),
      f.curve,
    )
  );
}
