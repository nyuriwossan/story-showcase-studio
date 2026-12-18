import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "evidence/phase7/";
fs.mkdirSync(dir + "samples", { recursive: true });
for (const engine of (process.env.ENGINE || "chromium,webkit,firefox").split(
  ",",
)) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage({ locale: "ja-JP" });
    page.on("pageerror", console.error);
    await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await page.getByLabel("文字内容", { exact: true }).waitFor();
    const summary = await page.evaluate(async () => {
      const load = (n) => import(location.pathname + "src/editor/" + n + ".ts");
      const [M, S, R, F, E, T, L, C] = await Promise.all(
        [
          "model",
          "storage",
          "render",
          "type/fonts",
          "design/engine",
          "design/themes",
          "design/layouts",
          "type/layout",
        ].map(load),
      );
      const media = new Map();
      for (const file of ["lake.webp", "dusk.png"]) {
        const m = await S.prepare(await (await fetch(file)).blob(), file);
        media.set(m.asset.id, m);
      }
      const brief = {
        title: "夜明けの庭",
        heading: "湖畔の約束",
        questions: "好きな季節は？\n宝物は？\n眠れない夜は？\n願いごとは？",
        answers: "夏の終わり。\n青い手帳。\n星を数える。\nまた会いたい。",
        relations: "幼なじみ\n旅の仲間\n師弟",
        intro: "湖の向こうに灯りがともる。\n夜が明けるまで、あと少し。",
        cast: ["凪", "灯", "澪", "空", "海"].map((name) => ({
          name,
          quote: "また、ここで。",
          fields: ["案内人", "好きなもの　月の光"],
        })),
      };
      const canvas = document.createElement("canvas");
      const run = async (kind, i) => {
        const theme =
          T.themes[
            kind === "T"
              ? i
              : kind === "S"
                ? [1, 4, 9, 20, 5, 39, 27, 34, 36, 3][i]
                : 27
          ];
        const sheets =
          kind === "S"
            ? L.plans(i, brief.cast.length)
            : [L.layouts[kind === "T" ? 2 : i]];
        const start = performance.now();
        const p = E.build(
          720,
          960,
          theme.values.bg,
          false,
          brief,
          sheets,
          theme.values,
          media,
        );
        const pages = [];
        for (const pg of p.pages) {
          const ids = Array.from(media.keys());
          // Fill every image role with alternating references to the two original fixtures.
          const count = L.describe(pg.grid).images;
          E.arrange(
            pg,
            pg.grid,
            brief,
            Array.from(
              {
                length: Math.max(
                  0,
                  count - pg.layers.filter((l) => l.assetId).length,
                ),
              },
              (_, j) => ids[j % 2],
            ),
          );
          const ls = pg.layers.filter((l) => l.visible);
          const warnings = await F.prepareFonts(ls);
          if (warnings.some((w) => w.includes("読み込み失敗")))
            throw Error(warnings);
          const over = ls
            .filter((l) => l.rich && C.compose(l).over)
            .map((l) => l.name);
          const h = Math.round(M.layout(pg).height / 2);
          R.paint(canvas, p, pg, media, 360, h);
          pages.push({
            warnings,
            over,
            count,
            h,
            url: canvas.toDataURL("image/jpeg", 0.91),
          });
        }
        p.assets = [...media.values()]
          .map((m) => m.asset)
          .filter((a) => M.used(p).has(a.id));
        M.verifyProject(p);
        return {
          name:
            kind === "T"
              ? theme.name
              : kind === "L"
                ? sheets[0].name
                : L.sets[i][0],
          ms: performance.now() - start,
          pages,
        };
      };
      window.run = run;
      return {
        themes: T.themes,
        layouts: L.layouts.map((g) => ({ ...g, ...L.describe(g.plan) })),
        sets: L.sets,
      };
    });
    if (engine === "chromium")
      fs.writeFileSync(dir + "catalog.json", JSON.stringify(summary, null, 2));
    const results = { version: b.version(), items: {} };
    for (const [kind, n] of [
      ["T", 43],
      ["L", 98],
      ["S", 10],
    ]) {
      for (let i = 0; i < n; i++) {
        const key = kind + String(i + 1).padStart(2, "0");
        const entry = await page.evaluate(
          ([k, i]) => window.run(k, i),
          [kind, i],
        );
        entry.pages.forEach(({ url }, j) => {
          const buf = Buffer.from(url.split(",")[1], "base64");
          assert(buf.length > 400);
          if (engine === "chromium")
            fs.writeFileSync(
              dir + "samples/" + key + (j ? "-" + (j + 1) : "") + ".jpg",
              buf,
            );
          delete entry.pages[j].url;
        });
        results.items[key] = entry;
        if (i % 10 === 0) console.log(engine, key, entry.name);
      }
    }
    fs.writeFileSync(
      dir + engine + "-gallery.json",
      JSON.stringify(results, null, 2),
    );
  } finally {
    await b.close();
  }
}
