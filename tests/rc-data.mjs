import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
for (const engine of (process.env.ENGINE || "chromium,webkit,firefox").split(
  ",",
)) {
  const browser = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await browser.newPage();
    await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await page.locator(".welcomeMenu").waitFor();
    const report = await page.evaluate(async (big) => {
      const [M, S, V, X, P, R, C, A, F, T, O] = await Promise.all(
        [
          "model",
          "storage",
          "vault",
          "studio",
          "publication",
          "render",
          "commands",
          "fx/actions",
          "type/fonts",
          "type/settings",
          "output",
        ].map((n) => import(location.pathname + "src/editor/" + n + ".ts")),
      );
      const log = {};
      const ok = (x, k) => {
        if (!x) throw Error(k);
        log[k] = true;
      };
      const fail = async (action, k) => {
        try {
          await action();
        } catch {
          log[k] = true;
          return;
        }
        throw Error("accepted " + k);
      };
      const p = M.blank("退避試験"),
        q = p.pages[0],
        lib = new Map();
      const put = (l) => {
        q.layers.push(l);
        q.order.push(l.id);
        return l;
      };
      const small = await (await fetch("tests/media/alpha.png")).blob();
      for (let i = 0; i < (big ? 9 : 3); i++) {
        // Vary the source byte stream with trailing padding to stress storage independently of pixel dimensions.
        const blob = new Blob(
          [small, new Uint8Array(big ? 18000000 : 1200), String(i)],
          { type: "image/png" },
        );
        const m = await S.prepare(blob, i + ".png");
        p.assets.push(m.asset);
        lib.set(m.asset.id, m);
        put(
          M.makeLayer(
            "image",
            "原本" + i,
            { x: 300, y: 300, w: 240, h: 240 },
            m.asset.id,
          ),
        );
      }
      const text = put(
        M.makeLayer("text", "対象", {
          text: "春ABC",
          fontSize: 8,
          rich: { ...T.defaults(), ja: "PretendardJP", latin: "PretendardJP" },
        }),
      );
      const session = M.initialState(p),
        db = await S.db();
      await S.persist(session, lib, 0, true);
      const before = JSON.stringify((await V.snapshot()).data);
      const parts = await V.splitBackup(big ? 24000000 : 1000);
      log.parts = parts.map((x) => x.size);
      log.bytes = log.parts.reduce((a, b) => a + b);
      ok(
        parts.length === p.assets.length + 1 && (!big || log.bytes > 160000000),
        "split",
      );
      const smallBatch = big ? null : await V.splitBackup(1000);
      await fail(() => V.inspectParts(parts.slice(1)), "missing");
      await fail(
        () => V.inspectParts([parts[0], parts[0], ...parts.slice(2)]),
        "duplicate",
      );
      const broken = new Uint8Array(await parts[1].arrayBuffer());
      broken[85] ^= 1;
      await fail(
        () => V.inspectParts([parts[0], new Blob([broken]), ...parts.slice(2)]),
        "corrupt",
      );
      if (smallBatch)
        await fail(
          () => V.inspectParts([parts[0], smallBatch[1], ...parts.slice(2)]),
          "mixed",
        );
      const verified = await V.inspectParts(parts.reverse());
      const tx = db.transaction.bind(db);
      db.transaction = (...args) => {
        const t = tx(...args);
        if (args[1] === "readwrite") queueMicrotask(() => t.abort());
        return t;
      };
      try {
        await fail(() => V.apply(verified, "別作品", "", p.id), "abort");
      } finally {
        delete db.transaction;
      }
      ok(before === JSON.stringify((await V.snapshot()).data), "unchanged");
      await V.apply(verified, "別作品", "", p.id);
      const added = (await S.listWorks()).find((w) => w.projectId !== p.id);
      const restored = await S.restore(added.projectId);
      ok(
        restored.lib.size === lib.size &&
          restored.session.project.pages[0].layers.at(-1).rich.ja ===
            "PretendardJP",
        "restore",
      );
      if (big) return log;
      const encoded = await R.exportPNG(
        p,
        q,
        lib,
        800,
        1120,
        true,
        "伸縮",
        () => true,
      );
      ok(
        encoded.type === "image/png" &&
          F.available("PretendardJP") &&
          F.covered("PretendardJP", "春ABC"),
        "fontPNG",
      );
      const copy = await S.importWork(
        new File([await S.archive(p, lib)], "book.zip"),
      );
      ok(
        copy.session.project.pages[0].layers.at(-1).rich.ja === "PretendardJP",
        "fontArchive",
      );
      session.selection = [text.id, q.layers[0].id];
      C.group(session);
      const group = M.current(session).layers.find((x) => x.type === "group");
      const a = new X.Studio({ session, lib, revision: 1 });
      const notes = await O.check(p, q, lib, P.zeta, 300, 30);
      const note = notes.find((n) => n.id === text.id);
      a.jumpTo(q.id, note.id);
      ok(a.single.id === group.id && a.warningLayer === text.id, "warning");
      a.patch({ mirrorX: true });
      a.edit((s) => C.ungroup(s));
      ok(
        a.chosen.every((l) => l.mirrorX),
        "mirrorGroup",
      );
      a.travel(true);
      ok(a.single.mirrorX, "undoUngroup");
      const pr = M.blank(),
        first = pr.pages[0];
      first.width = 1080;
      first.height = 360;
      const second = C.clonePage(first);
      pr.pages.push(second);
      pr.publication.pages = [first.id, second.id];
      const s = (pr.publication.station = P.settings(pr));
      Object.assign(s, { mode: "連続配置", stars: true, vine: true });
      const paint = (q) => {
        const c = document.createElement("canvas");
        R.paint(c, pr, q, new Map(), 1080, q.height, true, "伸縮", "output");
        return c.getContext("2d");
      };
      const pixels = [paint(first), paint(second)].map(
        (g) => g.getImageData(0, 0, 1080, 360).data,
      );
      first.height = 720;
      const whole = paint(first).getImageData(0, 0, 1080, 720).data;
      let max = 0,
        diff = 0;
      for (let i = 0; i < whole.length; i++) {
        const n = Math.abs(
          whole[i] - pixels[+(i >= whole.length / 2)][i % (whole.length / 2)],
        );
        if (n) diff++;
        max = Math.max(max, n);
      }
      let maxAlpha = 0,
        seamAlpha = 0,
        maxPremul = 0;
      for (let i = 0; i < whole.length; i += 4) {
        const row = pixels[+(i >= whole.length / 2)],
          j = i % (whole.length / 2);
        const da = Math.abs(whole[i + 3] - row[j + 3]);
        maxAlpha = Math.max(da, maxAlpha);
        if (Math.abs(Math.floor(i / (1080 * 4)) - 359.5) < 1)
          seamAlpha = Math.max(da, seamAlpha);
        for (let k = 0; k < 3; k++)
          maxPremul = Math.max(
            maxPremul,
            Math.abs(whole[i + k] * whole[i + 3] - row[j + k] * row[j + 3]) /
              255,
          );
      }
      log.continuous = { max, diff, maxAlpha, seamAlpha, maxPremul };
      ok(pixels[0].some(Boolean) && pixels[1].some(Boolean), "continuousDraw");
      const t = M.blank(),
        pg = t.pages[0],
        shape = M.makeLayer("shape", "三角", {
          x: 120,
          y: 120,
          w: 180,
          h: 180,
          shape: "triangle",
          fill: "#ff0000",
        });
      pg.layers = [shape];
      pg.order = [shape.id];
      const red = () => {
        const c = document.createElement("canvas");
        R.paint(c, t, pg, new Map(), 800, 1120, true, "伸縮", "output");
        return c.getContext("2d").getImageData(180, 180, 1, 1).data[3];
      };
      const v = red();
      shape.mirrorY = true;
      ok(v === 255 && red() === 0, "mirrorPixels");
      return log;
    }, !!process.env.LARGE);
    assert.ok(report.restore);
    fs.writeFileSync(
      "evidence/rc/" +
        engine +
        (process.env.LARGE ? "-large" : "-data") +
        ".json",
      JSON.stringify(report, null, 2),
    );
    console.log(engine, report);
  } finally {
    await browser.close();
  }
}
