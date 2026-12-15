import type { Pose } from "./lab/common";
import type { Scene } from "./model";
type C = CanvasRenderingContext2D;
export function surface(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  if (!c) throw Error("描画領域不足");
  return c;
}
function group(c: C, s: Scene, img: HTMLImageElement, k: number) {
  const n = Math.ceil(336 * k),
    g = surface(n, n);
  try {
    g.scale(n / 336, n / 336);
    g.save();
    if (s.mask !== "斜め") {
      g.beginPath();
      g.arc(168, 168, 167, 0, Math.PI * 2);
      g.clip();
    }
    if (s.mask !== "円形") {
      g.beginPath();
      g.moveTo(0, 102);
      g.lineTo(336, 0);
      g.lineTo(336, 246);
      g.lineTo(0, 336);
      g.clip();
    }
    const fallback = s.blur && (s.portable || !("filter" in g));
    if (s.blur && !fallback) g.filter = "blur(" + 3 * k + "px)";
    g.drawImage(img, s.offset, 0, 336, 336);
    g.restore();
    const grad = g.createLinearGradient(0, 0, 0, 336);
    grad.addColorStop(0, "transparent");
    grad.addColorStop(s.fade / 100, "black");
    grad.addColorStop(1 - s.fade / 100, "black");
    grad.addColorStop(1, "transparent");
    g.globalCompositeOperation = "destination-in";
    g.fillStyle = grad;
    g.fillRect(0, 0, 336, 336);
    c.save();
    c.translate(s.x, s.y);
    c.rotate((s.turn * Math.PI) / 180);
    c.scale(s.size, s.size);
    c.globalCompositeOperation = s.blend as GlobalCompositeOperation;
    c.globalAlpha = s.opacity / 100;
    if (fallback) {
      const small = surface(52, 52);
      small.drawImage(g.canvas, 0, 0, 52, 52);
      c.drawImage(small.canvas, -168, -168, 336, 336);
      small.canvas.width = 0;
    } else c.drawImage(g.canvas, -168, -168, 336, 336);
    c.restore();
  } finally {
    g.canvas.width = g.canvas.height = 0;
  }
}
function dust(c: C, s: Scene) {
  let state = s.seed;
  const rand = () =>
    (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  c.save();
  for (let i = 0; i < 190; i++) {
    const x = rand() * 360,
      t = rand(),
      y = 320 + (t - 0.5) * 6.4 * s.range,
      r = rand();
    c.globalAlpha = Math.min(t, 1 - t, 0.18) * 5 * r;
    c.fillStyle = s.blood ? "#ac1026" : "#ffe7ae";
    c.beginPath();
    c.ellipse(
      x,
      y,
      (s.blood ? 5 : 1.55) * r,
      (s.blood ? 2 : 1.55) * r,
      rand() * 6,
      0,
      Math.PI * 2,
    );
    c.fill();
    if (s.blood && i % 25 === 0) {
      c.beginPath();
      for (let j = 0; j < 30; j++) {
        const a = (j * Math.PI) / 15,
          b = 3 + rand() ** 4 * 18;
        c.lineTo(x + b * Math.cos(a), y + b * Math.sin(a));
      }
      c.fill();
    }
  }
  c.restore();
}
export function columns(body: string) {
  const list = Array.from(
    new Intl.Segmenter("ja").segment(body),
    (a) => a.segment,
  );
  const rows: string[][] = [[]];
  while (list.length) {
    let v = list.shift()!;
    if (/^\d$/.test(v) && /^\d$/.test(list[0] ?? "")) v += list.shift();
    let row = rows.at(-1)!;
    if (row.length >= 9 || (row.length === 8 && "『「（".includes(v))) {
      const carry = "、。」』）".includes(v) ? row.pop()! : "";
      row = carry ? [carry] : [];
      rows.push(row);
    }
    row.push(v);
  }
  return rows;
}
function type(c: C, s: Scene, k: number, name?: Pose) {
  const jp = '"Noto Serif CJK JP","Hiragino Mincho ProN",serif',
    latin = s.font ? "StudioLatin" : "Georgia,serif";
  c.save();
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#ffebbd";
  c.font = "13px " + latin;
  c.fillText("D E C E M B E R    /    1 2", 180, 49);
  c.fillRect(159, 72, 42, 0.7);
  c.shadowColor = "#051426";
  c.shadowBlur = 6 * k;
  c.save();
  if (name) {
    c.translate(name.x, name.y);
    c.rotate((name.turn * Math.PI) / 180);
    c.scale(name.size, name.size);
    c.translate(-180, -514);
  }
  c.font = "27px " + jp;
  c.fillStyle = "#fff9ed";
  c.fillText("花房  紫苑", 180, 525);
  c.font = "10px " + jp;
  c.fillText("はなふさ", 148, 497);
  c.fillText("しおん", 212, 497);
  c.restore();
  c.font = "italic 17px " + latin;
  c.fillStyle = "#ebc994";
  c.fillText("A winter promise", 180, 574);
  if (s.vertical)
    columns(s.body).forEach((row, j) =>
      row.forEach((v, i) => {
        c.save();
        c.translate(285 - j * 31, 165 + i * 24);
        if ("『』「」（）ー".includes(v)) c.rotate(Math.PI / 2);
        if ("。、".includes(v)) c.translate(10, -10);
        const strong = "約束".includes(v);
        c.fillStyle = strong ? "#ffdd91" : "#fff";
        c.shadowColor = strong ? "#ef8628" : "#031125";
        c.font =
          (strong ? "bold " : "") +
          (/^[\dA-Za-z]+$/.test(v) ? "18px " + latin : "20px " + jp);
        c.fillText(v, 0, 0, 22);
        c.restore();
      }),
    );
  else {
    c.font = "19px " + jp;
    c.fillText(s.body, 180, 320, 310);
  }
  c.restore();
}
export function draw(c: C, s: Scene, img: HTMLImageElement, name?: Pose) {
  const { width: w, height: h } = c.canvas,
    k = w / 360;
  c.save();
  c.clearRect(0, 0, w, h);
  if (!s.transparent) {
    const bg = c.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#092639");
    bg.addColorStop(0.55, "#244659");
    bg.addColorStop(1, "#0a1429");
    c.fillStyle = bg;
    c.fillRect(0, 0, w, h);
  }
  c.scale(k, k);
  c.translate(0, (h / k - 640) / 2);
  if (!s.front) dust(c, s);
  if (s.visible) group(c, s, img, k);
  if (s.front) dust(c, s);
  c.strokeStyle = "#e7c990a0";
  c.lineWidth = 0.7;
  c.strokeRect(13, 13, 334, 614);
  for (const y of [72, 602]) {
    c.save();
    c.translate(180, y);
    c.rotate(Math.PI / 4);
    c.fillStyle = "#ffe2aa";
    c.fillRect(-3, -3, 6, 6);
    c.restore();
  }
  type(c, s, k, name);
  c.restore();
}
