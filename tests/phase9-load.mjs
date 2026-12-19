import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const tall = process.argv.includes("--tall");
for (const engine of (process.env.ENGINE || "chromium,webkit,firefox").split(
  ",",
)) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const context = await b.newContext(),
      page = await context.newPage(),
      other = await context.newPage();
    for (const t of [page, other]) {
      await t.goto("http://127.0.0.1:4356/story-showcase-studio/");
      await t
        .getByLabel("文字内容", { exact: true })
        .waitFor({ timeout: 90000 });
      await t.evaluate(async () => {
        const load = (n) =>
          import(location.pathname + "src/editor/" + n + ".ts");
        window.S = await load("storage");
        window.M = await load("model");
      });
    }
    const result = await page.evaluate(async (tall) => {
      const load = (n) => import(location.pathname + "src/editor/" + n + ".ts");
      const [F, X, O, C, V, T, P, D] = await Promise.all(
        [
          "type/fonts",
          "fx/catalog",
          "output",
          "commands",
          "vault",
          "type/settings",
          "publication",
        ]
          .map(load)
          .concat(
            import(location.pathname + "src/editor/design/Destination.tsx"),
          ),
      );
      const ok = (x, m) => {
        if (!x) throw Error(m);
      };
      let rejected = false;
      try {
        await F.bring(new File(["invalid"], "invalid.ttf"));
      } catch {
        rejected = true;
      }
      ok(rejected, "invalid face");
      const font = await F.bring(
        new File([await (await fetch("test.ttf")).blob()], "recovery.ttf"),
      );
      ok(F.available(font.id), "font recovery");
      const m = await S.importWork(
        new File(
          [
            await (
              await fetch("evidence/phase7/quality/comparison.zip")
            ).blob(),
          ],
          "sample.zip",
        ),
      );
      const p = m.session.project,
        q = p.pages[0];
      q.layers[0].photo.mask.kind = "円";
      const add = (l) => {
        q.layers.push(l);
        q.order.push(l.id);
      };
      add(
        M.makeLayer("effect", "光", {
          effect: structuredClone(X.catalog[0].initial),
        }),
      );
      add(
        M.makeLayer("text", "本文", {
          text: "TEST",
          fontSize: 46,
          rich: T.rich.parse({ latin: font.id }),
        }),
      );
      for (let i = 0; i < (tall ? 96 : 48); i++)
        add(
          M.makeLayer("shape", "点", {
            x: tall ? 50 + (i % 24) * 40 : 50 + i * 40,
            y: tall ? 170 + Math.floor(i / 24) * 45 : 170,
            w: 34,
            h: 34,
          }),
        );
      const locked = M.makeLayer("text", "保持", {
        text: "固定",
        locked: true,
      });
      add(locked);
      if (tall) {
        const sizes = [
          [1080, 1920],
          [1440, 2560],
          [2160, 3840],
          [1080, 6000],
        ];
        const pages = [];
        p.pages = [q];
        p.publication.pages = [q.id];
        for (const [width, height] of sizes) {
          q.width = width;
          q.height = height;
          Object.assign(q.layers[0], {
            x: width / 2,
            y: height / 2,
            w: width,
            h: height,
          });
          const begin = performance.now();
          const file = await O.output(M.initialState(p), q, m.lib, O.defaults);
          const h = new DataView(await file.slice(0, 24).arrayBuffer());
          ok(
            h.getUint32(16) === width && h.getUint32(20) === height,
            "dimensions",
          );
          pages.push({
            width,
            height,
            ms: Math.round(performance.now() - begin),
            bytes: file.size,
          });
        }
        return { pages, layers: q.layers.length };
      }
      p.pages = [q, ...Array.from({ length: 9 }, () => C.clonePage(q))];
      p.publication.pages = p.pages.map((t) => t.id);
      const applied = D.applyDestination(p, [q.id], P.zeta, true);
      const a = applied.p.pages[0];
      ok(
        a.layers.at(-1).fontSize === locked.fontSize &&
          a.layers[2].text === "TEST" &&
          a.layers[2].fontSize === 36 &&
          a.layers[0].assetId === q.layers[0].assetId &&
          p.pages[1].background === applied.p.pages[1].background,
        "scope",
      );
      const session = M.initialState(p),
        bytes = [],
        ms = [];
      for (const pg of p.pages) {
        const start = performance.now();
        const file = await O.output(session, pg, m.lib, {
          ...O.defaults,
          width: 1080,
        });
        ok(file.type === "image/png" && file.size > 1000, "PNG");
        ms.push(Math.round(performance.now() - start));
        bytes.push(file.size);
      }
      const minimal = M.blank("manual");
      const first = M.initialState(minimal);
      await S.persist(first, new Map(), 0, true);
      localStorage.setItem(V.prefKey("picks"), '["#151516"]');
      const backup = await V.inspect(await V.backup());
      await V.apply(backup, "改名追加", "転送-", "");
      const copy = (await S.listWorks()).find(
        (x) => x.snapshot.name === "転送-manual",
      );
      ok(
        copy &&
          (await S.restore(copy.projectId, true)).session.project.name ===
            "転送-manual",
        "manual migration",
      );
      return {
        id: minimal.id,
        pages: bytes.length,
        layers: q.layers.length,
        width: 1080,
        ms,
        bytes,
        manual: true,
        scope: true,
        fontRecovery: true,
      };
    }, tall);
    if (tall) {
      assert.equal(result.layers, 100);
      fs.writeFileSync(
        "evidence/phase9/" + engine + "-tall.json",
        JSON.stringify(result, null, 2),
      );
      console.log(engine, result);
      continue;
    }
    const stale = await other.evaluate(async (id) => {
      window.old = await S.restore(id);
      return old.revision;
    }, result.id);
    await page.evaluate(async (id) => {
      const d = await S.restore(id);
      d.session.project.name = "first";
      await S.persist(d.session, d.lib, d.revision);
    }, result.id);
    const conflict = await other.evaluate(async () => {
      try {
        await S.persist(old.session, old.lib, old.revision);
        return false;
      } catch (e) {
        return String(e).includes("別のタブ");
      }
    }, null);
    assert.ok(stale && conflict);
    delete result.id;
    fs.writeFileSync(
      "evidence/phase9/" + engine + "-load.json",
      JSON.stringify(
        { ...result, conflict, engine, version: b.version() },
        null,
        2,
      ),
    );
    console.log(engine, result.ms);
  } finally {
    await b.close();
  }
}
