// Original, deterministic cover illustration. It becomes an ordinary editable image asset.

import { encode, pixels } from "./render";

export async function lake() {
  const c = document.createElement("canvas"),
    g = pixels(c, 1200, 1680);
  g.scale(1.5, 1.5);
  let seed = 162;
  const random = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  function rect(x: number, y: number, w: number, h: number, color: string) {
    g.fillStyle = color;
    g.fillRect(x, y, w, h);
  }
  function disc(x: number, y: number, r: number, color: string) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
  }
  function glow(x: number, y: number, r: number, color: string) {
    const a = g.createRadialGradient(x, y, 0, x, y, r);
    a.addColorStop(0, color);
    a.addColorStop(1, "transparent");
    g.fillStyle = a;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function poly(points: number[][], color: string) {
    g.fillStyle = color;
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.closePath();
    g.fill();
  }
  const grad = g.createLinearGradient(0, 0, 0, 1120);
  for (const [i, color] of [
    "#081831",
    "#10284a",
    "#10365b",
    "#145276",
    "#257997",
    "#60b1bc",
    "#f0ca95",
    "#367787",
    "#0e4c64",
    "#0a2843",
    "#071b30",
    "#051526",
  ].entries())
    grad.addColorStop(i / 11, color);
  g.fillStyle = grad;
  g.fillRect(0, 0, 800, 1120);
  for (let i = 0; i < 85; i++)
    glow(random() * 800, random() * 550, 50 + random() * 260, "#64d9e514");
  for (let i = 0; i < 3800; i++) {
    const x = random() * 800,
      y = random() * 600,
      r = Math.pow(random(), 6) * 1.35 + 0.22;
    g.globalAlpha = random() * 0.82;
    disc(x, y, r, "#fef4cf");
    if (i % 76 === 0) {
      glow(x, y, 18, "#fcdf9088");
      disc(x, y, 1.6, "#ffffe9");
      poly(
        [
          [x - 6, y],
          [x - 0.9, y - 0.8],
          [x, y - 9],
          [x + 0.9, y - 0.8],
          [x + 6, y],
          [x + 0.9, y + 0.8],
          [x, y + 9],
          [x - 0.9, y + 0.8],
        ],
        "#fff5de",
      );
    }
  }
  g.globalAlpha = 1;
  for (const [x, y, w] of [
    [176, 158, 140],
    [535, 372, 203],
    [650, 344, 87],
    [306, 398, 80],
  ]) {
    const a = g.createLinearGradient(x, y, x + w, y - w * 0.57);
    a.addColorStop(0, "#fffad5");
    a.addColorStop(1, "#fff8d400");
    g.strokeStyle = a;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + w, y - w * 0.57);
    g.stroke();
    glow(x, y, 10, "#fff6c488");
    disc(x, y, 1.6, "#fffbea");
  }
  glow(406, 482, 226, "#ffd68d66");
  glow(406, 482, 125, "#ffdc8d55");
  disc(406, 482, 53, "#fff0c2");
  for (let i = 0; i < 250; i++) {
    const x = random() * 800,
      y = 432 + random() * 157;
    g.globalAlpha = random() * 0.22;
    poly(
      [
        [x - 110, y],
        [x, y - random() * 5],
        [x + 114, y],
      ],
      "#ffe1b7",
    );
  }
  g.globalAlpha = 1;
  function tree(x: number, y: number, h: number, color: string) {
    rect(x - h * 0.018, y - h, h * 0.036, h, color);
    for (let i = 0; i < 30; i++) {
      const a = i / 38,
        t = y - h + h * a,
        w = h * (0.035 + 0.22 * a) * (0.6 + random() * 0.5);
      poly(
        [
          [x, t - h * 0.05],
          [x - w, t + h * 0.14],
          [x, t + h * 0.09],
          [x + w * 0.86, t + h * 0.16],
        ],
        color,
      );
    }
  }
  const shore = 690;
  const ridge = (i: number, color: string) => {
    const points: number[][] = [[0, shore]];
    let jitter = 0;
    for (let x = 0; x <= 800; x += 2) {
      jitter = jitter * 0.96 + (random() - 0.5) * 7;
      const q = Math.abs(x - 400) / 400;
      const y =
        503 +
        i * 39 +
        Math.sin(x / 65 + i * 5) * 26 +
        Math.sin(x / 20 + i) * 8 +
        jitter +
        48 -
        q ** 1.5 * (70 + 30 * i);
      points.push([x, y]);
      if (i > 1 && random() < 0.5) tree(x, y + 7, random() * 12 + 7, color);
    }
    poly([...points, [800, shore]], color);
  };
  ["#6396a6", "#417b91", "#235574", "#153e59"].forEach((s, i) => ridge(i, s));
  rect(0, shore, 800, 1, "#a2c5b4");
  const water = g.createLinearGradient(0, 690, 0, 1120);
  water.addColorStop(0, "#66a9af");
  water.addColorStop(0.4, "#195675");
  water.addColorStop(1, "#071c35");
  g.fillStyle = water;
  g.fillRect(0, 691, 800, 430);
  for (let i = 0; i < 3100; i++) {
    const x = random() * 800,
      y = random() * 424 + 692,
      t = y - 692;
    const lit = Math.abs(x - 406) < (10 + t * 0.3) * (random() + 0.45);
    g.globalAlpha = random() * (lit ? 0.8 : 0.34);
    rect(
      x,
      y,
      random() * 42 + 3,
      random() * 1.65 + 0.2,
      lit ? "#ffdfa1" : random() > 0.4 ? "#98dfdd" : "#062443",
    );
  }
  g.globalAlpha = 1;
  for (const side of [0, 1]) {
    g.save();
    if (side) {
      g.translate(800, 0);
      g.scale(-1, 1);
    }
    for (const [range, base, col] of [
      [320, 734, "#0e354d"],
      [218, 820, "#092a40"],
      [100, 959, "#051a2b"],
    ] as const) {
      const end = range - (side ? 45 : 0);
      for (let x = 0; x < end; x += 3) {
        const y = base - 10 * Math.sin(x * 0.04);
        const h = (1 - x / end) * (140 + random() * 155) + 12;
        tree(x, y, h, col);
        rect(x, y, 3, base - y + 12, col);
        g.globalAlpha = 0.38;
        for (let j = 0; j < 8; j++)
          rect(x + random() * 9, base + 12 + random() * h * 0.6, 6, 2, col);
        g.globalAlpha = 1;
      }
    }
    g.restore();
  }
  for (let i = 0; i < 14; i++) {
    const x = 90 + i * 15;
    disc(x, 730 - random() * 21, 2.5, "#ffc570");
    glow(x, 721, 23, "#ffb8549c");
  }
  // A small sailboat and gilded shore lights.
  poly(
    [
      [425, 806],
      [503, 806],
      [487, 817],
      [441, 817],
    ],
    "#082235",
  );
  rect(462, 728, 2, 79, "#112c41");
  poly(
    [
      [460, 738],
      [460, 799],
      [427, 799],
    ],
    "#ffde9b",
  );
  poly(
    [
      [467, 749],
      [467, 799],
      [495, 799],
    ],
    "#ffebbc",
  );
  for (let i = 0; i < 55; i++)
    rect(
      440 + random() * 41,
      820 + random() * 50,
      random() * 18,
      1.6,
      "#ffdc9759",
    );
  const shade = g.createLinearGradient(0, 827, 0, 1120);
  shade.addColorStop(0, "#07162900");
  shade.addColorStop(1, "#04172b");
  g.fillStyle = shade;
  g.fillRect(0, 827, 800, 300);
  for (let i = 0; i < 52; i++)
    tree(
      random() * (i % 2 ? 145 : 185) + (i % 2 ? 665 : -20),
      1140,
      60 + random() * 260,
      "#04182b",
    );
  for (let i = 0; i < 95; i++) {
    const x = random() * 800,
      y = 865 + random() * 255;
    glow(x, y, 8, "#ffd78055");
    disc(x, y, random() * 1.5, "#ffe5a39e");
  }
  g.strokeStyle = "#f6da9b99";
  g.lineWidth = 1.2;
  g.strokeRect(29, 29, 742, 1062);
  for (const x of [29, 771])
    for (const y of [29, 1091])
      poly(
        [
          [x, y - 9],
          [x - 5, y],
          [x, y + 9],
          [x + 5, y],
        ],
        "#f4d494",
      );
  const img = g.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = (random() - 0.5) * 14;
    for (let k = 0; k < 3; k++) img.data[i + k] += v;
  }
  g.putImageData(img, 0, 0);
  try {
    return await encode(c);
  } finally {
    c.width = c.height = 0;
  }
}
