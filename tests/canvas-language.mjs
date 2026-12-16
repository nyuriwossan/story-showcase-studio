import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const out = "evidence/phase3-fix/";
for (const engine of ["firefox", "webkit", "chromium"]) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage({ locale: "ja-JP", deviceScaleFactor: 2 });
    await page.goto("http://127.0.0.1:4353/story-showcase-studio/");
    const record = await page.evaluate(async () => {
      const load = (n) => import(location.pathname + "src/editor/" + n + ".ts");
      const [M, S, R, L, T] = await Promise.all(
        [
          "model",
          "type/settings",
          "render",
          "type/layout",
          "type/transform",
        ].map(load),
      );
      const l = M.makeLayer("text", "test", {
        x: 450,
        y: 320,
        w: 224.36,
        h: 642.07,
        textScale: 1.1563,
        fontSize: 70,
        text: "12月の約束\n『湖』ーA。",
        fill: "#ff00ff",
        rich: {
          ...S.defaults(),
          vertical: true,
          latin: "serif",
          runs: [{ start: 4, end: 6, weight: 700 }],
          rubies: [
            {
              start: 4,
              end: 6,
              reading: "やくそく",
              font: "serif",
              color: "#ff00ff",
              gap: 2,
              size: 0.5,
            },
          ],
        },
      });
      const p = M.blank(),
        pg = p.pages[0];
      pg.layers = [l];
      pg.order = [l.id];
      const reports = [];
      for (const fx of [false, true]) {
        if (fx)
          l.rich.fx = [
            S.effect("縁取り", "#192030"),
            S.effect("影", "#223344"),
          ];
        const canvas = document.createElement("canvas");
        document.body.appendChild(canvas);
        const draw = (c) => {
          R.paint(c, p, pg, new Map(), 800, 1120, true);
          return c.getContext("2d").getImageData(0, 0, 800, 1120).data;
        };
        const proof = draw(canvas);
        const detached = document.createElement("canvas");
        detached.lang = "en";
        const output = draw(detached);
        const file = await R.exportPNG(
          p,
          pg,
          new Map(),
          800,
          1120,
          true,
          "伸縮",
          () => true,
        );
        const img = new Image();
        img.src = URL.createObjectURL(file);
        await img.decode();
        const g = detached.getContext("2d");
        g.clearRect(0, 0, 800, 1120);
        g.drawImage(img, 0, 0);
        const pixels = g.getImageData(0, 0, 800, 1120).data;
        let changes = 0,
          alpha = 0,
          pre = 0,
          sum = 0;
        for (let i = 3; i < proof.length; i += 4) {
          sum += proof[i];
          alpha = Math.max(alpha, Math.abs(proof[i] - pixels[i]));
          for (let j = 0; j < 4; j++) {
            changes += +(proof[i - j] !== output[i - j]);
            if (j)
              pre = Math.max(
                pre,
                Math.abs(proof[i - j] * proof[i] - pixels[i - j] * pixels[i]) /
                  255,
              );
          }
        }
        const coords = (a) =>
          L.compose(a).pieces.map(({ x, y, text, role, start, end }) => ({
            x,
            y,
            text,
            role,
            start,
            end,
          }));
        const from = coords(l),
          to = coords({ ...l, ...T.scaled(l, 1.4) });
        reports.push({
          fx,
          changes,
          alpha,
          pre,
          sum,
          lang: detached.lang,
          from,
          to,
        });
        URL.revokeObjectURL(img.src);
        canvas.remove();
      }
      return reports;
    });
    for (const r of record) {
      assert.ok(
        r.sum > 0 &&
          r.changes === 0 &&
          r.alpha === 0 &&
          r.pre <= 2 &&
          r.lang === "ja",
        JSON.stringify({ ...r, from: null, to: null }),
      );
      assert.ok(r.from.filter((q) => q.role === "ruby").length === 4);
      assert.equal(r.from.length, r.to.length);
      for (const [i, q] of r.from.entries()) {
        const t = r.to[i];
        assert.ok(
          q.text === t.text &&
            q.role === t.role &&
            q.start === t.start &&
            q.end === t.end &&
            Math.abs(q.x - t.x) < 1e-5 &&
            Math.abs(q.y - t.y) < 1e-5,
        );
      }
    }
    await fs.writeFile(
      out + engine + "-language.json",
      JSON.stringify(record, null, 2),
    );
    console.log(
      engine,
      record.map(({ changes, alpha, pre }) => ({ changes, alpha, pre })),
    );
  } finally {
    await b.close();
  }
}
