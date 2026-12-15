import { webkit, chromium } from "playwright";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const dir = process.env.EVIDENCE ?? "evidence/review/";
function rss() {
  const r = execFileSync("ps", ["-eo", "pid=,ppid=,rss="], { encoding: "utf8" })
    .trim()
    .split("\n")
    .map((x) => x.trim().split(/\s+/).map(Number));
  function total(id) {
    return r
      .filter((x) => x[1] === id)
      .reduce((s, [n, , v]) => s + v + total(n), 0);
  }
  return Math.round(total(process.pid) / 1024);
}
for (const [engine, driver] of Object.entries({ webkit, chromium })) {
  const b = await driver.launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage();
    let peak, start, timer;
    await page.exposeFunction("begin", () => {
      peak = start = rss();
      timer = setInterval(() => (peak = Math.max(peak, rss())), 60);
      timer.unref();
    });
    await page.exposeFunction("end", () => {
      clearInterval(timer);
      peak = Math.max(peak, rss());
      return { start, peak, increase: peak - start };
    });
    await page.exposeFunction("save", (name, url) => {
      if (!/^[a-z0-9-]+$/.test(name)) throw Error();
      fs.writeFileSync(
        dir + engine + "-" + name + ".png",
        Buffer.from(url.split(",")[1], "base64"),
      );
    });
    const out = { version: b.version() };
    for (const port of [4355, 4353]) {
      const base = "http://127.0.0.1:" + port + "/story-showcase-studio/";
      await page.goto(base + "OFL.txt");
      const target =
        "data:image/png;base64," +
        fs.readFileSync("tests/media/detail.png").toString("base64");
      const report = await page.evaluate(
        async ({ base, target, old }) => {
          const load = (x) => import(base + "src/editor/" + x + ".ts");
          const [m, st, settings, r, sm] = await Promise.all(
            [
              "model",
              "storage",
              "photo/settings",
              "render",
              "photo/sampling",
            ].map(load),
          );
          const src = await st.prepare(
              await (await fetch(target)).blob(),
              "detail.png",
            ),
            lib = new Map([[src.asset.id, src]]);
          const p = m.blank(),
            pg = p.pages[0],
            l = m.makeLayer(
              "image",
              "probe",
              { w: 1440, h: 1080, x: 720, y: 540 },
              src.asset.id,
            );
          l.photo = settings.defaults();
          p.assets.push(src.asset);
          pg.layers = [l];
          pg.order = [l.id];
          const log = { hash: src.asset.hash, probes: [] };
          const pixels = (g) =>
            g.getImageData(0, 0, g.canvas.width, g.canvas.height).data;
          const diff = (a, b, offset = 0) => {
            let sum = 0,
              max = 0,
              n = 0,
              edge = 0,
              ref = 0;
            for (let i = 0; i < a.length; i += 4)
              if (a[i + 3] === 255 && b[i + 3] === 255) {
                const d = Math.abs(Math.min(255, a[i] + offset) - b[i]);
                sum += d;
                n++;
                max = Math.max(max, d);
                if (i > 0 && a[i - 1] === 255 && b[i - 1] === 255) {
                  edge += Math.abs(b[i] - b[i - 4]);
                  ref += Math.abs(
                    Math.min(255, a[i] + offset) -
                      Math.min(255, a[i - 4] + offset),
                  );
                }
              }
            return { mae: sum / n, max, contrast: edge / ref };
          };
          const ctx = CanvasRenderingContext2D.prototype,
            draw = ctx.drawImage;
          let calls = [];
          ctx.drawImage = function (img, ...args) {
            if (calls.length < 8)
              calls.push([
                img.width,
                img.height,
                this.canvas.width,
                this.canvas.height,
                ...args,
                ...Array.from(this.getTransform().toFloat64Array()).filter(
                  (_, i) => [0, 1, 4, 5, 12, 13].includes(i),
                ),
              ]);
            return draw.call(this, img, ...args);
          };
          const make = (v = 0) => {
            l.photo.fx.brightness = v;
            const g = sm.surface(pg.width, pg.height);
            r.paint(
              g.canvas,
              p,
              pg,
              lib,
              pg.width,
              pg.height,
              true,
              "伸縮",
              "output",
            );
            const bytes = pixels(g);
            sm.release(g);
            return bytes;
          };
          for (const [label, w, h, x, y, angle] of [
            ["identity", 1440, 1080, 720, 540, 0],
            ["fraction", 1440, 1080, 720.35, 540.48, 0],
            ["insert76", 608, 456, 400, 560, 0],
            ["resize", 875.6, 656.7, 720.19, 540.28, 0],
            ["rotate", 875.6, 656.7, 720.19, 540.28, 20],
            ["large", 2880, 2160, 1440, 1080, 0],
          ]) {
            Object.assign(pg, {
              width: x === 400 ? 800 : Math.max(1440, w),
              height: x === 400 ? 1120 : Math.max(1080, h),
            });
            Object.assign(l, { x, y, w, h, angle });
            calls = [];
            const a = make(),
              direct = calls;
            calls = [];
            await window.begin();
            const t = performance.now(),
              u = make(2),
              ms = performance.now() - t,
              mem = await window.end(),
              adjust = calls;
            calls = [];
            const restore = diff(a, make()),
              repeat = diff(u, make(2));
            log.probes.push({
              label,
              direct,
              adjust,
              ms,
              mem,
              delta: diff(a, u, 5),
              restore,
              repeat,
            });
            if (restore.max || repeat.max) throw Error("repeat");
          }
          ctx.drawImage = draw;
          if (old) return log;
          const { resample } = await load("photo/kernels");
          // Point operations must not introduce another spatial transform, even when the
          // initial layer has fractional coordinates and a rotated local reference frame.
          log.colors = {};
          Object.assign(pg, { width: 720, height: 540 });
          Object.assign(l, {
            w: 542.5,
            h: 406.875,
            x: 350.4,
            y: 264.8,
            angle: 14,
          });
          l.photo = settings.defaults();
          const baseline = make();
          for (const key of [
            "brightness",
            "contrast",
            "saturation",
            "hue",
            "temperature",
            "tint",
          ]) {
            l.photo = settings.defaults();
            l.photo.fx[key] = 15;
            const expected = sm.surface(720, 540),
              im = expected.createImageData(720, 540);
            im.data.set(baseline);
            expected.putImageData(im, 0, 0);
            const { filterPixels } = await load("photo/filters");
            filterPixels(expected, l.photo, "#ffffff", 1);
            const actual = make(key === "brightness" ? 15 : 0);
            const ref = pixels(expected),
              d = diff(ref, actual);
            let ad = 0;
            for (let j = 3; j < actual.length; j += 4)
              ad = Math.max(ad, Math.abs(actual[j] - baseline[j]));
            log.colors[key] = { ...d, alpha: ad };
            sm.release(expected);
            if (d.mae > 0.1 || ad > 1)
              throw Error(key + JSON.stringify(log.colors[key]));
          }
          const alpha = await st.prepare(
            await (await fetch(base + "tests/media/alpha.png")).blob(),
            "alpha.png",
          );
          const plate = sm.surface(400, 400);
          plate.fillStyle = "#404040";
          plate.fillRect(0, 0, 400, 400);
          plate.fillStyle = "#c0c0c0";
          plate.fillRect(200, 0, 200, 400);
          for (let i = 0; i < 400; i++) {
            plate.fillStyle = i % 2 ? "white" : "black";
            plate.fillRect(i, 0, 1, 100);
          }
          const chart = {
            image: plate.canvas,
            asset: { width: 400, height: 400 },
          };
          log.bench = [];
          for (const [id, k, angle] of [
            ["shrink", 0.425, 0],
            ["up", 1.5, 0],
            ["rotate", 0.425, 20],
          ]) {
            const angleR = (angle * Math.PI) / 180,
              cs = Math.cos(angleR),
              sn = Math.sin(angleR);
            const sheet = sm.surface(1160, 1260);
            const g = sheet;
            g.fillStyle = "#f3f6f7";
            g.fillRect(0, 0, 1160, 1260);
            g.fillStyle = "#183a41";
            g.font = "bold 24px sans-serif";
            g.fillText(
              (navigator.userAgent.includes("Chrome") ? "Chromium" : "WebKit") +
                "   /   " +
                k * 100 +
                "%   ・   " +
                angle +
                "°      同じ位置を 4 倍で表示",
              20,
              36,
            );
            g.imageSmoothingEnabled = false;
            const pts = [
              [320, 372],
              [143, 337],
              [354, 860],
              [637, 925],
              [1160, 152],
              [1180, 975],
              [192, 180],
            ];
            for (const [i, mode] of [
              "native",
              "area",
              "cubic",
              "lanczos",
            ].entries()) {
              function render(media) {
                const sw = media.asset.width,
                  sh = media.asset.height,
                  w = Math.round(sw * k),
                  h = Math.round(sh * k);
                const t = sm.surface(w, h),
                  img =
                    mode === "native"
                      ? null
                      : mode === "area"
                        ? k < 1
                          ? sm.areaSample(media, w, h)
                          : null
                        : resample(media, w, h, mode);
                if (mode === "area" && "imageSmoothingQuality" in t)
                  t.imageSmoothingQuality = "high";
                t.translate(w / 2, h / 2);
                t.rotate(angleR);
                t.drawImage(img?.canvas ?? media.image, -w / 2, -h / 2, w, h);
                if (img) sm.release(img);
                return t;
              }
              await window.begin();
              const t = performance.now(),
                a = render(src),
                raw = pixels(a),
                ms = performance.now() - t,
                mem = await window.end();
              const b = render(alpha),
                c = render(chart),
                d = pixels(c),
                s = c.canvas.width;
              let edge = 0,
                ring = 0,
                n = 0,
                power = 0;
              const crossings = [];
              for (let y = 0; y < s; y++) {
                let pos;
                for (let x = 0; x < s; x++) {
                  const dx = x + 0.5 - s / 2,
                    dy = y + 0.5 - s / 2,
                    u = (dx * cs + dy * sn) / k + 200,
                    v = (-dx * sn + dy * cs) / k + 200;
                  const j = (y * s + x) * 4,
                    val = d[j];
                  if (
                    u > 70 &&
                    u < 330 &&
                    v > 32 &&
                    v < 80 &&
                    d[j + 3] === 255
                  ) {
                    power += (val - 127.5) ** 2;
                    n++;
                  }
                  if (v > 145 && v < 310 && Math.abs(u - 200) < 30) {
                    ring = Math.max(ring, val - 192, 64 - val);
                    if (val >= 128 && d[j - 4] < 128) {
                      edge += val - d[j - 4];
                      pos = x + (128 - val) / (val - d[j - 4]);
                    }
                  }
                }
                if (pos !== undefined) crossings.push(pos + (y * sn) / cs);
              }
              const sd = (a) => {
                const mu = a.reduce((s, z) => s + z) / a.length;
                return Math.sqrt(
                  a.reduce((s, z) => s + (z - mu) ** 2, 0) / a.length,
                );
              };
              const aa = pixels(b);
              log.bench.push({
                id,
                mode,
                ms,
                mem,
                step: edge / crossings.length,
                jag: sd(crossings),
                ring,
                stripes: Math.sqrt(power / n),
                partialAlpha: aa.filter((v, j) => j % 4 === 3 && v && v < 255)
                  .length,
              });
              const x = i * 286 + 10;
              g.fillStyle = "#183a41";
              g.font = "bold 19px sans-serif";
              g.fillText(
                ["標準", "面積平均＋拡大はhigh", "Bicubic", "Lanczos3"][i],
                x,
                79,
              );
              for (const [j, [cx, cy]] of pts.entries()) {
                const im = j === 6 ? b.canvas : a.canvas,
                  dx = cx * k - im.width / 2,
                  dy = cy * k - im.height / 2;
                g.drawImage(
                  im,
                  Math.round(im.width / 2 + dx * cs - dy * sn) - 34,
                  Math.round(im.height / 2 + dy * cs + dx * sn) - 20,
                  68,
                  40,
                  x,
                  93 + j * 166,
                  272,
                  160,
                );
              }
              [a, b, c].forEach(sm.release);
            }
            await window.save(id, sheet.canvas.toDataURL());
            sm.release(sheet);
          }
          return log;
        },
        { base, target, old: port === 4355 && !process.env.PHASE2_BASE },
      );
      out[port === 4355 ? "before" : "after"] = report;
      console.log(
        engine,
        port,
        report.probes.map((x) => [x.label, x.delta]),
      );
      fs.writeFileSync(dir + engine + ".json", JSON.stringify(out, null, 2));
    }
  } finally {
    await b.close();
  }
}
