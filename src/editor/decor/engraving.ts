import type { C } from "../photo/sampling";
import type { Decor } from "./catalog";
import { symbol } from "./ornaments";
import { shade, fill, stroke } from "./geometry";

const tau = Math.PI * 2;
// Local 100-unit workshop drawings. Stroke, body and highlights stay separate.
function pen(g: C) {
  const ink = g.strokeStyle,
    body = g.fillStyle,
    sw = g.lineWidth;
  const line = (d: string, k = 1) => {
    g.lineWidth = sw * k;
    g.strokeStyle = ink;
    g.stroke(new Path2D(d));
  };
  const cut = (d: string, paint = ink) => {
    g.fillStyle = paint;
    g.fill(new Path2D(d), "evenodd");
  };
  const face = (d: string) => {
    cut(d, body);
    line(d);
  };
  const dot = (x: number, y: number, r: number, ring = false) => {
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    if (ring) {
      g.strokeStyle = ink;
      g.lineWidth = sw;
      g.stroke();
    } else {
      g.fillStyle = ink;
      g.fill();
    }
  };
  const repeat = (n: number, fn: (i: number) => void, angle = 0) => {
    for (let i = 0; i < n; i++) {
      g.save();
      g.rotate(angle * i);
      fn(i);
      g.restore();
    }
  };
  const radial = (n: number, fn: (i: number) => void) => repeat(n, fn, tau / n);
  const mirror = (fn: () => void) =>
    repeat(2, (i) => {
      if (i) g.scale(-1, 1);
      fn();
    });
  const at = (x: number, y: number, s: number, fn: () => void, a = 0) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.scale(s, s);
    fn();
    g.restore();
  };
  const sparkle = (x: number, y: number, r: number) =>
    at(x, y, r / 50, () =>
      cut("M0 -50Q4 -3 38 0Q4 3 0 50Q-4 3 -38 0Q-4 -3 0 -50"),
    );
  const leaf = () => {
    face("M0 0Q-17 -23 1 -42Q18 -23 0 0Z");
    line("M0 0V-37 M0 -12L-6 -22M0 -19L7 -29", 0.56);
  };
  const flower = (n: number) => {
    radial(n, (i) => {
      if (n === 5) face("M0 0Q-27 -26 -7 -43L0 -36 7 -43Q27 -26 0 0Z");
      else face("M0 0C-32 -27 0 -62 13 -34Q22 -17 0 0Z");
      line("M0 -6L-3 -24", 0.6);
    });
    dot(0, 0, 7);
    radial(10, () => dot(0, -11, 1.6));
  };
  const rose = () => {
    repeat(
      13,
      (i) => {
        const z = 1 - i * 0.067;
        g.scale(z, z);
        face("M-32 13C-56 -12 -31 -45 -4 -40Q30 -52 43 -7Q2 -35 -32 13Z");
        line("M-31 7Q-17 -40 25 -21", 0.58);
      },
      2.38,
    );
    dot(0, 0, 3);
  };
  const lily = () => {
    radial(6, (i) => {
      if (i % 2) g.scale(0.81, 0.81);
      face("M0 2C-21 -32 -2 -32 4 -49Q29 -23 0 2Z");
      line("M0 0L6 -32", 0.6);
      dot(0, -16, 1.6);
    });
    radial(7, () => {
      line("M0 0Q3 -9 -5 -18");
      dot(-5, -18, 2);
    });
  };
  const feather = () => {
    face(
      "M-42 8Q-28 -19 -6 -15L-17 -5 -1 -15Q33 -17 50 3Q28 17 10 16L19 6 5 16 -15 15 -8 8 -21 15Z",
    );
    line("M-51 13Q-9 -4 44 2", 1.3);
    repeat(13, (i) => {
      g.translate(i * 5 - 28, 0);
      line("M0 4L10 -10M0 4L8 13", 0.39);
    });
  };
  const jewel = () => {
    face("M0 -47L31 -14 21 28 0 46 -24 25 -31 -14Z");
    cut("M0 -47L-8 -9 31 -14ZM-8 -9L0 46 21 28Z");
    line("M-31 -14L-8 -9 -24 25M-8 -9L31 -14");
  };
  const plume = () =>
    mirror(() => {
      cut("M2 43Q-13 -16 45 -21Q31 -2 14 2Q28 3 35 15Q14 11 2 43");
      line("M3 38C0 13 26 -22 39 -2C45 8 32 13 31 3");
    });
  const chain = (links: number) =>
    repeat(links, (i) => {
      g.translate((i - (links - 1) / 2) * 13, 0);
      if (i % 2) g.scale(1, 0.42);
      g.beginPath();
      g.ellipse(0, 0, 10, 6, 0, 0, tau);
      g.lineWidth = sw * 2.8;
      g.strokeStyle = body;
      g.stroke();
      g.strokeStyle = ink;
      g.lineWidth = sw * 1.5;
      g.stroke();
    });
  const knot = (count: number) =>
    repeat(count, (i) => {
      g.translate(0, i * 3 - 4);
      line(
        "M-49 6C-3 5 20 -31 32 -16C47 5 -16 30 -14 3S-43 -26 -32 -4S15 2 49 -4",
        0.96,
      );
    });
  const wing = () => {
    repeat(7, (i) => {
      g.translate(i * 3, i * 4);
      const s = 1 - i * 0.087;
      g.scale(s, s);
      face("M0 0Q24 -28 79 -40Q63 -17 0 7Z");
      line("M4 2Q33 -12 64 -30", 0.62);
    });
  };
  const scroll = () =>
    line(
      "M-50 0C-4 25 39 -32 46 -4C54 19 12 23 23 0Q31 -10 35 -1 M-39 3Q-15 -20 5 -3",
    );
  const cloud = () => {
    face(
      "M-47 6Q-52 -12 -26 -11Q-22 -32 7 -17Q21 -24 26 -6Q51 -7 46 9Q41 15 30 15H-38Z",
    );
    line("M-40 3H10M-16 9H38M-13 -8H11");
  };
  const circuit = () => {
    line("M-45 22H-21L15 -14H41M-45 14H-24L-6 -4V-33M-30 31H-17L16 -2H35");
    dot(41, -14, 4, true);
    dot(-6, -33, 4, true);
    dot(35, -2, 4);
  };
  const magic = () => {
    dot(0, 0, 45, true);
    dot(0, 0, 40, true);
    radial(3, () => line("M0 -40L34 20H-34Z"));
    radial(12, (i) => dot(0, -35, i % 3 ? 1.7 : 3));
    dot(0, 0, 18, true);
    sparkle(0, 0, 15);
  };
  return {
    line,
    cut,
    face,
    dot,
    repeat,
    radial,
    mirror,
    at,
    sparkle,
    leaf,
    flower,
    rose,
    lily,
    feather,
    jewel,
    plume,
    chain,
    knot,
    wing,
    scroll,
    cloud,
    circuit,
    magic,
    ink,
    body,
  };
}

