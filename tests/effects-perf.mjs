import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
for (const engine of ["chromium", "webkit", "firefox"]) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await page.getByLabel("文字内容", { exact: true }).waitFor();
    const rows = await page.evaluate(async () => {
      const [D, A, M, R] = await Promise.all(
        ["fx/catalog", "fx/actions", "model", "fx/draw"].map(
          (n) => import(location.pathname + "src/editor/" + n + ".ts"),
        ),
      );
      const c = document.createElement("canvas");
      c.width = 390;
      c.height = 546;
      const g = c.getContext("2d");
      g.translate(195, 273);
      g.scale(390 / 800, 390 / 800);
      const lib = new Map(),
        rows = [];
      for (const name of ["深海の夢", "桜月夜", "電脳世界", "濃霧"]) {
        const ids = D.presets.find((v) => v.name === name)?.ids ?? ["FX043"];
        const ls = ids.map((id) =>
          M.makeLayer("effect", "", {
            w: 800,
            h: 1120,
            effect: A.presetFX(name, id),
          }),
        );
        for (let i = 0; i < 6; i++) {
          await new Promise((resolve) => requestAnimationFrame(resolve));
          ls.at(-1).effect.seed += 7;
          const run = () => {
            const t = performance.now();
            g.fillStyle = "#224477";
            g.fillRect(-400, -560, 800, 1120);
            for (const l of ls)
              R.drawEffect(g, l, lib, "#224477", false, "draft");
            g.getImageData(0, 0, c.width, c.height);
            return performance.now() - t;
          };
          rows.push({ name, i, edit: run(), repeat: run() });
        }
      }
      return rows;
    });
    assert.equal(rows.length, 24);
    fs.writeFileSync(
      "evidence/phase6b/" + engine + "-perf.json",
      JSON.stringify({ version: b.version(), rows }, null, 2),
    );
    console.log(engine, rows.length);
  } finally {
    await b.close();
  }
}
