import { random, type Point } from "./layout";
import type { C } from "../photo/sampling";

// Each motif uses a 100-unit design space and its own random stream.
export function illustrate(g: C, id: string, p: Point) {
  const n = Number(id.slice(2)),
    r = random(p.seed),
    c = p.color,
    W = "#ffffff",
    D = "#211735",
    T = Math.PI * 2;
  g.scale(0.01, 0.01);
  g.lineCap = "round";
  g.lineJoin = "round";
  type Paint = string | CanvasGradient;
  const path = (d: string, paint: Paint = c, width = 0) => {
    const a = new Path2D(d);
    if (width) {
      g.strokeStyle = paint;
      g.lineWidth = width;
      g.stroke(a);
    } else {
      g.fillStyle = paint;
      g.fill(a);
    }
  };
  const dot = (
    x: number,
    y: number,
    a: number,
    b = a,
    paint: Paint = c,
    line = 0,
  ) => {
    g.beginPath();
    g.ellipse(x, y, a, b, 0, 0, T);
    if (line) {
      g.strokeStyle = paint;
      g.lineWidth = line;
      g.stroke();
    } else {
      g.fillStyle = paint;
      g.fill();
    }
  };
  function light(x: number, y: number, a: number, b = a, color = c, alpha = 1) {
    g.save();
    g.globalAlpha *= alpha;
    g.translate(x, y);
    g.scale(a, b);
    const z = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    z.addColorStop(0, color);
    z.addColorStop(0.42, color + "70");
    z.addColorStop(1, color + "00");
    dot(0, 0, 1, 1, z);
    g.restore();
  }
  function grad(...colors: string[]) {
    const z = g.createLinearGradient(-28, -32, 24, 39);
    colors.forEach((v, i) => z.addColorStop(i / (colors.length - 1), v));
    return z;
  }
  const silk = grad(W, c, c, c + "55"),
    metal = grad(D, W, c, W, D);
  function repeat(k: number, fn: (i: number) => void, angle = 0) {
    for (let i = 0; i < k; i++) {
      g.save();
      g.rotate(i * angle);
      fn(i);
      g.restore();
    }
  }
  const ray = (k: number, fn: (i: number) => void) => repeat(k, fn, T / k);
  const mirror = (fn: () => void) =>
    repeat(2, (i) => {
      if (i) g.scale(-1, 1);
      fn();
    });
  const star = () =>
    path("M0 -49 Q3 -4 31 0 Q4 3 0 49 Q-4 3 -31 0 Q-3 -4 0 -49", silk);
  function fracture(branches: number, width: number) {
    let x = 0,
      y = -49;
    repeat(branches, (i) => {
      const u = x + (r() - 0.5) * 28,
        v = y + 98 / branches;
      const d = "M" + x + " " + y + "L" + u + " " + v;
      if (n === 17 || n === 41) path(d, c + "49", width * 4);
      path(d, c, width * (1 - (i / branches) * 0.75));
      if (r() < 0.5)
        path(
          "M" + u + " " + v + "l" + (r() - 0.5) * 49 + " 8 4 9",
          c,
          width * 0.38,
        );
      x = u;
      y = v;
    });
  }
  switch (n) {
    case 2:
      dot(0, 0, 40, 40, grad(c, D));
      repeat(
        18,
        (i) => {
          const s = 1 - i * 0.047;
          g.scale(s, s);
          path(
            "M-34 12 C-60 -17 -21 -58 13 -42 Q44 -39 42 -9 Q18 -33 -12 -17 Q-27 -11 -34 12",
            grad(W, c, "#780e36"),
          );
          path("M-34 12 Q-9 -39 42 -9", "#ffdbcf99", 1);
        },
        2.4,
      );
      break;
    case 3:
      path("M0 -50 Q-11 0 4 47", "#779854", 1.4);
      repeat(24, (i) => {
        g.translate((i % 2 ? 1 : -1) * (17 - i * 0.68) * r(), 39 - i * 3.8);
        g.rotate(i % 2 ? -0.6 : 0.6);
        g.scale(0.33 + i * 0.029, 0.33 + i * 0.029);
        path(
          "M0 0 C-28 -7 -19 21 -1 21 C17 20 22 -9 0 0",
          grad(W, c, "#67349c"),
        );
        dot(0, 5, 2, 4, W);
      });
      break;
    case 4:
      ray(7, () => {
        path("M0 0 C-31 -28 20 -44 17 -23 Q9 -38 1 -20 Q-5 -13 0 0", silk);
        repeat(4, () => {
          g.rotate(r() * 0.8);
          path("M0 0 Q-8 -50 26 -43", c, 1);
          dot(26, -43, 2, 1, "#ffda74");
        });
      });
      break;
    case 5:
      repeat(
        10,
        (i) => {
          if (i > 4) g.scale(0.7, 0.7);
          path(
            "M0 10 C-38 -5 -36 -48 -9 -43 C19 -55 41 -22 0 10",
            grad("#ffb490", c, "#84092c"),
          );
        },
        2.6,
      );
      ray(16, () => {
        path("M0 0L0 -13", "#fff3af", 2);
        dot(0, -13, 2, 2, "#ffbe42");
      });
      break;
    case 6:
      repeat(
        26,
        (i) => {
          g.translate(0, Math.sqrt(i) * 7);
          g.globalAlpha *= 0.6 + 0.4 * r();
          ray(4, () => path("M0 0 Q-12 -10 0 -14 Q12 -12 0 0", silk));
          dot(0, 0, 2, 2, W);
        },
        2.4,
      );
      break;
    case 7:
      path("M0 0L0 46", c, 2);
      repeat(7, (i) => {
        g.rotate((i - 3) * 0.65);
        g.scale(1, 1 - Math.abs(i - 3) * 0.15);
        path(
          "M0 5 L-11 -21 -6 -19 -8 -32 -4 -29 0 -49 6 -26 9 -29 6 -18 11 -20Z",
          silk,
        );
        path("M0 0V-39", "#fff0bdab", 1);
      });
      break;
    case 8:
      path("M0 49L0 10", c, 2);
      mirror(() => {
        path(
          "M0 15 Q-15 6 -48 -10 Q-45 -32 -23 -37 L-19 -34 Q-9 -40 -4 -39Z",
          silk,
        );
        repeat(8, (i) =>
          path(
            "M0 14Q-8 0 " + (-5 - i * 5) + " " + (-34 + i * 2),
            "#fffdc39c",
            0.8,
          ),
        );
      });
      break;
    case 10:
      path(
        [
          "M-44 3Q-9 -42 45 -25Q34 32 -44 3",
          "M0 40C-62 -30 -1 -55 6 -32Q55 -45 0 40",
          "M-37 30Q-31 -50 43 -32Q46 10 -37 30",
        ][p.seed % 3],
        silk,
      );
      break;
    case 11:
      light(0, 0, 56);
      dot(0, 0, 22, 18, silk);
      break;
    case 13:
      light(0, 0, 6, 55);
      dot(0, 17, 3, 19, W);
      break;
    case 14:
    case 18:
      ray(n === 14 ? 6 : 3, () => {
        path("M0 0V-48", c, 2);
        repeat(n === 14 ? 3 : 12, (i) => {
          g.translate(0, -6 - i * (n === 14 ? 12 : 3));
          const a = n === 14 ? 11 : r() * 18;
          path("M-" + a + " -10L0 0 " + a + " -10", c, 1.7);
        });
      });
      break;
    case 15:
      path("M0 -50L2 44Q0 53 -2 44Z", grad(c + "00", c, W));
      break;
    case 16:
      light(0, 0, 5, 42, c, 0.54);
      break;
    case 17:
      fracture(16, 1);
      break;
    case 19:
    case 56:
      if (n === 19)
        repeat(3, (i) => {
          g.rotate((i - 1) * 0.52);
          g.translate(0, 9);
          path("M0 -54L12 -32 7 21 -12 24 -15 -33Z", silk);
          path("M0 -54L-5 -31 7 21 12 -32Z", "#ffffff96");
        });
      else {
        path("M0 -50L23 -18 14 29 -5 49 -23 11 -18 -31Z", grad(W, c, D));
        path("M0 -50L-8 -15 23 -18Z M-8 -15L14 29 -5 49Z", "#ffffff98");
        path("M-18 -31L-8 -15 -23 11 M23 -18L14 29 -8 -15", W, 1);
      }
      break;
    case 21:
      path("M0 -47L28 0 0 33 -25 0Z", metal);
      light(0, 0, 46);
      break;
    case 22:
      star();
      repeat(7, () => dot(r() * 100 - 50, r() * 100 - 50, r() * 4));
      break;
    case 23:
      light(0, 0, 50);
      light(0, 0, 22, 20, "#ebff5c");
      dot(0, 0, 8, 9, W);
      break;
    case 26:
      light(-24, 0, 27);
      light(-24, 0, 74, 1, W);
      repeat(7, (i) => {
        const a = r() * 9 + 1;
        dot(i * 11 - 17, 0, a, a, c + "55", 0.6);
        light(i * 11 - 17, 0, a, a, c, 0.36);
      });
      break;
    case 27:
      star();
      light(0, 0, 19, 19, W);
      break;
    case 28:
      repeat(7, (i) => {
        g.translate(0, i * 2);
        path(
          "M-55 21Q-3 -61 55 14",
          ["#ff7777", "#ffac58", "#fff580", "#93ffbd", c, "#85b5ff", "#dd84ff"][
            i
          ] + "84",
          3,
        );
      });
      break;
    case 29:
      light(0, 0, 43);
      ray(8, (i) => light(0, 0, 1, i % 2 ? 42 : 21, W));
      dot(0, 0, 7, 7, W);
      break;
    case 30:
    case 93:
      dot(
        0,
        0,
        41,
        41,
        n === 30
          ? grad(W, c, c + "00", c)
          : grad("#ffafdb", "#95fff7", c, "#fff997"),
        2,
      );
      dot(0, 0, 40, 40, grad(c + "60", c + "00", c + "37"));
      path("M-33 -11 Q-27 -30 -7 -34", W, 4);
      dot(-29, -24, 3, 3, W);
      path("M14 33Q30 27 32 15", c, 3);
      if (n === 93)
        path("M-31 17 Q-1 46 27 18", grad("#ff98ed", c, "#ffd26f"), 5);
      break;
    case 31:
      path(
        "M0 -48C-10 -20 -48 14 -18 35C16 57 42 20 19 -10Z",
        grad(c + "19", c + "73", W),
      );
      dot(-12, 12, 5, 10, W);
      path("M-6 33Q14 36 21 17", c, 3);
      break;
    case 32:
      repeat(24, () => {
        g.rotate(r() * 2 - 1);
        dot(0, -r() * 50, 1 + r() * 2, 2 + r() * 5, silk);
      });
      path("M-32 -14Q-4 11 19 -27Q15 20 -32 -14", silk);
      break;
    case 33:
      repeat(4, (i) => {
        g.globalAlpha *= 1 - 0.21 * i;
        dot(0, 0, 12 + i * 12, 3 + i * 3, c, 1.6);
      });
      break;
    case 34:
      repeat(7, () => {
        g.translate(r() * 61 - 30, r() * 19);
        light(0, 0, r() * 30, 2);
      });
      break;
    case 35:
      path("M-9 -50 L5 -50 26 52 -29 52Z", grad(c + "80", c + "19", c + "00"));
      light(0, -41, 31, 7);
      break;
    case 36:
      path("M-58 0Q-23 22 -6 -4T35 -4Q22 -9 19 0Q22 21 57 7Q23 40 -58 0", silk);
      path("M-44 9Q-12 23 3 -1T34 -5", W, 1);
      repeat(15, () => dot(r() * 26 + 9, -r() * 18, 1));
      break;
    case 37:
      light(0, 0, 12, 49);
      dot(0, 0, 4, 19, "#ffffb6");
      break;
    case 38:
    case 40:
      light(0, 9, 46, 50, c, 0.6);
      repeat(n === 38 ? 5 : 2, (i) => {
        g.translate(r() * 22 - 11, i * 5);
        g.scale(1 - i * 0.12, 1 - i * 0.13);
        path(
          n === 38
            ? "M0 40Q-33 31 -21 -10Q-19 4 -12 4C-21 -22 9 -21 1 -52Q24 -26 13 -8L23 -18Q35 24 0 40"
            : "M0 34C-56 21 18 -18 -15 -50C36 -25 -13 -12 15 -5Q38 17 0 34",
          grad(c + "22", c, n === 38 ? "#fff884" : W),
        );
      });
      break;
    case 39:
      path("M-37 4 L-15 -21 31 -7 13 25Z", grad(D, c, D));
      break;
    case 41:
      ray(3, () => fracture(10, 1.5));
      light(0, 0, 24);
      break;
    case 43:
    case 44:
    case 45:
    case 46:
    case 47:
    case 100:
      repeat(18, (i) => {
        const u = i / 18,
          x = r() - 0.5,
          y = r() - 0.5;
        if (n === 44 || n === 45)
          light(
            Math.sin(u * 8) * 11 + x * 16,
            42 - u * 84,
            6 + u * 25,
            n === 44 ? 14 : 29,
            c,
            n === 44 ? 0.3 : 0.64,
          );
        else if (n === 46)
          light(x * 86, y * 19, 26, 12 + r() * 15, y < 0 ? c : D, 0.67);
        else if (n === 47)
          light(
            Math.cos(i) * 31 * r(),
            Math.sin(i) * 29,
            20 + r() * 21,
            13 + r() * 19,
            c,
            0.44,
          );
        else if (n === 100)
          light(x * 82, Math.sin(u * 7) * 13, 31, 6 + r() * 11, c, 0.29);
        else light(x * 66, y * 48, 42, 29, c, 0.49);
      });
      break;
    case 48:
      path(
        "M-20 50C36 3 -55 -9 22 -51C-25 -13 42 -1 5 50",
        grad(c + "55", c, D),
      );
      break;
    case 50:
      path(
        [
          "M-14 42V-41L19 -15 -14 6 21 41",
          "M0 44V-43 M-26 -25L0 4 25 -25",
          "M-19 41V-40L21 38V-41",
          "M0 44V-42 M-24 1L0 -42 24 1 M-17 15H17",
          "M-24 38L19 -36 -19 -12 24 32",
        ][p.seed % 5],
        silk,
        5,
      );
      break;
    case 51:
      light(0, 0, 49);
      path("M0 -33L14 0 0 33 -14 0Z", W, 3);
      dot(0, 0, 6, 6, W);
      break;
    case 52:
      repeat(5, (i) =>
        path(
          "M-49 31Q-19 " + (-40 + i * 6) + " 42 1",
          grad(c + "00", c, W),
          0.7,
        ),
      );
      light(42, 1, 8);
      break;
    case 53:
      ray(7, () => {
        path("M0 0C-13 -22 31 -40 49 0Q19 -32 0 0", grad(c + "00", c, W));
        repeat(16, () => dot(r() * 45, r() * 30 - 30, r(), undefined, W));
      });
      light(0, 0, 22);
      break;
    case 54: {
      let d = "";
      repeat(7, (i) => {
        const x = i * 15 - 45,
          y = r() * 52 - 26;
        d += (i ? "L" : "M") + x + " " + y;
        light(x, y, 6);
        dot(x, y, 1.2, 1.2, W);
      });
      path(d, c, 0.58);
      break;
    }
    case 55:
      repeat(7, (i) => {
        g.translate((i - 3) * 14, 0);
        if (i === 3) {
          dot(0, 0, 6, 6, silk);
          return;
        }
        if (i > 3) g.scale(-1, 1);
        const k = 2 - Math.min(i, 6 - i);
        path("M0 -6 A6 6 0 0 1 0 6 Q" + (k - 1) * 9 + " 0 0 -6", silk);
        dot(0, 0, 6, 6, c + "66", 0.19);
      });
      break;
    case 57:
      repeat(92, (i) => {
        const u = i / 92,
          y = Math.sin(u * 9) * 9 + Math.sin(u * 21) * 3;
        g.translate(i - 46, y);
        g.globalAlpha *= Math.sin(u * Math.PI) * (0.28 + r() * 0.48);
        path("M0 1L8 -42", grad(c + "00", c, "#62ffdf"), 1.6);
        light(0, 0, 4, 6, "#8bffcc");
      });
      break;
    case 58:
    case 59:
      mirror(() => {
        const moth = n === 59;
        path(
          moth
            ? "M0 -11Q22 -18 47 13L36 11 41 18 22 18 10 32 0 19Z"
            : "M0 6 Q12 -33 47 -36Q46 -7 24 1 C56 22 18 48 9 18Z",
          moth ? grad(D, c, D) : grad(c, W, c, D),
        );
        path("M0 -11 Q7 -32 15 -26 M1 6L33 -4 M1 6L15 22", D, 1);
        dot(24, moth ? 3 : -12, 5, 5, D);
        dot(24, moth ? 3 : -12, 3, 3, c);
        repeat(4, (i) => dot(12 + i * 4, 11 + i, 1.4, 1.4, W));
      });
      dot(0, 2, 3, 19, D);
      break;
    case 61:
      path(
        "M-38 1Q-33 -26 5 -21L-4 -9 11 -21 47 -8Q31 12 10 14L3 8 5 15Q-25 19 -38 1",
        grad(c, "#07091a", c),
      );
      path("M-52 4Q-19 -3 40 -7", "#9999bb", 1);
      repeat(18, (i) =>
        path(
          "M" + (i * 3 - 28) + " -2l10 -12 m-10 12l12 12",
          "#adb1cf55",
          0.65,
        ),
      );
      break;
    case 62:
      path(
        "M0 5Q-28 -26 -50 -9Q-24 -11 -1 15L5 21 5 13Q25 -15 49 -22Q17 -21 0 5",
      );
      break;
    case 63:
      path(
        "M-46 0 Q-31 -17 -9 -12L3 -22 2 -10 23 -2 45 -16 39 0 45 15 22 3 Q-18 25 -46 0",
        silk,
      );
      dot(-31, -2, 2, 2, D);
      break;
    case 64:
      path(
        "M-37 -31 L17 -45 39 -19 31 31 -23 41 -41 11 -31 9Z",
        grad("#9c6519", c, W, c, "#9c6519"),
      );
      break;
    case 65:
      path("M-44 -9L22 -35 38 22 -30 24Z M-41 32L14 29 -23 42Z", metal);
      path("M-44 -9L22 -35 0 0Z", W + "88");
      break;
    case 66:
      repeat(45, (i) => {
        const a = 1 + r() ** 5 * 12;
        dot((r() - 0.5) * i * 2, (r() - 0.5) * i, a, a * 0.8);
      });
      path("M-40 0Q1 -20 51 6Q-6 3 -40 13");
      break;
    case 67:
      path("M-46 0H31M-13 -6H48M-27 6H14", silk, 4);
      break;
    case 68:
      repeat(5, (i) => {
        g.translate(0, i * 3);
        path("M-51 0C-23 1 -19 -29 0 -7S32 3 51 0", c, 1);
      });
      dot(22, 13, 11, 6, c, 1);
      dot(22, 13, 7, 3, c, 1);
      break;
    case 71:
      path("M-47 2Q-12 -8 43 2", grad(c + "00", c, c + "00"), 1 + r() * 3);
      break;
    case 74:
      path("M-20 -20H20V20H-20Z", c, 5);
      light(0, 0, 48);
      path("M0 0H-48", c, 3);
      break;
    case 75:
      repeat(3, (i) => {
        g.translate(0, i * 4);
        path("M-50 15H-27L4 -16H36", c, 1);
        dot(38, -16, 2, 2, c, 1);
      });
      break;
    case 76:
      ray(6, () => path("M0 -46L39.84 -23", c, 2));
      break;
    case 77:
      repeat(8, (i) => {
        g.translate(0, i * 12 - 44);
        if (r() < 0.5) dot(0, 0, 3, 4, c, 1.4);
        else path("M-2 -2L0 -4V4H2", c, 1.4);
      });
      break;
    case 78:
      repeat(25, (i) => {
        g.translate(0, i * 3 - 36);
        path("M-37 0H37", grad(c + "00", c, c + "00"), 1);
      });
      path("M-41 -22V-39H-22 M41 22V39H22", c, 1.4);
      path("M-34 8L0 -25 34 8 0 30Z M0 -25V30 M-34 8H34", silk, 0.8);
      break;
    case 79:
      repeat(24, (i) => {
        const a = 13 - i * 0.45;
        g.fillStyle = c;
        g.fillRect(
          Math.floor((r() * i) / 3) * 10 - 28,
          Math.floor(r() * 7) * 10 - 30,
          a,
          a,
        );
      });
      break;
    case 80:
      repeat(11, (i) => {
        g.fillStyle = [c, "#ff227d", "#00ffff"][i % 3];
        g.fillRect(r() * 60 - 37, r() * 20 - 10, r() * 33, r() * 3);
      });
      break;
    case 82:
      path("M0 -49Q1 0 0 49", grad(c + "00", c, c + "00"), 0.52);
      repeat(6, () => dot(r() * 3, r() * 100 - 50, 0.24, r() * 2));
      break;
    case 84:
      repeat(28, () => {
        g.globalAlpha *= 0.28;
        dot(r() * 46 - 23, r() * 46 - 23, 8 + r() * 15);
      });
      dot(0, 0, 31, 28, c + "66", 1);
      break;
    case 87:
      fracture(13, 1.4);
      break;
    case 88:
      path("M0 41C-89 -19 -28 -59 0 -26C34 -59 78 -15 0 41", silk);
      dot(-23, -20, 6, 4, W);
      break;
    case 89:
      path(
        "M0 -49L13 -15 48 -14 21 9 29 42 0 23 -29 42 -21 9 -48 -14 -13 -15Z",
        silk,
      );
      break;
    case 90:
      mirror(() => {
        path("M0 0L19 43 26 31 39 34 8 -7Z", grad(c, D, c));
        path("M0 -5C65 -66 49 55 0 7Z", silk);
        path("M5 3Q47 -17 35 6Q28 13 5 3", c);
      });
      dot(0, 0, 10, 11, silk);
      break;
    case 91:
      path("M-18 -45Q10 -21 -13 36L16 45Q38 -21 7 -45Z", grad(c, W, c));
      break;
    case 92:
      dot(0, 0, 43);
      break;
    case 94:
      path("M-21 26V-27L28 -39V14 M-21 -17L28 -29", c, 7);
      dot(-31, 27, 14, 10);
      dot(18, 15, 14, 10);
      break;
    case 95:
      ray(10, () => {
        g.rotate(r() * 0.38);
        path("M0 0L4 -16 -4 -29 1 -51", silk, 0.6);
        path("M4 -16L15 -26 -4 -29Z", c + "41");
        path("M4 -16L15 -26", W, 0.32);
      });
      break;
    case 97:
      repeat(9, (i) => {
        g.translate(i * 11 - 44, 0);
        dot(0, 0, 8, i % 2 ? 2 : 5, D, 3.6);
        dot(0, 0, 8, i % 2 ? 2 : 5, metal, 2);
      });
      break;
    case 98:
      ray(10, () => {
        path("M0 0V-53", c, 0.48);
        repeat(7, (i) => {
          const d = i * 6 + 6;
          g.scale(d, d);
          path("M0 -1Q.28 -.78 .588 -.809", c, 0.38 / d);
        });
      });
      break;
    case 99:
      path("M0 -50C-42 -22 28 11 0 50C18 11 -43 -22 0 -50");
      repeat(8, (i) => {
        const u = i / 8;
        g.translate(3 * (-42 * (1 - u) + 23 * u) * u * (1 - u), u * 100 - 49);
        if (i % 2) g.scale(-1, 1);
        path("M0 0Q6 3 17 -7Q9 6 0 7Z");
      });
      break;
    default:
      throw Error("未定義の素材 " + id);
  }
}
