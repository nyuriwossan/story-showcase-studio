import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const failures = [];
const readOften = process.argv.includes("--read-often");
for (const engine of (process.env.ENGINE || "chromium,webkit,firefox").split(
  ",",
)) {
  const browser = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await browser.newPage();
    await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await page.getByLabel("文字内容", { exact: true }).waitFor();
    const rows = [];
    for (const source of ["detail.png", "alpha.png"])
      for (const scale of [1, 0.425, 1.5, 2])
        for (const brightness of [0, 17]) {
          const result = await page.evaluate(
            async ({ source, scale, brightness, readOften }) => {
              const [M, S, R, P] = await Promise.all(
                ["model", "storage", "render", "photo/settings"].map(
                  (n) => import(location.pathname + "src/editor/" + n + ".ts"),
                ),
              );
              const m = await S.prepare(
                await (await fetch("tests/media/" + source)).blob(),
                source,
              );
              const { width: W, height: H, id } = m.asset,
                w = Math.round(W * scale),
                h = Math.round(H * scale),
                alpha = source === "alpha.png";
              const lib = new Map([[id, m]]),
                p = M.blank(),
                q = M.blankPage("比較", W, H);
              const layer = M.makeLayer(
                "image",
                "確認",
                { w: W, h: H, x: W / 2, y: H / 2 },
                id,
              );
              layer.photo = P.defaults();
              layer.photo.fx.brightness = brightness;
              q.layers = [layer];
              q.order = [layer.id];
              p.assets = [m.asset];
              p.pages = [q];
              p.publication.pages = [q.id];
              let raw, file;
              const fn = HTMLCanvasElement.prototype.toBlob;
              try {
                HTMLCanvasElement.prototype.toBlob = function (...args) {
                  raw = this.getContext("2d").getImageData(0, 0, w, h).data;
                  return fn.apply(this, args);
                };
                file = await R.exportPNG(p, q, lib, w, h, alpha, "伸縮");
              } finally {
                HTMLCanvasElement.prototype.toBlob = fn;
              }
              if (!raw) throw Error("No PNG buffer");
              const img = new Image();
              img.src = URL.createObjectURL(file);
              await img.decode();
              const c = document.createElement("canvas");
              c.width = w;
              c.height = h;
              const g = readOften
                ? c.getContext("2d", { willReadFrequently: true })
                : c.getContext("2d");
              g.drawImage(img, 0, 0);
              URL.revokeObjectURL(img.src);
              const bytes = () => g.getImageData(0, 0, w, h).data,
                png = bytes();
              const compare = (a = bytes()) => {
                let maxAlpha = 0,
                  pre = 0,
                  sum = 0;
                for (let i = 0; i < a.length; i += 4) {
                  maxAlpha = Math.max(
                    maxAlpha,
                    Math.abs(a[i + 3] - png[i + 3]),
                  );
                  for (let k = i; k < i + 3; k++) {
                    const d = Math.abs(a[k] * a[i + 3] - png[k] * png[i + 3]);
                    pre = Math.max(pre, d);
                    sum += d;
                  }
                }
                return {
                  maxAlpha,
                  pre: pre / 255,
                  meanPre: sum / (255 * w * h * 3),
                };
              };
              const render = (pass) => {
                R.paint(c, p, q, lib, w, h, alpha, "伸縮", pass);
                return compare();
              };
              let original;
              if (scale === 1 && !brightness) {
                g.clearRect(0, 0, w, h);
                g.drawImage(m.image, 0, 0);
                original = compare();
              }
              const row = {
                source,
                scale,
                brightness,
                w,
                h,
                original,
                encoded: compare(raw),
                draft: render("draft"),
                proof: render("proof"),
                output: render("output"),
              };
              c.width = c.height = 0;
              return row;
            },
            { source, scale, brightness, readOften },
          );
          rows.push(result);
          console.log(
            engine,
            source,
            scale,
            brightness,
            result.draft.pre,
            result.proof.pre,
            result.output.pre,
            result.encoded.maxAlpha,
            result.encoded.pre,
          );
        }
    fs.writeFileSync(
      "evidence/phase9/" +
        engine +
        (readOften ? "-frequent.json" : "-standard.json"),
      JSON.stringify(rows, null, 2),
    );
    for (const r of rows) {
      for (const k of ["encoded", "proof", "output"])
        if (r[k].maxAlpha !== 0 || r[k].pre > 2)
          failures.push([engine, r.source, r.scale, r.brightness, k, r[k]]);
    }
  } finally {
    await browser.close();
  }
}

assert.deepEqual(failures, []);
