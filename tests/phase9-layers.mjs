import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
for (const engine of ["chromium", "webkit", "firefox"]) {
  const browser = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await browser.newPage();
    await page.goto("http://localhost:4353/story-showcase-studio/");
    await page
      .getByLabel("文字内容", { exact: true })
      .waitFor({ timeout: 90000 });
    const result = await page.evaluate(async () => {
      const mod = (name) => import(location.pathname + "src/editor/" + name);
      const [M, R, A, T, S] = await Promise.all(
        [
          "model.ts",
          "render.ts",
          "Appearance.tsx",
          "type/settings.ts",
          "storage.ts",
        ].map(mod),
      );
      const p = M.blank(),
        q = p.pages[0],
        c = document.createElement("canvas");
      q.width = q.height = 100;
      const b = M.makeLayer("background", "下地", {
        x: 50,
        y: 50,
        w: 100,
        h: 100,
        fill: "#ff0000",
      });
      const f = M.makeLayer("filter", "白黒", {
        x: 50,
        y: 50,
        w: 50,
        h: 50,
        angle: 45,
      });
      q.layers = [b, f];
      q.order = [b.id, f.id];
      M.verifyProject(p);
      R.paint(c, p, q, new Map(), 100, 100);
      const get = (x, y) => [
        ...c.getContext("2d").getImageData(x, y, 1, 1).data,
      ];
      const before = get(50, 50),
        edge = get(20, 20);
      f.opacity = 0;
      R.paint(c, p, q, new Map(), 100, 100);
      const l = M.makeLayer("text", "元", { fontSize: 65, rich: T.defaults() });
      const t = M.makeLayer("text", "先", {
        x: 50,
        text: "保存する本文",
        rich: T.defaults(),
      });
      for (const fn of A.compatible(l, t).values()) fn(t);
      const i = M.makeLayer("image", "元", {}, "first"),
        j = M.makeLayer("image", "先", {}, "second");
      for (const fn of A.compatible(i, j).values()) fn(j);
      const zip = await S.archive(p, new Map());
      const roundtrip = await S.importWork(new File([zip], "test.zip"));
      return {
        before,
        edge,
        disabled: get(50, 50),
        text: t.text,
        x: t.x,
        size: t.fontSize,
        asset: j.assetId,
        types: roundtrip.session.project.pages[0].layers.map((l) => l.type),
      };
    });
    assert.deepEqual(result, {
      before: [54, 54, 54, 255],
      edge: [255, 0, 0, 255],
      disabled: [255, 0, 0, 255],
      text: "保存する本文",
      x: 50,
      size: 65,
      asset: "second",
      types: ["background", "filter"],
    });
    fs.writeFileSync(
      "evidence/phase9/" + engine + "-layers.json",
      JSON.stringify(result, null, 2),
    );
    console.log(engine, result);
  } finally {
    await browser.close();
  }
}
