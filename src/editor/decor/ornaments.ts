import { finial, ornamentLine } from "./engraving";
import { type Decor } from "./catalog";
import { polygon, fill, stroke, tau, shade } from "./geometry";
import type { C } from "../photo/sampling";
const line = (g: C, d: string) => g.stroke(new Path2D(d));
const solid = (g: C, d: string) => g.fill(new Path2D(d));
export function disc(x: number, y: number, r: number) {
  const p = new Path2D();
  p.arc(x, y, r, 0, tau);
  return p;
}
export function symbol(g: C, key: string, x: number, y: number, r: number) {
  if (key === "なし" || r <= 0) return;
  g.save();
  g.translate(x, y);
  g.scale(r, r);
  switch (key) {
    case "丸":
      g.fill(disc(0, 0, 1));
      break;
    case "王冠":
      solid(
        g,
        "M-1 -.54 L-.44 -.2 0 -.92 .44 -.2 1 -.54 .77 .44 -.77 .44 Z M-.79 .56 H.79 V.75 H-.79Z",
      );
      break;
    case "花":
      for (let i = 0; i < 5; i++) {
        g.rotate(tau / 5);
        solid(g, "M0 0 Q-.6 -.66 -.1 -1 L0 -.85 .1 -1 Q.6 -.66 0 0");
      }
      break;
    case "月":
      solid(g, "M.6 -.9 A1 1 0 1 0 .6 .9 Q-.72 0 .6 -.9");
      break;
    case "菱形":
      g.fill(polygon(4, 1.5, 2));
      break;
    default:
      g.fill(polygon(5, 2, 2, 0.44));
  }
  g.restore();
}
export function cornerSize(d: Decor, w: number, h: number) {
  return Math.max(0, Math.min(d.part, (Math.min(w, h) - 2 * d.pad) / 2));
}
function flourish(g: C, id: string, size: number, sw: number) {
  if (size < 1) return;
  g.save();
  g.scale(size / 100, size / 100);
  g.fillStyle = g.strokeStyle;
  g.lineWidth = (sw * 100) / size;
  if (!["DC001", "DC002", "DC021"].includes(id)) {
    g.fillStyle = "#18324c";
    finial(g, +id.slice(2));
  } else if (id === "DC002") {
    line(
      g,
      "M0 96 L0 32 Q24 35 24 5 L0 0 L5 24 Q35 24 32 0 H96 M8 90 Q8 46 38 38 Q46 8 90 8 M14 62 Q30 52 33 33 Q52 30 62 14",
    );
    solid(
      g,
      "M0 0 L18 10 11 11 10 18Z M26 26 L47 38 39 39 38 47Z M20 2 L45 6 58 0 45 -6Z M2 20 L6 45 0 58 -6 45Z",
    );
    symbol(g, "菱形", 23, 23, 6);
  } else {
    line(
      g,
      "M2 97 Q-1 50 10 24 C17 3 41 6 38 21 C34 35 16 26 24 18 M97 2 Q50 -1 24 10 C3 17 6 41 21 38 C35 34 26 16 18 24 M7 7 Q37 3 63 17 T96 12 M7 7 Q3 37 17 63 T12 96",
    );
    for (let i = 0; i < 2; i++) {
      g.save();
      if (i) g.transform(0, 1, 1, 0, 0, 0);
      solid(
        g,
        "M27 37 C38 31 55 29 56 17 Q64 33 27 37 M44 10 Q72 -8 90 7 C68 2 61 21 44 10 M54 14 Q73 24 80 14 Q75 32 54 14 M6 7 Q6 -2 18 2 Q13 11 6 7",
      );
      g.fill(disc(49, 22, 2.2));
      g.fill(disc(87, 13, 1.7));
      g.restore();
    }
    symbol(g, "菱形", 36, 36, 4.2);
  }
  g.restore();
}
export function border(
  g: C,
  d: Decor,
  W: number,
  H: number,
  onlyCorners: boolean,
) {
  const w = W - 2 * d.pad,
    h = H - 2 * d.pad,
    k = cornerSize(d, W, H),
    x = w / 2,
    y = h / 2;
  if (w <= 0 || h <= 0) return;
  if (!onlyCorners) {
    const outline = new Path2D();
    outline.roundRect(-x, -y, w, h, Math.min(x, y, d.radius));
    fill(g, outline, d, w, h);
    if (d.edge === "なし") return;
    stroke(g, outline, d);
    const inset = Math.min(x * 0.35, y * 0.35, 6 + d.width);
    const inner = new Path2D();
    inner.roundRect(
      -x + inset,
      -y + inset,
      w - inset * 2,
      h - inset * 2,
      Math.max(0, d.radius - inset),
    );
    g.save();
    g.lineWidth = Math.max(0.5, d.width * 0.42);
    g.stroke(inner);
    g.restore();
    if (d.id === "DC013") return;
    if (d.repeat)
      for (let j = 0; j < 4; j++) {
        g.save();
        g.rotate((j * tau) / 4);
        const len = j % 2 ? h : w,
          cross = j % 2 ? w : h;
        const side = Math.max(0, len / 2 - k),
          n = Math.min(150, Math.floor(side / (d.gap + 10)));
        g.fillStyle = g.strokeStyle;
        const id = +d.id.slice(2);
        if (id >= 3 && id <= 20 && id !== 13) {
          const size = Math.min(38, k * 0.38);
          if (size > 2 && side > size) {
            const count = Math.min(90, Math.floor((2 * side) / (size + d.gap)));
            for (let i = 0; i < Math.max(1, count); i++) {
              g.save();
              g.translate(
                ((i - (count - 1) * 0.5) * 2 * side) / Math.max(1, count),
                -cross / 2 + inset,
              );
              if (id === 19) {
                g.fillRect(
                  -size * 0.29,
                  -size * 0.14,
                  size * 0.58,
                  size * 0.28,
                );
              } else if (id === 14) {
                g.beginPath();
                g.arc(0, 0, size * 0.5, 0, Math.PI);
                g.stroke();
              } else {
                g.scale(size / 100, size / 100);
                g.lineWidth = Math.min(6, (d.width * 100) / size);
                const key = (
                  {
                    3: 40,
                    4: 46,
                    5: 45,
                    6: 37,
                    7: 46,
                    8: 44,
                    9: 45,
                    10: 43,
                    11: 49,
                    12: 55,
                    15: 47,
                    16: 48,
                    17: 38,
                    18: 50,
                    20: 39,
                  } as Record<number, number>
                )[id];
                g.fillStyle = "#173449";
                ornamentLine(g, key);
              }
              g.restore();
            }
          }
          g.restore();
          continue;
        }
        if (side > 12) symbol(g, "菱形", 0, -cross / 2 + inset, 6);
        for (let i = 1; i <= n; i++)
          for (const sign of [-1, 1])
            symbol(
              g,
              i % 3 ? "丸" : "菱形",
              (sign * i * side) / (n + 1),
              -cross / 2 + inset,
              1.65 + d.width * 0.25,
            );
        g.restore();
      }
  }
  for (const [i, [a, b]] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].entries())
    if (d.corners[i]) {
      g.save();
      g.translate(a * x, b * y);
      g.scale(-a, -b);
      flourish(g, d.id, k, d.width);
      g.restore();
    }
}
export function divider(g: C, d: Decor, w: number) {
  const r = Math.min(w / 7, d.part / 2),
    end = w / 2 - r;
  g.save();
  g.fillStyle = g.strokeStyle;
  const id = +d.id.slice(2);
  const custom = id >= 39 && id <= 55 && id !== 41 && id !== 42;
  const p = new Path2D();
  if (custom) {
    const size = r * 2;
    const count = d.repeat
      ? Math.min(80, Math.floor((end - r) / (size + d.gap)))
      : 0;
    for (let i = -count; i <= count; i++) {
      if (!i && d.mid !== "なし") continue;
      g.save();
      g.translate((i * end) / (count + 1), 0);
      g.scale(size / 100, size / 100);
      g.lineWidth = Math.min(7, (d.width * 65) / size);
      g.fillStyle = d.color;
      ornamentLine(g, id);
      g.restore();
    }
  }
  p.moveTo(-end, 0);
  p.lineTo(!custom && d.mid === "なし" ? 0 : -1.18 * r, 0);
  p.moveTo(!custom && d.mid === "なし" ? 0 : r * 1.18, 0);
  p.lineTo(end, 0);
  stroke(g, p, d);
  symbol(g, d.start, -end, 0, r * 0.68);
  symbol(g, d.end, end, 0, r * 0.68);
  symbol(g, d.mid, 0, 0, r);
  for (const sign of [-1, 1]) {
    const n = Math.min(200, Math.floor((end - r * 2) / (d.gap + r * 0.5)));
    if (d.repeat && !custom)
      for (let i = 1; i <= n; i++)
        symbol(
          g,
          "菱形",
          sign * (r * 1.4 + (i * (end - 2 * r)) / (n + 1)),
          0,
          r * 0.16,
        );
    if (d.mid !== "なし") {
      g.save();
      g.scale(sign * r, r);
      g.lineWidth = (d.width / r) * 0.46;
      line(g, "M.96 -.45 Q1.4 -.08 2.7 -.4 M.96 .45 Q1.4 .08 2.7 .4");
      g.restore();
    }
  }
  g.restore();
}
export function ribbon(g: C, d: Decor, w: number, h: number) {
  const x = w / 2,
    y = h / 2,
    k = Math.min(d.part, x / 2);
  const body = new Path2D();
  if (d.id === "DC079") body.roundRect(-x, -y, w, h, d.radius);
  else {
    for (const sign of [-1, 1]) {
      g.save();
      g.scale(sign, 1);
      const p = new Path2D();
      p.moveTo(x - 1.6 * k, -y * 0.55);
      p.lineTo(x, -y * 0.55);
      p.lineTo(x - 0.4 * k, y * 0.18);
      p.lineTo(x, y);
      p.lineTo(x - 1.6 * k, y);
      p.closePath();
      fill(g, p, d, w, h);
      stroke(g, p, d);
      g.beginPath();
      g.moveTo(x - k, y * 0.55);
      g.lineTo(x - 1.6 * k, y);
      g.lineTo(x - 1.6 * k, y * 0.55);
      g.closePath();
      g.fillStyle = "#11072485";
      g.fill();
      g.restore();
    }
    body.rect(-x + k, -y, w - k * 2, h * 0.77);
  }
  fill(g, body, d, w, h);
  stroke(g, body, d);
}
export function emblem(g: C, d: Decor, w: number, h: number) {
  const r = Math.min(w, h) * 0.47;
  g.save();
  g.scale(r, r);
  g.fillStyle = shade(g, d.paint, d.color, d.second, 2, 2, d.direction);
  g.strokeStyle = shade(g, d.edge, d.ink, d.accent, 2, 2, d.direction);
  const sw = d.width / r;
  g.lineWidth = sw;
  let p = new Path2D();
  if (d.id === "DC057")
    p = new Path2D(
      "M0 -1 Q.57 -.71 .94 -.78 Q1 .58 0 1.08 Q-1 .58 -.94 -.78 Q-.57 -.71 0 -1Z",
    );
  else if (d.id === "DC087") {
    const contour = Array.from({ length: 48 }, (_, i) => {
      const a = (i * tau) / 48,
        q =
          0.98 +
          0.048 * Math.sin(7 * a) +
          0.037 * Math.sin(5 * a + 2) +
          0.013 * Math.cos(17 * a);
      return { x: q * Math.cos(a), y: q * Math.sin(a) };
    });
    p.moveTo(contour[0].x, contour[0].y);
    // Smooth closed wax contour. Use the same tangent on both sides of each knot.
    for (let i = 0; i < contour.length; i++) {
      const at = (j: number) => contour[(j + contour.length) % contour.length];
      const a = at(i - 1),
        b = at(i),
        c = at(i + 1),
        e = at(i + 2);
      p.bezierCurveTo(
        b.x + (c.x - a.x) / 6,
        b.y + (c.y - a.y) / 6,
        c.x - (e.x - b.x) / 6,
        c.y - (e.y - b.y) / 6,
        c.x,
        c.y,
      );
    }
    p.closePath();
    for (const [x, y, s] of [
      [0.8, 0.75, 0.06],
      [-0.83, -0.7, 0.08],
      [0.93, -0.65, 0.033],
    ])
      g.fill(disc(x, y, s));
  } else if (d.id === "DC091")
    p.roundRect(-w / (2 * r), -0.86, w / r, 1.72, 0.08);
  else p = disc(0, 0, 1);
  fill(g, p, d, 2, 2);
  if (d.rim) {
    g.stroke(p);
    g.save();
    g.scale(0.915, 0.915);
    g.lineWidth *= 0.5;
    g.stroke(p);
    g.restore();
    if (d.id !== "DC091") {
      const seal = d.id === "DC087";
      if (seal) {
        const grad = g.createRadialGradient(0, 0, 0.71, 0, 0, 0.97);
        grad.addColorStop(0, "#24071566");
        grad.addColorStop(0.45, "#ffd5b24f");
        grad.addColorStop(1, "#340b257a");
        g.fillStyle = grad;
        g.fill(p);
      }
      g.stroke(disc(0, 0, 0.72));
      g.fillStyle = g.strokeStyle;
      for (let i = 0; i < 52; i++) {
        g.rotate(tau / 52);
        if (!d.around || Math.abs(i + 1 - 26) > 11)
          g.fill(disc(0, 0.81, i % 4 ? 0.012 : 0.023));
      }
    } else
      for (let i = 0; i < 32; i++) {
        g.fillStyle = g.strokeStyle;
        g.fillRect((((i / 32 - 0.5) * w) / r) * 0.86, 0.64, 0.025, 0.045);
      }
  }
  g.fillStyle = g.strokeStyle;
  symbol(g, d.symbol, 0, d.id === "DC091" ? -0.35 : -0.4, 0.185);
  if (d.band) {
    g.save();
    g.translate(0, 0.64);
    ribbon(g, { ...d, id: "DC072", part: 0.27, width: sw }, 2.18, 0.26);
    g.restore();
  }
  g.restore();
}
export function motif(g: C, d: Decor, w: number, h: number) {
  const s = Math.min(w, h) / 100;
  g.save();
  g.scale(s, s);
  g.fillStyle = shade(g, d.paint, d.color, d.second, 100, 100, d.direction);
  g.strokeStyle = shade(g, d.edge, d.ink, d.accent, 100, 100, d.direction);
  g.lineWidth = d.width / s;
  const art = (p: Path2D) => {
    fill(g, p, d, 100, 100);
    stroke(g, p, { ...d, width: d.width / s });
  };
  switch (d.id) {
    case "DC100": {
      line(g, "M23 49 Q-51 14 6 -49");
      for (let i = 0; i < 10; i++) {
        const t = i / 10;
        const x = (1 - t) ** 2 * 23 - 102 * t * (1 - t) + 6 * t * t,
          y = (1 - t) ** 2 * 49 + 28 * t * (1 - t) - 49 * t * t;
        for (const dir of [-1, 1]) {
          g.save();
          g.translate(x, y);
          g.rotate(Math.atan2(-70 - 56 * t, -148 + 262 * t) + dir * 0.82);
          art(new Path2D("M0 0 Q12 -10 24 0 Q12 8 0 0"));
          g.strokeStyle = "#fffad88c";
          g.lineWidth = 0.45;
          line(g, "M0 0 L21 0");
          g.restore();
        }
      }
      break;
    }
    case "DC111": {
      art(new Path2D("M-48 -9 L-29 -36 29 -36 48 -9 0 39Z"));
      const facets = [
        "M-48 -9 L-23 -9 -29 -36Z",
        "M-29 -36 L0 -9 -23 -9Z",
        "M-23 -9 L0 39 -48 -9Z",
        "M0 39 L0 -9 23 -9Z",
        "M0 -9 L29 -36 23 -9Z",
        "M23 -9 L48 -9 0 39Z",
      ];
      facets.forEach((p, i) => {
        g.fillStyle = [
          "#ffffff9a",
          "#04043a22",
          "#21134d66",
          "#ffffff46",
          "#ffffffaa",
          "#05194f4e",
        ][i];
        solid(g, p);
      });
      g.lineWidth *= 0.56;
      line(
        g,
        "M-48 -9 H48 M-29 -36 L-23 -9 0 39 23 -9 29 -36 M-23 -9 L0 -36 23 -9",
      );
      g.fillStyle = "#fff";
      symbol(g, "菱形", 23, -9, 7);
      break;
    }
    case "DC124": {
      g.translate(0, 37);
      g.scale(Math.min(1.4, w / (s * 136)), 1);
      const p = new Path2D();
      p.arc(0, 0, 69, -2.87, -0.27);
      p.arc(0, 0, 29, -0.27, -2.87, true);
      p.closePath();
      art(p);
      for (let i = 0; i <= 16; i++) {
        g.save();
        g.rotate(-1.3 + (2.6 * i) / 16);
        g.lineWidth = 0.7;
        line(g, "M0 0 L0 -69");
        if (i % 2) {
          g.fillStyle = "#ffffff42";
          solid(g, "M0 -29 L0 -68 11 -67 4.6 -28Z");
        }
        if (i % 3 === 2) {
          g.fillStyle = g.strokeStyle;
          symbol(g, "花", 0, -52, 4.5);
        }
        g.restore();
      }
      g.fillStyle = g.strokeStyle;
      g.fill(disc(0, 0, 3));
      break;
    }
    case "DC136": {
      const p = new Path2D();
      for (let i = 0; i < d.sides; i++)
        for (const [a, r] of [
          [0, 40],
          [0.18, 49],
          [0.56, 49],
          [0.74, 40],
        ]) {
          const q = ((i + a) * tau) / d.sides;
          p.lineTo(Math.cos(q) * r, Math.sin(q) * r);
        }
      p.closePath();
      p.moveTo(14, 0);
      p.arc(0, 0, 14, 0, tau, true);
      art(p);
      g.stroke(disc(0, 0, 21));
      g.stroke(disc(0, 0, 34));
      g.fillStyle = g.strokeStyle;
      for (let i = 0; i < 8; i++) {
        g.rotate(tau / 8);
        g.fill(disc(0, 27, 3));
      }
      break;
    }
  }
  g.restore();
}
