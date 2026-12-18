import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "evidence/phase6b/";
fs.mkdirSync(dir + "gallery", { recursive: true });
for (const engine of (process.env.ENGINE ?? "chromium,webkit,firefox").split(
  ",",
)) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await page.getByLabel("文字内容", { exact: true }).waitFor();
    const { log, images } = await page.evaluate(async (save) => {
      const [M, D, A, G, F, R] = await Promise.all(
        [
          "model",
          "decor/catalog",
          "decor/actions",
          "decor/draw",
          "type/layout",
          "render",
        ].map((n) => import(location.pathname + "src/editor/" + n + ".ts")),
      );
      const c = document.createElement("canvas"),
        g = c.getContext("2d", { willReadFrequently: true }),
        images = {},
        log = [];
      function test(id, draw, w, h, bg) {
        c.width = w;
        c.height = h;
        g.fillStyle = bg;
        g.fillRect(0, 0, w, h);
        const start = performance.now();
        draw();
        const a = g.getImageData(0, 0, w, h).data;
        const rgb = parseInt(bg.slice(1), 16);
        let count = 0,
          hash = 1;
        for (let i = 0; i < a.length; i += 4) {
          const val = a[i] * 65536 + a[i + 1] * 256 + a[i + 2];
          if (val !== rgb) count++;
          hash = Math.imul(hash ^ val, 16777619);
        }
        if (!count) throw Error(id + " empty");
        return { count, hash, ms: performance.now() - start };
      }
      const sample = (key) => {
        if (save) images[key] = c.toDataURL("image/jpeg", 0.93);
      };
      const dark = "#1c3045",
        light = "#f5e8d6";
      for (const d of D.catalog.filter((d) => d.id.startsWith("DC"))) {
        const l = F.frame(A.create(d.id));
        const paint = (v, bg, w = 420, h = 286) =>
          test(
            d.id,
            () => {
              const k = Math.min((w - 30) / v.w, (h - 40) / v.h);
              g.translate(w / 2, h / 2);
              g.scale(k, k);
              G.drawDecor(g, v, {}, new Map());
            },
            w,
            h,
            bg,
          );
        const base = paint(l, dark);
        sample(d.id);
        const pale = paint(l, light);
        const wide = paint({ ...l, w: 900, h: 110 }, light, 450, 90);
        const tall = paint({ ...l, w: 110, h: 900 }, dark, 90, 450);
        const small = paint(l, dark, 210, 143);
        const changed = paint(
          {
            ...l,
            decor: {
              ...l.decor,
              color: "#00ff69",
              ink: "#ee00ee",
              accent: "#ff66ee",
              second: "#cceeee",
            },
          },
          dark,
        );
        if (base.hash === changed.hash) throw Error(d.id + " color");
        log.push({ id: d.id, base, pale, wide, tall, small });
      }
      for (const [i, d] of D.presets.entries()) {
        const s = M.initialState(M.blank()),
          pg = M.current(s);
        pg.linked = false;
        pg.height = 1120;
        pg.width = 800;
        A.placeSet(s, i);
        M.verifyProject(s.project);
        const draw = () =>
          R.paint(c, s.project, pg, new Map(), 400, 560, false);
        pg.background = dark;
        const base = test(d.name, draw, 400, 560, dark);
        sample("set" + i);
        pg.background = light;
        const pale = test(d.name, draw, 400, 560, light);
        log.push({ id: d.name, base, pale });
      }
      return { images, log };
    }, engine === "chromium");
    assert.equal(log.length, 210);
    const hashes = new Map();
    for (const x of log) {
      assert.ok(
        !hashes.has(x.base.hash),
        x.id + " same as " + hashes.get(x.base.hash),
      );
      hashes.set(x.base.hash, x.id);
    }
    for (const [key, v] of Object.entries(images))
      fs.writeFileSync(
        dir + "gallery/" + key + ".jpg",
        Buffer.from(v.split(",")[1], "base64"),
      );
    fs.writeFileSync(
      dir + engine + "-art.json",
      JSON.stringify({ version: b.version(), log }, null, 2),
    );
    console.log(engine, log.length);
  } finally {
    await b.close();
  }
}
