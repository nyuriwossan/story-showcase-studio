import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "evidence/phase6b/";
const spec = fs.readFileSync("docs/05_EFFECT_CATALOG.md", "utf8");
const table = [...spec.matchAll(/^\| (FX\d+) \| (.*?) \| (.*?) \|/gm)].map(
  ([, id, category, name]) => ({ id, category, name }),
);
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
    const result = await page.evaluate(async (save) => {
      const [D, A, M, R, L] = await Promise.all(
        ["fx/catalog", "fx/actions", "model", "fx/draw", "fx/layout"].map(
          (n) => import(location.pathname + "src/editor/" + n + ".ts"),
        ),
      );
      const defs = D.catalog.filter((d) => d.id !== "user");
      const canvas = document.createElement("canvas"),
        g = canvas.getContext("2d", { willReadFrequently: true });
      const images = {},
        data = [],
        sets = [],
        times = [];
      function render(list, bg, k = 0.4) {
        canvas.width = 800 * k;
        canvas.height = 500 * k;
        g.scale(k, k);
        if (bg) {
          g.fillStyle = bg;
          g.fillRect(0, 0, 800, 500);
        }
        if (list.some((v) => v.id === "FX072")) {
          g.fillStyle = "#8298b6";
          for (let i = 0; i < 800; i += 50) g.fillRect(i, 0, 20, 500);
        }
        g.translate(400, 250);
        for (const effect of list) {
          g.globalAlpha = D.material(effect.id).opacity;
          R.drawEffect(
            g,
            M.makeLayer("effect", "", { w: 800, h: 500, effect }),
            new Map(),
            bg ?? "#000000",
            !bg,
            "output",
          );
        }
        const a = g.getImageData(0, 0, canvas.width, canvas.height).data;
        let h = 1;
        for (const v of a) h = Math.imul(h ^ v, 16777619);
        return h;
      }
      function snap(id) {
        if (save) images[id] = canvas.toDataURL("image/jpeg", 0.94);
      }
      for (const {
        id,
        category,
        name,
        initial: f,
        version,
        rendererKind,
        source,
        tags,
      } of defs) {
        D.effectSchema.parse(f);
        const bg = [39, 45, 46, 47, 48, 61, 62, 66, 87, 96, 99].includes(
          +id.slice(2),
        )
          ? "#dfd3c7"
          : "#213454";
        const t = performance.now(),
          hash = render([f], bg),
          ms = performance.now() - t;
        const check = (v, msg) => {
          if (!v) throw Error(id + " " + msg);
        };
        check(hash === render([f], bg), "repeat");
        check(hash !== render([{ ...f, seed: f.seed + 121 }], bg), "seed");
        check(hash !== render([{ ...f, max: f.max + 11 }], bg), "size");
        for (const color of ["#fff", "#111", null])
          check(render([f], color) !== render([], color), "blank");
        const key = JSON.stringify(L.points(f, 800, 500));
        render([f], bg, 0.8);
        check(JSON.stringify(L.points(f, 800, 500)) === key, "scale");
        snap(id);
        if (version === 2) {
          render(
            [
              {
                ...f,
                version: 1,
                ...(id === "FX042" ? { fade: [5, 5, 5, 5] } : {}),
              },
            ],
            bg,
            0.8,
          );
          snap(id + "-old");
        }
        data.push({
          id,
          category,
          name,
          version,
          rendererKind,
          source,
          tags,
          hash,
          ms,
        });
      }
      for (const { name, ids } of D.presets) {
        const list = ids.map((id) =>
          D.effectSchema.parse(A.presetFX(name, id)),
        );
        const t = performance.now();
        render(list, "#25334b", 0.8);
        times.push(performance.now() - t);
        snap("set" + sets.length);
        sets.push({ name, ids });
      }
      const box = (mode, x, y, w, h) => ({
        mode,
        points: [
          [x, y],
          [x + w, y],
          [x + w, y + h],
          [x, y + h],
        ],
      });
      const f = {
        ...D.material("FX024").initial,
        count: 140,
        glow: 9,
        masks: [
          box("適用", 0, 0, 48, 100),
          box("適用", 52, 0, 48, 100),
          box("両方", 14, 20, 22, 60),
          box("描画", 60, 25, 26, 50),
        ],
      };
      const pts = L.points(f, 800, 500);
      if (
        !pts.length ||
        pts.some(
          ({ x, y }) =>
            (x > 384 && x < 416) || (x > 112 && x < 288 && y > 100 && y < 400),
        )
      )
        throw Error("mask centers");
      const mask = render([f], null, 0.8);
      if (mask === render([{ ...f, feather: 4 }], null, 0.8))
        throw Error("fade");
      for (const [x, y, w, h] of [
        [310, 0, 15, 400],
        [95, 85, 126, 230],
        [390, 110, 150, 180],
      ])
        if (g.getImageData(x, y, w, h).data.some((v) => v)) throw Error("halo");
      render([{ ...f, feather: 4 }], "#23354a", 0.8);
      snap("mask");
      return { data, images, sets, times, mask, centers: pts.length };
    }, engine === "chromium");
    const { images, ...log } = result;
    assert.equal(table.length, 100);
    assert.deepEqual(
      log.data.map(({ id, category, name }) => ({ id, category, name })),
      table,
    );
    assert.equal(new Set(log.data.map((v) => v.hash)).size, 100);
    assert.equal(new Set(log.data.map((v) => v.category)).size, 13);
    assert.equal(
      new Set(log.sets.map((v) => [...v.ids].sort().join())).size,
      20,
    );
    for (const s of log.sets) assert.ok(spec.includes("| " + s.name + " |"));
    fs.mkdirSync(dir + "fx-gallery", { recursive: true });
    for (const [key, v] of Object.entries(images))
      fs.writeFileSync(
        dir + "fx-gallery/" + key + ".jpg",
        Buffer.from(v.split(",")[1], "base64"),
      );
    fs.writeFileSync(
      dir + engine + "-gallery.json",
      JSON.stringify({ version: b.version(), ...log }, null, 2),
    );
    console.log(engine, log.data.length, log.sets.length, log.centers);
  } finally {
    await b.close();
  }
}