export function finial(g: C, n: number) {
  const {
    line,
    cut,
    dot,
    repeat,
    mirror,
    at,
    sparkle,
    leaf,
    flower,
    rose,
    lily,
    feather,
    jewel,
    plume,
    knot,
    cloud,
  } = pen(g);
  const pair = (fn: () => void) =>
    repeat(2, (i) => {
      if (i) g.transform(0, 1, 1, 0, 0, 0);
      fn();
    });
  const branch = () =>
    pair(() => {
      line("M5 5Q32 38 98 7", 0.7);
      repeat(4, (i) =>
        at(43 + i * 13, 20 - i * 2, 0.37, leaf, i % 2 ? 0.68 : 2.5),
      );
    });
  switch (n) {
    case 3:
      pair(() => {
        line("M1 97C51 51 -13 66 24 22S86 16 79 28Q68 42 57 25");
        at(61, 18, 0.47, plume, 1.3);
      });
      at(16, 16, 0.39, () => flower(8));
      break;
    case 4:
      pair(() => {
        line("M0 9C49 -18 22 51 50 32C79 6 48 0 46 13Q43 25 99 5");
        cut("M6 6Q66 40 34 47Q44 28 6 6");
      });
      at(13, 13, 0.28, rose);
      break;
    case 5:
      pair(() => {
        repeat(3, (i) => {
          g.translate(0, i * 4);
          line("M0 0Q21 66 96 2", 0.65);
        });
        at(71, 17, 0.69, leaf, 1.06);
      });
      break;
    case 6:
      pair(() => {
        line("M0 98V0H93M10 73V10H76M20 43V20H43");
        cut("M0 8V54L7 38Z M18 18L50 20 33 33Z");
      });
      break;
    case 7:
    case 28:
      pair(() =>
        repeat(n === 7 ? 5 : 4, (i) => {
          g.translate(11 + i * 20, n === 7 ? 0 : 11);
          line("M-10 0Q0 39 10 0M-8 0Q0 28 8 0", 0.65);
          dot(0, 21, 2.6);
        }),
      );
      if (n === 28) at(29, 29, 0.48, () => flower(7));
      break;
    case 8:
    case 22:
      branch();
      at(21, 21, 0.54, rose);
      if (n === 22) pair(() => at(56, 23, 0.3, rose));
      break;
    case 9:
    case 25:
      branch();
      pair(() => line("M7 0C-8 28 58 59 65 32Q66 16 54 30", 0.7));
      if (n === 25) at(32, 32, 0.76, leaf, 2.3);
      break;
    case 10:
    case 24:
      pair(() => {
        line("M4 5L65 19L93 4 M45 14L72 35");
        at(66, 19, 0.36, () => flower(5));
      });
      at(17, 17, n === 10 ? 0.34 : 0.57, () => flower(5));
      break;
    case 11:
    case 29:
      pair(() => {
        line("M2 5Q29 2 94 12");
        repeat(4, (i) => sparkle(45 + i * 14, 10, i % 2 ? 5 : 9));
      });
      if (n === 11) cut("M36 3A24 24 0 1 0 43 43Q8 46 36 3");
      else at(27, 27, 0.6, jewel, 0.78);
      break;
    case 12:
      pair(() => {
        line("M0 77L22 49V21L90 1");
        dot(45, 14, 4);
      });
      at(21, 21, 0.45, jewel, 0.78);
      break;
    case 14:
      pair(() => line("M0 100A100 100 0 0 1 100 0 M0 86Q13 13 86 0"));
      cut("M4 4L34 6 6 34Z");
      break;
    case 15:
      pair(() => {
        line("M0 97V31H41V5H13V53H53V14H91");
        dot(27, 17, 6, true);
      });
      break;
    case 16:
    case 33:
      pair(() => at(48, 12, 0.98, () => knot(n === 16 ? 2 : 4)));
      if (n === 33) at(20, 20, 0.45, () => flower(5));
      break;
    case 17:
    case 34:
      pair(() => {
        cut("M0 0H92L67 16H0Z");
        dot(17, 24, 5, true);
        line("M0 45L45 0M37 22H65");
      });
      if (n === 34) repeat(4, (i) => line("M" + (24 + i * 6) + " 31l8 -8"));
      break;
    case 18:
    case 35:
      pair(() => {
        line("M0 96V37L37 0H98M7 98V41L41 7H87M19 80V44L49 14H64");
        dot(64, 14, 3);
      });
      if (n === 18) cut("M0 0H25L0 25Z");
      else pair(() => dot(19, 80, 5, true));
      break;
    case 19:
      g.fillStyle = g.strokeStyle;
      pair(() => repeat(5, (i) => g.fillRect(2 + i * 20, 2, 12, 9)));
      line("M3 84V20H87");
      break;
    case 20:
      pair(() => line("M-3 91Q7 55 1 3Q12 1 91 -3M6 77L11 10 80 5", 0.8));
      sparkle(19, 21, 15);
      break;
    case 23:
      branch();
      at(31, 31, 0.71, lily);
      break;
    case 26:
      pair(() => {
        line("M11 9Q41 28 99 3");
        repeat(7, (i) => at(i * 11 + 16, 12, 0.54, leaf, i % 2 ? 1 : 2.18));
      });
      break;
    case 27:
      pair(() => at(49, 21, 1, feather, 0.32));
      break;
    case 30:
      pair(() => {
        line("M0 0L64 0 0 64ZM10 10L38 10 10 38Z");
        dot(78, 1, 5, true);
      });
      break;
    case 31:
      pair(() => {
        line("M2 91V2H91M17 9L17 58 44 9Z");
        repeat(5, (i) =>
          line("M6 6L" + (21 + i * 13) + " " + (72 - i * 12), 0.56),
        );
      });
      break;
    case 32:
      pair(() => at(47, 18, 0.87, cloud));
      break;
    default:
      throw Error("未定義の角 " + n);
  }
}
export function ornamentLine(g: C, n: number) {
  const {
    line,
    cut,
    dot,
    repeat,
    at,
    leaf,
    flower,
    rose,
    feather,
    knot,
    chain,
    scroll,
    circuit,
    magic,
  } = pen(g);
  switch (n) {
    case 37:
      line("M-49 -6H49M-49 6H49", 0.6);
      break;
    case 38:
      repeat(7, (i) => dot(i * 14 - 42, 0, 3));
      break;
    case 39:
      line("M-50 0Q-25 -29 0 0T50 0M-50 8Q-25 -21 0 8T50 8");
      break;
    case 40:
      scroll();
      break;
    case 43:
      flower(5);
      break;
    case 44:
      rose();
      break;
    case 45:
      scroll();
      at(-10, 0, 0.8, leaf, -0.81);
      at(-10, 0, 0.8, leaf, 2.25);
      break;
    case 46:
      repeat(4, (i) => {
        g.translate(i * 25 - 37, 0);
        dot(0, 0, 12, true);
        dot(0, 0, 7, true);
        dot(0, 16, 2);
      });
      break;
    case 47:
      knot(3);
      break;
    case 48:
      repeat(3, (i) => {
        g.translate(0, i * 5 - 5);
        line("M-50 0Q-25 -23 0 0T50 0 M-50 0Q-25 23 0 0T50 0", 0.65);
      });
      break;
    case 49:
      magic();
      break;
    case 50:
      circuit();
      break;
    case 51:
      line("M-50 -14H50M-50 14H50M-48 -13V13M48 -13V13");
      repeat(5, (i) => {
        g.fillRect(i * 19 - 44, -23, 9, 5);
        g.fillRect(i * 19 - 44, 18, 9, 5);
      });
      break;
    case 52:
      cut("M0 39C-85 -18 -20 -61 0 -26C20 -61 85 -18 0 39");
      break;
    case 53:
      feather();
      break;
    case 54:
      dot(-26, 0, 18, true);
      dot(-26, 0, 9, true);
      line("M-8 0H48V14H40V7H26V14H20V0");
      break;
    case 55:
      repeat(5, (i) => {
        dot(i * 20 - 40, 0, 9, true);
        dot(i * 20 - 43, -3, 2.5);
      });
      break;
    default:
      chain(6);
  }
}

