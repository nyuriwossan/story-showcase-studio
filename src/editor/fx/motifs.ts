import { illustrate } from "./art";
import { random, type Point } from "./layout";
import { material, type FX } from "./catalog";
import type { C } from "../photo/sampling";
const tau = Math.PI * 2;
const petal = new Path2D(
  "M -.47 .04 C -.3 -.29 .15 -.42 .5 -.12 L .4 -.025 L .5 .048 Q .38 .43 -.47 .04",
);
const leaf = new Path2D("M -.5 0 Q -.26 -.47 .51 -.04 Q .15 .35 -.5 0");
const vane = new Path2D(
  "M -.37 .032 Q -.32 -.04 -.25 -.08 L -.295 -.01 L -.23 -.094 Q -.12 -.14 .02 -.15 L -.04 -.085 L .04 -.15 Q .28 -.18 .53 .05 Q .34 .16 .13 .115 L .19 .045 L .105 .11 Q -.12 .083 -.2 .09 L -.16 .04 L -.24 .085 Q -.33 .095 -.37 .032",
);
function disk(g: C, r: number, x = 0, y = 0) {
  g.beginPath();
  g.arc(x, y, r, 0, tau);
  g.fill();
}
function halo(g: C, c: string, m: number, core: number) {
  const a = g.createRadialGradient(0, 0, 0, 0, 0, 0.5);
  a.addColorStop(0, c);
  a.addColorStop(core, c + "a0");
  a.addColorStop(m, c + "44");
  a.addColorStop(1, c + "00");
  g.fillStyle = a;
  disk(g, 0.5);
}
function organic(g: C, c: string, shape: Path2D, r: () => number) {
  g.scale(1, 0.45 + r() * 0.74);
  const a = g.createLinearGradient(-0.3, -0.2, 0.32, 0.22);
  a.addColorStop(0, c);
  a.addColorStop(0.42, c + "cb");
  a.addColorStop(0.55, shape === leaf ? "#e9f3ab" : "#fffafa");
  a.addColorStop(1, c);
  g.fillStyle = a;
  g.fill(shape);
  g.strokeStyle = "#ffffffaf";
  g.lineWidth = shape === vane ? 0.018 : 0.009;
  g.beginPath();
  g.moveTo(-0.53, 0.055);
  g.quadraticCurveTo(0, -0.055, 0.44, 0.01);
  g.stroke();
  if (shape === leaf || shape === vane) {
    g.clip(shape);
    g.lineWidth = shape === leaf ? 0.009 : 0.005;
    for (let i = -0.43; i < 0.43; i += shape === leaf ? 0.09 : 0.017) {
      g.beginPath();
      g.moveTo(i, 0);
      g.lineTo(i + 0.18, -0.21);
      g.moveTo(i, 0);
      g.lineTo(i + 0.19, 0.18);
      g.stroke();
    }
  }
}
function splash(g: C, r: () => number, angle: number) {
  g.beginPath();
  for (let i = 0; i < 51; i++) {
    const a = (i * tau) / 51,
      b = 0.27 + r() * 0.12 + Math.pow(r(), 6) * 0.26;
    g.lineTo(Math.cos(a) * b, Math.sin(a) * b * 0.79);
  }
  g.closePath();
  g.fill();
  for (let i = 0; i < 32; i++) {
    const a = (r() - 0.5) * angle,
      d = 0.28 + r() ** 2 * 3.3,
      s = 0.018 + r() ** 3 * 0.088;
    g.save();
    g.rotate(a);
    g.translate(d, 0);
    g.beginPath();
    g.moveTo(-s * 3.6, 0);
    g.bezierCurveTo(s, -s * 1.6, s * 2, s * 1.6, -s * 3.6, 0);
    g.fill();
    g.restore();
  }
}
function sigil(g: C, f: FX, size: number) {
  g.lineWidth = f.stroke / size;
  if (f.dash) g.setLineDash([0.021, 0.01]);
  for (const rad of [0.493, 0.46, 0.377, 0.18]) {
    g.beginPath();
    g.arc(0, 0, rad, 0, tau);
    g.stroke();
  }
  const n = f.detail + 2;
  for (let i = 0; i < n; i++) {
    g.rotate(tau / n);
    g.beginPath();
    g.moveTo(0, -0.376);
    g.lineTo(0.33, 0.18);
    g.lineTo(-0.33, 0.18);
    g.closePath();
    g.stroke();
    g.save();
    g.translate(0, -0.42);
    g.rotate(Math.PI / 4);
    g.strokeRect(-0.019, -0.019, 0.038, 0.038);
    g.restore();
  }
  for (let i = 0; i < 90; i++) {
    g.rotate(tau / 90);
    g.fillRect(0, 0.462, 0.004, i % 5 ? 0.012 : 0.025);
  }
  disk(g, 0.025);
}
export function motif(g: C, f: FX, p: Point) {
  const c = p.color,
    r = random(p.seed),
    k = material(f.id).source;
  g.fillStyle = g.strokeStyle = c;
  switch (k) {
    case "illustration":
      illustrate(g, f.id, p);
      break;
    case "petal":
      organic(g, c, petal, r);
      break;
    case "leaf":
      organic(g, c, leaf, r);
      break;
    case "feather":
      organic(g, c, vane, r);
      break;
    case "splash":
      splash(g, r, (f.spread * Math.PI) / 90);
      break;
    case "gold": {
      const a = g.createLinearGradient(-0.3, -0.18, 0.5, 0.28);
      a.addColorStop(0, "#fffdf2");
      a.addColorStop(0.48, c);
      a.addColorStop(1, "#ac6224");
      g.fillStyle = a;
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        g.rotate(tau / 6);
        g.lineTo(0.18 + r() * 0.32, 0);
      }
      g.closePath();
      g.fill();
      break;
    }
    case "powder":
      halo(g, c, 0.84, 0.32);
      break;
    case "bokeh": {
      if (f.version === 2) {
        g.globalAlpha *= f.intensity / 130;
        halo(g, c, 0.94, 0.82 - 0.007 * f.soft);
        g.scale(0.65, 0.65);
        g.globalAlpha *= 0.42;
        halo(g, c, 0.8, 0.4);
        break;
      }
      g.globalAlpha *= f.intensity / 100;
      halo(g, c, 0.98, 0.93 - 0.009 * f.soft);
      g.strokeStyle = c + "55";
      g.lineWidth = 0.008;
      g.beginPath();
      g.arc(0, 0, 0.46, 0, tau);
      g.stroke();
      break;
    }
    case "rays": {
      g.globalAlpha *= f.intensity / 100;
      halo(g, c, 0.4 + f.soft * 0.005, 0.06);
      for (let i = 0; i < f.detail; i++) {
        g.rotate(tau / f.detail);
        g.save();
        g.scale(0.52 + r() * 0.52, 0.01 + r() * 0.06);
        halo(g, c, 0.85, 0.02);
        g.restore();
      }
      g.scale(0.21, 0.21);
      halo(g, "#ffffff", 0.6, 0.17);
      break;
    }
    case "mist": {
      if (f.version === 2) {
        g.scale(1.25, f.spread / 210);
        g.globalAlpha *= f.intensity / 340;
        for (let i = 0; i < 12; i++) {
          g.save();
          g.translate((r() - 0.5) * 0.7, (r() - 0.5) * 0.42);
          g.scale(0.56 + r() * 0.45, 0.35 + r() * 0.7);
          halo(g, c, 0.72, 0.33 - f.soft * 0.003);
          g.restore();
        }
        break;
      }
      g.scale(1, f.spread / 240);
      g.globalAlpha *= f.intensity / 220;
      for (let i = 0; i < 9; i++) {
        g.save();
        g.translate((r() - 0.5) * 0.86, (r() - 0.5) * 0.58);
        g.scale(0.42 + r() * 0.55, 0.3 + r() * 0.6);
        halo(g, c, 0.68, 0.61 - f.soft * 0.006);
        g.restore();
      }
      break;
    }
    case "seal":
      sigil(g, f, p.size);
      break;
  }
}
