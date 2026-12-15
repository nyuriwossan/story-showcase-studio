// A deterministic raster target, made directly at the test resolution.
export function target() {
  const c = document.createElement("canvas");
  c.width = 1440;
  c.height = 1080;
  const g = c.getContext("2d");
  function path(d, fill, stroke, width = 1) {
    const p = new Path2D(d);
    if (fill) {
      g.fillStyle = fill;
      g.fill(p);
    }
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = width;
      g.stroke(p);
    }
    return p;
  }
  function grad(x, y, X, Y, ...colors) {
    const a = g.createLinearGradient(x, y, X, Y);
    colors.forEach((s, i) => a.addColorStop(i / (colors.length - 1), s));
    return a;
  }
  function disc(x, y, r, col) {
    g.fillStyle = col;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const gold = grad(
    300,
    440,
    510,
    1010,
    "#ffe4a4",
    "#955225",
    "#ffeb9a",
    "#f5ac59",
  );
  g.fillStyle = grad(
    0,
    105,
    0,
    875,
    "#c97970",
    "#f5b4a2",
    "#ffddc5",
    "#ffc5a6",
  );
  g.fillRect(0, 0, 1440, 1080);
  for (let i = 0; i < 2; i++) {
    const x = 480 + i * 440,
      a = g.createRadialGradient(x, 610, 10, x, 610, 230);
    a.addColorStop(0, "#e9596141");
    a.addColorStop(1, "#dd738300");
    disc(x, 610, 230, a);
  }
  path("M260 364 Q480 95 763 322 Q475 150 260 364", "#65303d");
  for (let i = 0; i < 55; i++)
    path(
      `M ${280 + i * 7} ${340 - 110 * Math.sin((i / 55) * 2.4)} q 28 -33 62 -28`,
      null,
      "#6b3145",
      1.4,
    );
  const eye = path(
    "M264 420 Q504 273 767 480 Q544 651 292 505Z",
    grad(490, 361, 491, 580, "#9e7393", "#fff7ea", "#fffbf3"),
    "#b16564",
    3,
  );
  g.save();
  g.clip(eye);
  disc(521, 438, 139, "#411434");
  disc(
    521,
    438,
    131,
    grad(521, 356, 521, 559, "#171534", "#004f69", "#40b4ba", "#fff2a9"),
  );
  for (let i = 0; i < 170; i++) {
    const a = (i / 170) * Math.PI * 2,
      r = 83 + 12 * Math.sin(i * 1.23);
    path(
      `M${521 + Math.cos(a) * r} ${438 + Math.sin(a) * r} L${521 + Math.cos(a + 0.044) * 128} ${438 + Math.sin(a + 0.044) * 128}`,
      null,
      i % 3 ? "#fbe59176" : "#1b295b99",
      0.6 + (i % 4) * 0.4,
    );
  }
  disc(521, 422, 80, "#171533");
  disc(482, 414, 30, "#fffced");
  disc(436, 444, 9, "#ffffff");
  disc(567, 520, 8, "#fff8cd");
  for (let i = 0; i < 26; i++)
    disc(
      446 + i * 6,
      523 + 21 * Math.sin((i / 26) * Math.PI),
      0.5 + (i % 3),
      "#fff9db",
    );
  g.restore();
  const dark = "#36162d";
  path("M185 365 Q255 411 300 384 Q545 257 775 486 Q543 297 282 433Z", dark);
  for (let i = 0; i < 47; i++) {
    const t = i / 47,
      x = 254 + 477 * t,
      y = 421 - 134 * t + 174 * t * t - 15;
    const dx = -70 + 118 * t,
      dy = -46 + 29 * t + 10 * Math.sin(i * 7);
    path(
      `M${x} ${y} q${dx * 0.8} -12 ${dx} ${dy} Q${x + dx * 0.63} ${y - 12} ${x + 11 - i * 0.18} ${y + 3}`,
      dark,
    );
  }
  for (let i = 0; i < 34; i++) {
    const t = i / 34,
      x = 292 + t * 370,
      y = 505 + 184 * t - 157 * t * t;
    path(
      `M${x} ${y} q-9 11 -20 ${26 - i * 0.53}`,
      null,
      "#6d253e",
      2 - i * 0.04,
    );
  }
  const hair = grad(
    0,
    110,
    460,
    180,
    "#0e1832",
    "#234064",
    "#436b91",
    "#182d51",
  );
  path("M0 0H1004Q882 237 165 24 Q80 674 308 992 L0 1080Z", hair);
  path("M715 0Q905 226 875 641 Q990 190 858 0Z", hair);
  for (let i = 0; i < 101; i++) {
    const x = 11 + i * 2;
    path(
      `M${x} 0 Q${x - 110} 628 ${x + 127} 983`,
      null,
      ["#88b9da", "#456d8d", "#091936", "#abc9dd"][i % 4],
      0.6 + (i % 4) * 0.15,
    );
  }
  for (let i = 0; i < 60; i++) {
    const x = 706 + i * 2;
    path(
      `M${x} 0 Q${x + 216} 179 ${x + 99 + Math.sin(i) * 40} ${637 + i * 2}`,
      null,
      i % 5 ? "#24335c" : "#719cba",
      0.7 + (i % 3) * 0.43,
    );
  }
  path(
    "M0 615 Q348 742 946 936 V1080H0Z",
    grad(200, 640, 70, 1070, "#241d37", "#234662", "#0e1c36"),
    gold,
    7,
  );
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 18; i++) {
      g.save();
      g.translate(22 + i * 54, 658 + i * 18.8 + j * 68);
      g.rotate(0.33);
      path(
        "M-25 0 Q-5 -5 0 -30 Q4 -6 25 0 Q4 8 0 30 Q-4 8 -25 0Z",
        null,
        gold,
        1.5,
      );
      for (let k = 0; k < 4; k++) {
        g.rotate(Math.PI * 0.5);
        path("M0 0 Q-6 -14 0 -18 Q6 -12 0 0", null, "#f7ddac", 0.82);
      }
      disc(0, 0, 3, "#ce984e");
      g.restore();
    }
  }
  for (let i = 0; i < 8; i++)
    path(
      `M0 ${630 + 9 * i} Q348 ${757 + 9 * i} 946 ${951 + 9 * i}`,
      null,
      i % 2 ? "#ffffff" : gold,
      i % 3 ? 1 : 2,
    );
  g.fillStyle = "#102733";
  g.fillRect(960, 0, 480, 1080);
  g.fillStyle = "#f7e7b0";
  g.font = "bold 28px sans-serif";
  g.fillText("RASTER   /   01", 1000, 82);
  for (let j = 0; j < 5; j++) {
    const size = j + 1,
      y = 123 + j * 103;
    g.fillStyle = "white";
    g.fillRect(1000, y, 400, 80);
    g.fillStyle = "#101b23";
    for (let x = 0; x < 400; x += size * 2) g.fillRect(1000 + x, y, size, 80);
  }
  for (let i = 0; i < 5; i++) {
    g.fillStyle = "#eef9ff";
    g.font = 12 + i * 5 + "px serif";
    g.fillText("月の夜　Aa 0123 細線", 1000, 690 + i * 49);
  }
  g.fillStyle = grad(1000, 0, 1400, 0, "#051032", "#4365aa", "#ffddb2");
  g.fillRect(1000, 940, 400, 91);
  return c.toDataURL();
}
export function transparent() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");
  g.translate(256, 256);
  for (let i = 0; i < 12; i++) {
    g.rotate(Math.PI / 6);
    const gr = g.createLinearGradient(0, 0, 0, 225);
    gr.addColorStop(0, "#092860dd");
    gr.addColorStop(0.6, "#00a599ae");
    gr.addColorStop(1, "#92e0ff28");
    g.fillStyle = gr;
    g.strokeStyle = "#07456f";
    g.lineWidth = 1.5;
    const p = new Path2D("M0 0 Q-85 112 0 223 Q85 112 0 0Z");
    g.fill(p);
    g.stroke(p);
    for (let i = 0; i < 10; i++) {
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-70 + i * 14, 110, 0, 214);
      g.strokeStyle = "#00366077";
      g.lineWidth = 0.7;
      g.stroke();
    }
    g.beginPath();
    g.arc(0, 239, 6, 0, Math.PI * 2);
    g.fillStyle = "#e4983e";
    g.fill();
  }
  g.beginPath();
  g.arc(0, 0, 38, 0, Math.PI * 2);
  g.fillStyle = "#d9ad61";
  g.fill();
  return c.toDataURL();
}