export function plaque(g: C, d: Decor, w: number, h: number) {
  const n = +d.id.slice(2);
  const paths: Record<number, string> = {
    71: "M-49 -40H49V40H-49Z",
    73: "M-50 -8Q-23 -60 0 -31T50 -8L46 41Q29 10 0 25T-50 41Z",
    74: "M-38 -48H50L38 48H-50Z",
    75: "M-50 -40H50L40 0 50 40H-50L-40 0Z",
    76: "M-50 0L-38 -43H48V43H-38Z",
    77: "M-48 -47H48V18L32 47H-48Z",
    78: "M-47 -25Q-41 -24 -40 -46H40Q41 -24 47 -25V25Q41 25 40 46H-40Q-41 25 -47 25Z",
    80: "M-46 -43C-8 -64 7 -13 49 -37L38 8 48 46C14 57 -10 13 -46 38Z",
    81: "M-35 -48H35L43 -11V48H-43V-11Z",
    82: "M-48 -47H48L46 -22 49 4 46 22 48 47H-49L-47 26 -50 0 -47 -23Z",
    83: "M-50 -49H50V49H-50Z",
    84: "M-49 0L-36 -46H36L49 0 36 46H-36Z",
    85: "M-49 -42H49V25H-15L-31 49 -28 25H-49Z",
  };
  const a = new Path2D();
  a.addPath(new Path2D(paths[n]), new DOMMatrix().scale(w / 100, h / 100));
  fill(g, a, d, w, h);
  stroke(g, a, d);
  if (d.edge === "なし") return;
  g.fillStyle = g.strokeStyle;
  const { dot, line, repeat } = pen(g);
  if (n === 76) dot(-0.39 * w, 0, h * 0.087, true);
  if (n === 81) dot(0, -h * 0.32, h * 0.065, true);
  if (n === 77) {
    g.scale(w / 100, h / 100);
    g.fill(new Path2D("M32 47V18H48Z"));
  }
  if (n === 83)
    repeat(14, (i) => {
      for (const j of [-1, 1])
        g.fillRect(
          (i / 14 - 0.48) * w,
          j * h * 0.36 - h * 0.06,
          w * 0.035,
          h * 0.12,
        );
    });
  if (n === 78 || n === 84 || n === 71) {
    g.scale(0.93, 0.78);
    g.stroke(a);
  }
  if (n === 80) line("M" + -0.46 * w + " " + -h * 0.5 + "v" + h, 2);
  if (n === 84) {
    g.scale(w / 100, h / 100);
    g.fill(new Path2D("M-35 0L-31 -17 -27 0 -31 17ZM35 0L31 -17 27 0 31 17Z"));
  }
}
export function engraving(g: C, d: Decor, w: number, h: number) {
  const n = +d.id.slice(2),
    k = Math.min(w, h) / 100;
  const stretch = [
    88, 90, 92, 93, 116, 117, 123, 127, 132, 133, 135, 138, 142, 143, 146, 148,
  ].includes(n);
  g.scale(stretch ? w / 100 : k, stretch ? h / 100 : k);
  g.lineWidth = Math.min(12, d.width / k);
  g.fillStyle = shade(
    g,
    d.paint,
    d.color,
    d.second,
    100,
    100,
    d.direction,
    d.paint === "なし" ? 0 : d.fillOpacity,
  );
  g.strokeStyle = shade(g, d.edge, d.ink, d.accent, 100, 100, d.direction);
  const {
    line,
    cut,
    face,
    dot,
    repeat,
    radial,
    mirror,
    at,
    leaf,
    flower,
    rose,
    lily,
    feather,
    jewel,
    plume,
    chain,
    knot,
    wing,
    scroll,
    cloud,
    circuit,
    magic,
    ink,
    body,
    sparkle,
  } = pen(g);
  const ring = (r: number) => dot(0, 0, r, true);
  const pearl = () => {
    const z = g.createRadialGradient(-15, -18, 1, 0, 0, 46);
    [d.ink, "#fff", d.color, d.second, d.ink].forEach((x, i) =>
      z.addColorStop(i / 4, x),
    );
    g.save();
    g.globalAlpha *= d.fillOpacity / 100;
    g.fillStyle = z;
    g.beginPath();
    g.arc(0, 0, 45, 0, tau);
    g.fill();
    g.restore();
    ring(45);
    dot(-17, -20, 5);
  };
  const wreath = () =>
    mirror(() => {
      line("M-4 42Q49 29 29 -26");
      repeat(10, (i) => {
        g.rotate(-i * 0.255);
        g.translate(0, 41);
        g.rotate(i % 2 ? 1 : 2);
        g.scale(0.35, 0.5);
        leaf();
      });
    });
  const seal = (a: string) => {
    face(a);
    if (d.rim) at(0, 0, 0.86, () => line(a, 0.69));
  };
  if (n >= 56 && n <= 69 && d.rim) {
    ring(42);
    ring(45);
    radial(20, (i) => dot(0, 43.5, i % 5 ? 0.65 : 1.7));
  }
  const stem = () => line("M-14 48Q-17 24 2 -8");
  switch (n) {
    case 56:
      face("M-34 -17L-18 -6 -11 -21 0 -6 11 -21 18 -6 34 -17 25 15H-25Z");
      line("M-24 21H24M-29 8H29", 2);
      repeat(3, (i) => dot(i * 13 - 13, 1, 2));
      break;
    case 58:
      wreath();
      at(0, 34, 0.38, () => knot(3));
      break;
    case 59:
      mirror(() => at(0, 0, 0.6, wing));
      break;
    case 60:
      face("M0 -39L7 -25 4 15H-4L-7 -25Z");
      line("M0 -30V37M-19 11Q0 20 19 11", 2);
      dot(0, 34, 4);
      break;
    case 61:
      radial(13, () => cut("M-7 -20Q-16 -32 0 -37L9 -18Z"));
      face("M-19 -16L-22 -25 -6 -21 6 -21 22 -25 19 -16 15 11 0 26 -15 11Z");
      mirror(() => {
        cut("M3 -6L17 -10 8 -2Z");
        line("M0 10Q7 17 11 8");
      });
      cut("M-7 2H7L0 11Z");
      break;
    case 62:
      mirror(() => {
        at(0, 0, 0.49, wing);
        cut("M0 -4L12 26 0 21Z");
      });
      face("M-5 13L-6 -19Q0 -30 13 -19L1 -16 6 13Z");
      break;
    case 63:
      radial(8, (i) =>
        cut(i % 2 ? "M0 -26L6 -7 0 0 -6 -7Z" : "M0 -39L6 -7 0 0 -6 -7Z"),
      );
      ring(13);
      break;
    case 64:
      cut("M10 -31A32 32 0 1 0 27 17Q-15 23 10 -31");
      sparkle(17, -12, 11);
      break;
    case 65:
      ring(19);
      ring(16);
      radial(18, (i) =>
        cut(
          i % 2 ? "M-2 -22L0 -38 3 -22Z" : "M-3 -21Q-5 -28 2 -35Q0 -27 4 -21Z",
        ),
      );
      break;
    case 66:
      at(0, 0, 0.78, () => flower(9));
      break;
    case 67:
      at(0, 0, 0.8, () => ornamentLine(g, 54), -0.82);
      break;
    case 68:
      at(0, 0, 0.79, plume);
      cut("M0 -36Q-21 -14 0 17Q21 -14 0 -36");
      line("M-13 12H13", 3);
      break;
    case 69:
      mirror(() => at(2, -4, 0.58, wing));
      face("M0 -23L21 -17Q24 16 0 31Q-24 16 -21 -17Z");
      sparkle(0, 0, 15);
      break;
    case 86:
    case 88:
    case 89: {
      const a = new Path2D();
      for (let i = 0; i < 100; i++) {
        const t = (i * tau) / 100,
          r = n === 89 ? 42 + 5 * Math.cos(10 * t) : 46;
        a.lineTo(r * Math.cos(t), r * Math.sin(t));
      }
      a.closePath();
      g.fillStyle = body;
      g.fill(a);
      if (d.rim) {
        g.stroke(a);
        ring(35);
        ring(38);
        radial(n === 89 ? 10 : 28, () => dot(0, 41, 1.2));
      }
      at(0, 0, 0.47, () => flower(n === 89 ? 8 : 5));
      break;
    }
    case 90:
      at(-18, 0, 0.64, () => {
        ring(46);
        if (d.rim) ring(40);
        radial(19, () => dot(0, 34, 1.3));
      });
      repeat(4, (i) => at(19, i * 9 - 15, 0.6, scroll));
      break;
    case 92:
      seal("M0 -47L47 39H-47Z");
      dot(0, -23, 3);
      break;
    case 93:
      seal("M-42 -32H42V32H-42Z");
      line("M-39 -40H39M-39 40H39", 1.8);
      break;
    case 94:
      seal("M-43 -42L42 -45 44 42 -41 44Z");
      break;
    case 95:
      dot(0, 0, 42);
      g.fillStyle = body;
      g.beginPath();
      g.arc(0, 0, 37, 0, tau);
      g.fill();
      if (d.rim) ring(31);
      break;
    case 96:
      mirror(() => at(14, 14, 0.78, leaf, 2.23));
      at(0, -5, 0.9, rose);
      break;
    case 97:
      flower(5);
      break;
    case 98:
      line(
        "M-32 48C42 7 -37 1 37 -47 M-2 2C-59 14 -46 -33 -23 -14Q-20 -7 -28 -6",
      );
      repeat(5, (i) =>
        at(i * 10 - 21, 35 - i * 17, 0.65, leaf, i % 2 ? -1.1 : 1.2),
      );
      break;
    case 99:
      lily();
      break;
    case 101:
      line("M-43 -39Q-22 -22 45 -41");
      repeat(3, (i) => {
        const x = i * 26 - 24;
        at(x, -33, 0.61, leaf, i === 0 ? -1.8 : 1.3);
        repeat(i === 1 ? 13 : 9, (j) =>
          at(x + (j % 2 ? 5 : -5), -25 + j * 5, 0.26 - j * 0.011, () =>
            flower(4),
          ),
        );
      });
      break;
    case 102:
      stem();
      at(0, -6, 0.78, () =>
        radial(6, () => {
          face("M0 0C-32 -31 23 -48 14 -19Q6 -34 1 -8Z");
          repeat(4, (i) => {
            g.rotate(i * 0.22);
            line("M0 0Q-4 -52 29 -44", 0.65);
            dot(29, -44, 1.45);
          });
        }),
      );
      break;
    case 103:
      repeat(3, (i) => at(0, 0, 0.98 - i * 0.24, () => flower(6), i * 0.48));
      radial(14, () => dot(0, 9, 2.3));
      break;
    case 104:
      repeat(26, (i) => at(0, Math.sqrt(i) * 7, 0.26, () => flower(4)), 2.4);
      break;
    case 105:
      repeat(7, (i) =>
        at(
          0,
          0,
          1 - Math.abs(3 - i) * 0.17,
          () => {
            face("M0 6L-11 -23 -5 -21 -6 -32 0 -49 6 -32 5 -21 11 -23Z");
            line("M0 5V-40");
          },
          (i - 3) * 0.71,
        ),
      );
      line("M0 0V48");
      break;
    case 106:
      mirror(() => {
        face("M0 31Q-17 5 -46 -14Q-31 -43 -6 -41Z");
        repeat(8, (i) =>
          line("M0 29L-" + (6 + i * 5) + " " + (-40 + i * 3), 0.48),
        );
      });
      line("M0 31V49");
      break;
    case 107:
    case 108:
    case 109:
      line("M-17 48Q-4 -2 14 -44", 1.4);
      repeat(n === 109 ? 20 : 11, (i) => {
        const z = i / (n === 109 ? 20 : 11),
          x = -13 + z * 24,
          y = 33 - z * 71;
        at(
          x,
          y,
          (n === 109 ? 0.91 : n === 107 ? 0.68 : 0.45) * (1 - z * 0.57),
          () => {
            if (n === 108) {
              leaf();
              line("M0 -34V-66");
            } else leaf();
          },
          (i % 2 ? 1 : -1) * (n === 108 ? 0.55 : 1.1),
        );
        if (n === 107 && i % 3 === 0) dot(x - 7, y, 5, true);
      });
      break;
    case 110:
      repeat(5, (i) => {
        line("M0 45L" + (i * 15 - 30) + " -12");
        at(
          i * 15 - 30,
          -13 - (i % 2) * 19,
          0.39,
          i % 2 ? rose : () => flower(7),
        );
      });
      at(0, 21, 0.59, () => knot(3));
      break;
    case 112:
      face("M0 -49C-94 66 94 66 0 -49Z");
      cut("M0 -42L-17 14 0 38 -7 10Z");
      line("M0 -44L21 17 0 39 -23 19Z");
      break;
    case 113:
      face("M0 -46A31 46 0 1 0 0 46A31 46 0 1 0 0 -46Z");
      repeat(
        10,
        (i) => {
          g.scale(0.7, 1);
          line("M0 -46L13 -28 -13 -28Z");
        },
        tau / 10,
      );
      at(0, 0, 0.58, jewel);
      break;
    case 114:
      radial(6, () => {
        line("M0 0V-48 M-14 -39L0 -25 14 -39M-9 -26L0 -17 9 -26", 1.4);
        dot(0, -47, 2);
      });
      ring(15);
      break;
    case 115:
      pearl();
      break;
    case 116:
      repeat(13, (i) => {
        g.scale(1, 3.1);
        at(i * 7.5 - 45, 9 - (i - 6) ** 2 * 0.5, 0.081, pearl);
      });
      break;
    case 117:
      g.scale(1, 2.3);
      chain(7);
      break;
    case 118:
      line("M-49 -43L0 -4 49 -43");
      dot(0, -4, 5, true);
      at(0, 23, 0.47, jewel);
      break;
    case 119:
      at(0, 12, 0.78, () => {
        ring(43);
        ring(36);
      });
      face("M-23 -32L-14 -44H14L23 -32 0 -10Z");
      line("M-23 -32H23M-7 -44L0 -10 8 -44");
      break;
    case 120:
      radial(10, () => at(0, -32, 0.32, jewel));
      ring(22);
      at(0, 0, 0.44, pearl);
      break;
    case 121:
      radial(5, () => {
        dot(0, -23, 21, true);
        dot(0, -23, 17, true);
        dot(0, -23, 13, true);
      });
      dot(0, 0, 8);
      break;
    case 122:
      mirror(() =>
        repeat(3, (i) => {
          g.translate(-i * 3, 0);
          line(
            "M41 -33C35 -8 -35 -23 -34 14C-33 36 -4 35 1 12C9 -31 -23 -31 -21 2Q-17 27 17 26",
            0.86,
          );
        }),
      );
      at(0, 6, 0.25, () => flower(5));
      break;
    case 123:
      repeat(7, (i) => {
        g.translate(i * 13 - 40, 0);
        repeat(2, (j) => {
          if (j) g.scale(1, -1);
          if ((j + i) % 2) g.scale(-1, 1);
          face("M-6 -25Q-7 -32 0 -32L6 -32Q7 -15 12 0L6 22H0Q6 5 -6 -25Z");
          line("M-3 -27L6 1", 0.65);
        });
      });
      break;
    case 125:
      face(
        "M-47 -36L0 -6 46 -35 23 11 8 16 -14 37 -17 13 -37 8 -42 -6 -50 -5 -42 -15 -29 1Z",
      );
      line("M-29 1L8 16 46 -35 0 -6 -14 37 M-47 -36L-17 13");
      break;
    case 126:
      radial(16, () => {
        face("M0 0V-47L18 -43Z");
        line("M0 -36L14 -33");
      });
      ring(13);
      dot(0, 0, 6);
      break;
    case 127:
      cloud();
      at(18, -19, 0.63, cloud);
      at(-17, 22, 0.55, cloud);
      break;
    case 128:
    case 129:
    case 130:
    case 131:
      ring(47);
      ring(43);
      if (n === 128) at(0, 0, 0.9, () => flower(5));
      if (n === 129) {
        repeat(3, (i) => {
          const x = i * 18 - 18;
          line("M0 29L" + x + " -27");
          repeat(i === 1 ? 5 : 3, (j) => dot(x, -9 - j * 6, 2.5));
        });
        mirror(() => at(0, 28, 0.9, leaf, 1.04));
        at(0, 31, 0.85, leaf);
      }
      if (n === 130)
        mirror(() => {
          line("M0 -32Q51 -17 9 35");
          repeat(8, (i) =>
            at(
              9 + Math.sin(i * 0.36) * 14,
              -24 + 7 * i,
              0.34 - i * 0.025,
              leaf,
              2.23,
            ),
          );
        });
      if (n === 131) {
        cut("M18 -31A34 34 0 1 0 27 21Q-12 24 18 -31");
        at(6, 6, 0.48, cloud);
      }
      break;
    case 132:
      face("M-42 -30H42V47H-42Z");
      line("M0 -49V-18M-34 -24H34V44H-34Z");
      dot(0, -24, 4);
      break;
    case 133:
      face("M-39 -34H39V34H-39Z");
      mirror(() => {
        face("M36 -45H45V45H36Z");
        line("M34 -29H0M34 29H0");
      });
      break;
    case 134:
      face("M0 -27Q42 -26 37 9Q28 47 0 44Q-42 43 -36 2Q-31 -25 0 -27Z");
      dot(0, -35, 10, true);
      line("M-36 0H37M-36 6H36M0 8V40", 2);
      dot(0, 25, 7);
      break;
    case 135:
      face("M-42 -48H42V48H-42Z");
      line(
        "M-35 -42H35V42H-35ZM0 -30V29M-17 -19H17M-15 -8L13 16M-19 14L18 -5",
        2,
      );
      dot(0, 30, 7, true);
      break;
    case 137:
      repeat(2, (i) =>
        at(i ? 23 : -17, i ? 17 : -10, i ? 0.55 : 0.72, () => {
          radial(12, () => cut("M-6 -42V-30H6V-42Z"));
          ring(31);
          ring(24);
          ring(9);
          radial(6, () => line("M0 8V24", 4));
        }),
      );
      break;
    case 138:
      circuit();
      at(2, 2, 0.93, circuit, Math.PI);
      break;
    case 139:
      repeat(
        4,
        () => {
          line("M-46 -12V-37L-37 -46H-7 M-38 -21V-34L-34 -38H-18");
          cut("M-48 -39V-49H-38Z");
          repeat(5, (i) => dot(-32 + i * 4, -42, 1));
        },
        tau / 4,
      );
      ring(24);
      radial(24, (i) => line(i % 3 ? "M0 -26V-28" : "M0 -26V-33"));
      break;
    case 140:
      ring(39);
      ring(31);
      ring(8);
      radial(4, () => line("M0 -47V-18"));
      dot(0, 0, 2);
      break;
    case 141:
      ring(45);
      repeat(25, (i) => {
        g.rotate((i - 12) * 0.19);
        line(i % 4 ? "M0 -39V-34" : "M0 -39V-28");
      });
      cut("M-4 1L28 -26 2 5Z");
      dot(0, 0, 6);
      line("M-14 23H14");
      break;
    case 142:
      repeat(38, (i) => {
        g.fillStyle = ink;
        g.fillRect(i * 2.45 - 46, -34, i % 3 ? 1 : 2, i % 7 ? 61 : 73);
      });
      break;
    case 143:
      face("M-49 -33H34L48 -5V33H-49Z");
      line("M-40 -16H22M-40 -4H1M-40 9H31", 2);
      cut("M30 -17H39V-8H30Z");
      break;
    case 144:
      radial(6, () =>
        at(0, -29, 0.32, () => radial(6, () => line("M0 -50L43.301 -25", 2))),
      );
      break;
    case 145:
      face("M-29 -39H29V3L12 19H-12L-29 3Z");
      repeat(5, (i) => {
        g.translate(i * 10 - 20, 0);
        line("M0 -47V-27M0 -7V7", 2);
      });
      line("M-7 19V47M7 19V47", 3);
      break;
    case 146:
      face("M-46 -40H46V40H-46Z");
      line("M-42 -34H42V34H-42Z");
      mirror(() => {
        dot(37, -26, 3);
        dot(37, 26, 3);
      });
      break;
    case 147:
      radial(6, () => {
        face("M0 -45L39 -22 0 0Z");
      });
      dot(0, 0, 25);
      cut("M-15 6L9 -16 15 -9 -8 14Z", body);
      break;
    case 148:
      face("M-49 -29H49V29H-49Z");
      repeat(8, (i) => {
        g.translate(-48 + i * 11, 0);
        cut("M0 24L9 -24H15L6 24Z");
      });
      break;
    case 149:
      repeat(3, (i) => {
        g.rotate(i * 1.04);
        g.scale(1, 0.35);
        ring(47);
      });
      dot(0, 0, 7);
      dot(36, -10, 4);
      break;
    case 150:
      dot(0, 31, 6);
      repeat(4, (i) => {
        g.beginPath();
        g.arc(0, 32, 16 + i * 10, -2.4, -0.74);
        g.lineWidth = 4;
        g.stroke();
      });
      line("M0 -14V-38");
      break;
    default:
      throw Error("図案がありません " + n);
  }
  if ((n >= 56 && n <= 69) || (n >= 86 && n <= 95)) {
    g.fillStyle = ink;
    symbol(g, d.symbol, 0, -24, 8);
    if (d.band) {
      g.fillStyle = body;
      g.fillRect(-43, 17, 86, 14);
      line("M-43 17H43V31H-43Z");
    }
  }
}

