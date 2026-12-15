const $ = (q) => document.querySelector(q),
  all = (q) => Array.from(document.querySelectorAll(q));
const images = [],
  views = all("figure canvas"),
  points = [
    [321, 372],
    [140, 340],
    [310, 868],
    [1200, 280],
    [1200, 742],
    [1200, 980],
    [720, 540],
  ];
const sets = [
  ["detail.png", "webkit-identity.png", "原本", "PNG出力"],
  ["webkit-native.png", "webkit-area.png", "標準補間", "面積平均"],
  ["alpha.png", "webkit-alpha.png", "透過原本", "透過出力"],
];
const scene = $("#scene"),
  spot = $("#spot"),
  message = $("#message"),
  stats = $("#stats");
let focusX = 0.5,
  focusY = 0.5,
  zoom = 2,
  drag,
  epoch = 0;
function clearPair() {
  images.length = 0;
  for (const el of all("figcaption,figure small")) el.textContent = "";
  for (const c of views) c.width = 0;
}
function draw() {
  for (const [i, c] of views.entries()) {
    const img = images[i]?.image;
    if (!img) continue;
    const dpr = window.devicePixelRatio || 1;
    c.width = Math.round(c.clientWidth * dpr);
    c.height = Math.round(c.clientHeight * dpr);
    const g = c.getContext("2d");
    g.imageSmoothingEnabled = false;
    const k = zoom * dpr;
    g.drawImage(
      img,
      Math.round(c.width / 2 - img.width * k * focusX),
      Math.round(c.height / 2 - img.height * k * focusY),
      Math.round(img.width * k),
      Math.round(img.height * k),
    );
  }
  all("nav button").forEach((b) =>
    b.setAttribute(
      "aria-pressed",
      String(parseInt(b.textContent) === 100 * zoom),
    ),
  );
}
function focusSpot() {
  const [x, y] = points[spot.selectedIndex];
  focusX = x / 1440;
  focusY = y / 1080;
  draw();
}
for (const c of views) {
  c.onpointerdown = (e) => {
    c.setPointerCapture(e.pointerId);
    drag = [focusX, focusY, e.clientX, e.clientY];
  };
  c.onpointermove = (e) => {
    if (!drag || !images[0]) return;
    const [x, y, a, b] = drag;
    focusX = Math.max(
      0,
      Math.min(1, x - (e.clientX - a) / zoom / images[0].image.width),
    );
    focusY = Math.max(
      0,
      Math.min(1, y - (e.clientY - b) / zoom / images[0].image.height),
    );
    draw();
  };
  c.onpointercancel =
    c.onlostpointercapture =
    c.onpointerup =
      () => (drag = null);
}
function compare() {
  const [a, b] = images;
  if (!a || !b) return;
  let text = a.hash === b.hash ? "SHA-256 一致" : "SHA-256 相違";
  const w = a.image.width,
    h = a.image.height;
  if (b.image.width !== w || b.image.height !== h) {
    stats.textContent = text + "　寸法が異なるため画素比較は行いません。";
    return;
  }
  const c = document.createElement("canvas");
  c.width = w;
  c.height = Math.min(h, 128);
  const g = c.getContext("2d", { willReadFrequently: true });
  let n = 0,
    sum = 0,
    max = 0,
    alpha = 0,
    pre = 0;
  for (let y = 0; y < h; y += 128) {
    const [f, s] = [a, b].map((o) => {
      g.clearRect(0, 0, w, c.height);
      g.drawImage(o.image, 0, -y);
      return g.getImageData(0, 0, w, Math.min(h - y, c.height)).data;
    });
    for (let i = 0; i < f.length; i++) {
      const diff = Math.abs(f[i] - s[i]);
      n += Number(diff !== 0);
      sum += diff;
      max = Math.max(max, diff);
      const ai = i | 3;
      if (i % 4 === 3) alpha = Math.max(alpha, diff);
      else pre = Math.max(pre, Math.abs(f[i] * f[ai] - s[i] * s[ai]) / 255);
    }
  }
  c.width = c.height = 0;
  stats.textContent =
    text +
    "　" +
    (n ? "RGBA相違 " + n.toLocaleString() + " 成分" : "RGBA全画素一致") +
    "\n最大差 " +
    max +
    "　平均絶対差 " +
    (sum / (4 * w * h)).toFixed(4) +
    "　α最大差 " +
    alpha +
    "　乗算済みRGB最大差 " +
    pre.toFixed(3);
}
async function input(file, name, i, token) {
  if (file.size > 40000000) throw Error("40MB以内の画像を選んでください");
  const url = URL.createObjectURL(file),
    image = new Image();
  try {
    image.src = url;
    await image.decode();
  } finally {
    URL.revokeObjectURL(url);
  }
  if (image.width * image.height > 25000000)
    throw Error("2500万画素以内で比較してください");
  const hash = Array.from(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", await file.arrayBuffer()),
    ),
  )
    .map((x) => x.toString(16).padStart(2, "0"))
    .join("");
  if (token !== epoch) return;
  images[i] = { image, hash };
  all("figcaption")[i].textContent =
    name + "　" + image.width + " × " + image.height;
  all("figure small")[i].textContent =
    file.size.toLocaleString() + " B · " + file.type + " · " + hash;
}
async function load() {
  const token = ++epoch;
  clearPair();
  stats.textContent = "";
  message.textContent = "読み込み中…";
  const s = sets[scene.selectedIndex],
    files = all("input").map((el) => el.files[0]);
  try {
    await Promise.all(
      [0, 1].map(async (i) =>
        input(
          files[i] || (await (await fetch(s[i])).blob()),
          files[i]?.name || s[i + 2],
          i,
          token,
        ),
      ),
    );
    if (token !== epoch) return;
    message.textContent = "";
    spot.selectedIndex =
      files.some(Boolean) || scene.selectedIndex === 2 ? 6 : 0;
    focusSpot();
    compare();
  } catch (e) {
    if (token === epoch) {
      message.textContent = "画像を読み込めません。" + e.message;
      stats.textContent = "";
      epoch++;
      clearPair();
    }
  }
}
all("nav button").forEach(
  (b) =>
    (b.onclick = () => {
      zoom = parseInt(b.textContent) / 100;
      draw();
    }),
);
spot.onchange = focusSpot;
scene.onchange = () => {
  all("input").forEach((el) => (el.value = ""));
  load();
};
all("input").forEach((el) => (el.onchange = load));
window.onresize = draw;
load();
