import * as pw from "playwright";
import fs from "node:fs";
for (const engine of ["chromium", "webkit", "firefox"]) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage({ locale: "ja-JP" });
    await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await page.getByLabel("文字内容", { exact: true }).waitFor();
    const result = await page.evaluate(async () => {
      const load = (n) => import(location.pathname + "src/editor/" + n + ".ts");
      const [M, S, R, F, E, T, L, C, H, A] = await Promise.all(
        [
          "model",
          "storage",
          "render",
          "type/fonts",
          "design/engine",
          "design/themes",
          "design/layouts",
          "type/layout",
          "design/sharing",
          "commands",
        ].map(load),
      );
      const checks = [];
      const ok = (v, k) => {
        if (!v) throw Error(k);
        checks.push(k);
      };
      const media = new Map();
      const m = await S.prepare(
        await (await fetch("lake.webp")).blob(),
        "private.png",
      );
      media.set(m.asset.id, m);
      const b = {
        title: "private",
        intro: "夕暮れの湖。".repeat(240),
        cast: [
          {
            name: "private",
            fields: ["private"],
            quote: "private",
            portrait: m.asset.id,
          },
        ],
      };
      const t = T.themes[27].values;
      const p = E.build(
        720,
        960,
        "#151516",
        false,
        b,
        [L.layouts[0], L.layouts[15], L.layouts[26]],
        t,
        media,
      );
      const [q, long, person] = p.pages;
      await F.prepareFonts(long.layers);
      ok(M.layout(long).height > 960, "auto height");
      ok(
        long.layers.some((l) => l.text === b.intro),
        "1200 chars unchanged",
      );
      const first = q.layers.find((l) => l.type === "text");
      first.mark.fixed = true;
      const before = JSON.stringify(first);
      const started = performance.now();
      for (const t of T.themes) E.applyTheme(q, t.values);
      const ms = performance.now() - started;
      ok(before === JSON.stringify(first), "pinned title through 43 themes");
      first.mark.fixed = false;
      const font = first.rich.ja;
      E.applyTheme(q, T.themes[3].values, ["配色"]);
      ok(
        first.rich.ja === font && first.fill === T.themes[3].values.main,
        "partial color",
      );
      E.applyTheme(q, T.themes[3].values, ["書体"]);
      ok(first.rich.ja === T.themes[3].values.title, "relink");
      ok(q.background === "#151516", "explicit background");
      E.arrange(q, L.layouts[88].plan, b);
      ok(first.mark.parked && !first.visible, "tray");
      E.arrange(q, L.layouts[0].plan, b);
      ok(first.visible && first.text === b.title, "recovery");
      const s = M.initialState(p);
      const copy = A.clonePage(person);
      p.pages.push(copy);
      A.normalize(s);
      M.verifyProject(p);
      ok(
        copy.layers.every((l) => !person.layers.some((v) => v.id === l.id)),
        "copy",
      );
      const json = JSON.stringify(H.share("完成デザイン", p, q, null));
      ok(!/private|img_|local_|svg_|湖/.test(json), "privacy");
      ok(H.recipe.parse(JSON.parse(json)).pages.length === 4, "design reload");
      const z = await S.archive(p, media);
      await S.persist(s, media, 0);
      const compare = (x) =>
        JSON.stringify(M.verifyProject(x).pages) ===
        JSON.stringify(M.verifyProject(p).pages);
      ok(compare((await S.restore(p.id)).session.project), "IndexedDB");
      ok(
        compare(
          (await S.importWork(new File([z], "sample.zip"))).session.project,
        ),
        "ZIP",
      );
      ok(
        compare(
          (await S.importWork(new File([S.json(p)], "sample.json"))).session
            .project,
        ),
        "JSON",
      );
      const ratios = [
        [1080, 1080],
        [1080, 1440],
        [1080, 1350],
        [1080, 1920],
        [1440, 1080],
        [1920, 1080],
        [1080, 6000],
        [641, 711],
      ];
      for (const [w, h] of ratios) {
        const pg = E.build(w, h, "#151516", false, E.empty, [], t, new Map())
          .pages[0];
        ok(pg.width === w && pg.height === h, "size" + w + "x" + h);
      }
      const alpha = [];
      for (const transparent of [false, true]) {
        const blank = E.build(
          320,
          420,
          "#151516",
          transparent,
          E.empty,
          [],
          t,
          new Map(),
        );
        for (const k of [1, 2, 3]) {
          const file = await R.exportPNG(
            blank,
            blank.pages[0],
            new Map(),
            320 * k,
            420 * k,
            false,
          );
          const im = await createImageBitmap(file);
          const g = document.createElement("canvas").getContext("2d");
          g.drawImage(im, 0, 0);
          const pixel = [...g.getImageData(0, 0, 1, 1).data];
          ok(
            im.width === 320 * k &&
              im.height === 420 * k &&
              pixel.join() === (transparent ? "0,0,0,0" : "21,21,22,255"),
            "PNG " + transparent + " " + k,
          );
          alpha.push(pixel);
          im.close();
        }
      }
      const over = E.build(
        640,
        640,
        "#ffffff",
        false,
        { ...E.empty, intro: "長".repeat(1900) },
        [L.layouts[6]],
        t,
        new Map(),
      );
      await F.prepareFonts(over.pages[0].layers);
      ok(
        over.pages[0].layers.some((l) => l.rich && C.compose(l).over),
        "fixed overflow",
      );
      return { checks, alpha, ms, height: M.layout(long).height, zip: z.size };
    });
    console.log(engine, result.checks.length, result.ms);
    fs.writeFileSync(
      "evidence/phase7/" + engine + "-data.json",
      JSON.stringify(result, null, 2),
    );
  } finally {
    await b.close();
  }
}