export function textile(g: C, d: Decor, w: number, h: number) {
  const step = d.part + d.gap,
    R = Math.hypot(w, h) / 2,
    n = Math.ceil(R / step) + 3;
  if (n * n > 5400) throw Error("模様を大きくするか間隔を広げてください");
  const id = +d.id.slice(2);
  g.save();
  g.rotate((d.direction * tau) / 360);
  g.translate(d.ox % (step * 2), d.oy % (step * 2));
  g.scale(d.part / 100, d.part / 100);
  for (let j = -n; j <= n; j++)
    for (let i = -n; i <= n; i++) {
      g.save();
      g.translate(
        ((i + ([164, 169, 176, 177].includes(id) ? (j % 2) * 0.5 : 0)) *
          step *
          100) /
          d.part,
        (j * step * 100) / d.part,
      );
      g.strokeStyle = g.fillStyle = (i + j) % 2 ? d.color : d.second;
      g.lineWidth = 2.6;
      const {
        cut,
        line,
        dot,
        radial,
        repeat,
        plume,
        mirror,
        at,
        scroll,
        flower,
      } = pen(g);
      switch (id) {
        case 161:
          plume();
          cut("M0 -49Q-22 -21 0 13Q22 -21 0 -49");
          mirror(() => line("M6 28C39 46 52 -8 22 -28Q4 -44 25 -48"));
          break;
        case 162:
          cut("M0 -50L50 0 0 50 -50 0Z");
          g.setLineDash([4, 4]);
          line("M-50 -50L50 50M50 -50L-50 50");
          break;
        case 164:
          repeat(2, (j) => {
            g.translate(0, j * 50);
            repeat(5, (i) => {
              g.beginPath();
              g.arc(0, 0, 50 - i * 9, Math.PI, tau);
              g.stroke();
            });
          });
          break;
        case 165:
          radial(6, () =>
            line("M0 0V-50L43.3 -25Z M0 -50L14.43 -25H43.3M14.43 -25L0 0"),
          );
          break;
        case 166:
          line("M-50 0H50M0 -50V50M-50 9H50M9 -50V50");
          break;
        case 167:
          dot(0, 0, 27);
          break;
        case 168:
          cut("M-33 -50H-9V50H-33Z M-2 -50H6V50H-2Z");
          break;
        case 169:
          radial(6, () => line("M0 -48L41.57 -24"));
          break;
        case 171:
          repeat(5, (i) => {
            g.translate(i * 20 - 40, 0);
            line("M-10 0Q0 54 10 0Q0 -54 -10 0Z");
            dot(0, 0, 4);
            dot(0, 32, 2);
          });
          line("M-50 -32H50M-50 -38H50");
          break;
        case 172:
          line("M-50 0H-22L0 -22V-50M50 0H22L0 22V50M-50 15H-21L8 -14H37");
          dot(37, -14, 4, true);
          break;
        case 173:
          scroll();
          at(0, 16, 0.82, scroll, Math.PI);
          cut("M0 0Q-2 -31 -31 -30Q-2 -22 0 0");
          break;
        case 174:
          cut(
            "M-50 -5L-14 -41V-17H17L46 -46V-12L18 16H46L16 46H-17V18L-50 49V13L-32 -5Z",
          );
          break;
        case 175:
          line("M-50 0L0 -50 50 0 0 50Z M-37 0L0 -37 37 0 0 37Z");
          break;
        case 176:
          at(0, 0, 0.91, () => flower(6));
          break;
        case 177:
          repeat(5, (i) => {
            g.beginPath();
            g.ellipse(0, 0, 10 + i * 9, 4 + i * 4, 0, 0, tau);
            g.stroke();
          });
          break;
        case 178:
          repeat(2, (i) => {
            g.fillRect(i * 88 - 49, -33, 10, 24);
            g.fillRect(i * 88 - 49, 9, 10, 24);
          });
          line("M-32 -50V50M32 -50V50M-32 0H32");
          break;
        case 179:
          radial(4, () => {
            cut("M0 0L-48 -48H0Z");
            line("M7 -7V-42H42Z");
          });
          break;
        case 180:
          radial(4, () =>
            line("M0 0Q38 -36 0 -50Q-38 -36 0 0M0 0Q40 -7 50 -50Q7 -40 0 0"),
          );
          break;
      }
      g.restore();
    }
  g.restore();
}
