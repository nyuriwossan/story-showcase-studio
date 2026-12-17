import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "evidence/phase6a/";
for (const engine of (process.env.ENGINE ?? "chromium,webkit,firefox").split(
  ",",
)) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage({ locale: "ja-JP", deviceScaleFactor: 2 });
    await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await page.getByLabel("文字内容", { exact: true }).waitFor();
    const logical = () =>
      Promise.all(
        ["fx/catalog", "fx/layout"].map(
          (n) => import(location.pathname + "src/editor/" + n + ".ts"),
        ),
      ).then(([d, l]) => ({
        dpr: devicePixelRatio,
        size: innerWidth,
        values: d.placements.map((placement) =>
          l.points({ ...d.material("FX096").initial, placement }, 800, 560),
        ),
      }));
    const other = await b.newPage({
      deviceScaleFactor: 1,
      viewport: { width: 390, height: 844 },
    });
    await other.goto(page.url());
    const a1 = await other.evaluate(logical),
      a2 = await page.evaluate(logical);
    await other.setViewportSize({ width: 685, height: 390 });
    assert.deepEqual(a1.values, (await other.evaluate(logical)).values);
    assert.deepEqual(a1.values, a2.values);
    assert.notEqual(a1.dpr, a2.dpr);
    await other.close();
    const result = await page.evaluate(async () => {
      const [M, R, D, A, L, T, S, C, F] = await Promise.all(
        [
          "model",
          "render",
          "fx/catalog",
          "fx/actions",
          "fx/layout",
          "type/settings",
          "storage",
          "commands",
          "type/fonts",
        ].map(
          (name) => import(location.pathname + "src/editor/" + name + ".ts"),
        ),
      );
      const log = {},
        images = {};
      const check = (ok, key, value = true) => {
        if (!ok) throw Error(key + " " + JSON.stringify(value));
        log[key] = value;
      };
      const canonical = (v) =>
        JSON.stringify(v, (_, x) =>
          x && typeof x === "object" && !Array.isArray(x)
            ? Object.fromEntries(
                Object.entries(x).sort(([a], [b]) => a.localeCompare(b)),
              )
            : x,
        );
      const eq = (a, b) => canonical(a) === canonical(b);
      const p = M.blank(),
        s = M.initialState(p),
        pg = M.current(s),
        lib = new Map(),
        w = 800,
        h = 560;
      pg.height = h;
      pg.linked = false;
      pg.background = "#1b2d49";
      const canvas = (w, h) => {
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        return c.getContext("2d");
      };
      const g = canvas(w, h);
      function paint(alpha = true, k = 1) {
        R.paint(g.canvas, p, pg, lib, w * k, h * k, alpha);
        return g.getImageData(0, 0, g.canvas.width, g.canvas.height).data;
      }
      const ink = (a) => {
        let n = 0;
        for (let i = 3; i < a.length; i += 4) if (a[i]) n++;
        return n;
      };
      function clear() {
        pg.layers = [];
        pg.order = [];
        pg.blocks = [];
        s.scope = null;
      }
      const sheet = canvas(1200, 7 * 266 + 86);
      sheet.fillStyle = "#101c2c";
      sheet.fillRect(0, 0, 1200, sheet.canvas.height);
      sheet.fillStyle = "#f9e7ca";
      sheet.font = "bold 30px sans-serif";
      sheet.fillText("作品紹介画像工房   /   エフェクト見本", 24, 52);
      const lake = await S.prepare(
        await (await fetch(location.pathname + "lake.webp")).blob(),
        "星空と湖",
      );
      lib.set(lake.asset.id, lake);
      const back = M.makeLayer(
        "image",
        "星空",
        { w, h, y: h / 2 },
        lake.asset.id,
      );
      const times = [],
        defs = D.catalog.filter((d) => d.id !== "user");
      check(
        new Set(defs.map((d) => d.rendererKind)).size === 7 &&
          new Set(defs.map((d) => d.id)).size === 100,
        "catalog",
        defs.map((d) => d.id),
      );
      for (const [i, d] of defs.entries()) {
        clear();
        let before;
        if (d.id === "FX072") {
          C.insert(s, back);
          before = paint();
        }
        const l = A.add(s, d.id);
        D.effectSchema.parse(l.effect);
        const t = performance.now(),
          a = paint(),
          ms = performance.now() - t;
        times.push(ms);
        let n = ink(a);
        if (before) n = a.reduce((sum, v, i) => sum + (v !== before[i]), 0);
        check(n > 100, d.id, { inkOrChangedChannels: n, ms });
        if (i === 0) {
          const keys = JSON.stringify(L.points(l.effect, w, h));
          for (const scale of [1, 2, 3]) {
            const x = paint(true, scale);
            check(
              JSON.stringify(L.points(l.effect, w, h)) === keys &&
                ink(x) > n * 0.8 * scale ** 2,
              "scale" + scale,
              ink(x),
            );
          }
        }
        if (i >= 14) continue;
        const x = 24 + (i % 2) * 582,
          y = 86 + Math.floor(i / 2) * 266;
        sheet.fillStyle = d.id === "FX096" ? "#dec3b3" : "#293d58";
        sheet.fillRect(x, y, 570, 210);
        if (d.id === "FX049") l.effect.max = 268;
        if (d.id === "FX025") l.effect.max = 450;
        l.h = 295;
        l.y = 147.5;
        l.effect.target = "free";
        if (before) {
          back.h = 295;
          back.y = 147.5;
        }
        paint();
        sheet.drawImage(g.canvas, 0, 0, 800, 295, x, y, 570, 210);
        sheet.fillStyle = "#f1f7fc";
        sheet.font = "bold 21px sans-serif";
        sheet.fillText(d.name, x + 3, y + 240);
        sheet.fillStyle = "#abd0d5";
        sheet.font = "16px sans-serif";
        sheet.fillText(d.id + "   /   " + d.rendererKind, x + 370, y + 239);
      }
      // Dedicated category examples are generated by effects-gallery.mjs.
      clear();
      const l = A.add(s, "FX001"),
        f = l.effect;
      Object.assign(f, {
        count: 500,
        width: 24,
        focus: 20,
        region: { x: 20, y: 20, w: 25, h: 30 },
      });
      const rules = [
        () => true,
        (x) => x <= 0.24,
        (x) => x >= 0.76,
        (_, y) => y <= 0.24,
        (_, y) => y >= 0.76,
        (x) => Math.min(x, 1 - x) <= 0.12,
        (x, y) => Math.min(x, 1 - x) <= 0.12 && Math.min(y, 1 - y) <= 0.12,
        (x, y) => Math.abs(x - y) <= 0.24,
        (x, y) => Math.hypot(((x - 0.5) * w) / h, y - 0.5) <= 0.24,
        (x, y) => Math.hypot(((x - 0.5) * w) / h, y - 0.5) >= 0.143,
        (x, y) => Math.min(x, y, 1 - x, 1 - y) <= 0.12,
        (x, y) => L.inside(f.region, x, y),
      ];
      for (const [i, v] of D.placements.entries()) {
        f.placement = v;
        const pts = L.points(f, w, h);
        check(
          pts.length > 300 &&
            pts.every((p) => rules[i](p.x / w, p.y / h)) &&
            ink(paint()) > 0,
          v,
          pts.length,
        );
      }
      f.placement = "全面";
      const pts = L.points(f, w, h);
      f.exclude = "中心を置かない";
      const valid = pts.filter((p) => !L.inside(f.hole, p.x / w, p.y / h));
      check(
        valid.length < 500 && eq(valid, L.points(f, w, h)),
        "avoid",
        valid.length,
      );
      f.exclude = "描画を抜く";
      paint();
      check(
        ink(g.getImageData(281, 169, 238, 222).data) === 0 &&
          eq(pts, L.points(f, w, h)),
        "clip",
      );
      f.exclude = "なし";
      f.seed++;
      check(!eq(pts, L.points(f, w, h)), "redistribute");
      f.seed--;
      C.insert(s, M.makeLayer("shape", "unrelated"));
      check(eq(pts, L.points(f, w, h)), "independent");
      C.newBlock(s);
      C.newBlock(s);
      const b = pg.blocks[1];
      f.target = b.id;
      C.normalize(s);
      check(
        l.h === b.height && l.y === pg.blocks[0].height + b.height / 2,
        "block",
        l.y,
      );
      C.insert(s, back);
      f.target = back.id;
      Object.assign(back, { x: 188, y: 128, w: 233, h: 165, angle: 23 });
      C.normalize(s);
      check(
        l.x === 188 &&
          l.y === pg.blocks[0].height + 128 &&
          l.angle === 23 &&
          l.w === 233,
        "image",
      );
      const copy = C.clonePage(pg);
      check(
        copy.layers[0].effect.target === copy.blocks[1].layers[0].id,
        "retarget",
      );
      C.drop(s);
      C.normalize(s);
      check(f.target === "free" && l.w === 233, "detach");
      clear();
      const user = [];
      for (let i = 0; i < 2; i++) {
        const q = canvas(60, 60);
        q.fillStyle = i ? "#00ff00" : "#ff0000";
        q.fillRect(0, 0, 60, 60);
        q.clearRect(15, 15, 30, 30);
        const item = await S.prepare(await R.encode(q.canvas), "ring" + i);
        p.assets.push(item.asset);
        lib.set(item.asset.id, item);
        user.push(item.asset.id);
      }
      p.particles = user;
      const u = A.add(
        s,
        "user",
        user.map((asset, i) => ({ asset, weight: i ? 1 : 9 })),
      );
      const mix = u.effect;
      Object.assign(mix, { count: 500, placement: "全面", max: 36 });
      const n = L.points(mix, w, h).filter((pt) => pt.asset === user[0]).length;
      const pix = paint();
      check(
        n > 400 &&
          n < 500 &&
          pix.some((v, i) => i % 4 === 0 && v > 200) &&
          pix.some((v, i) => i % 4 === 1 && v > 200),
        "mix",
        n,
      );
      Object.assign(mix, {
        count: 1,
        placement: "中央集中",
        width: 1,
        max: 360,
        variation: 0,
        spin: 0,
        scatter: 0,
        tint: true,
        colors: ["#0000ff", "#0000ff", "#0000ff"],
      });
      paint();
      check(
        g.getImageData(400, 280, 1, 1).data[3] === 0 &&
          g.getImageData(260, 280, 1, 1).data[2] === 255,
        "alpha and tint",
      );
      Object.assign(mix, {
        max: 800,
        placement: "自由範囲",
        region: { x: 49, y: 49, w: 1, h: 1 },
        fade: [30, 30, 30, 30],
      });
      const sample = () =>
        [
          [400, 3],
          [795, 280],
          [400, 555],
          [4, 280],
          [100, 100],
        ].map(([x, y]) => Array.from(g.getImageData(x, y, 1, 1).data));
      paint();
      const fade = sample();
      mix.edge = "背景色";
      paint();
      check(
        eq(fade, sample()) &&
          fade.slice(0, 4).every((q) => q[3] < 10) &&
          fade[4][3] > 20,
        "alpha fade",
        fade,
      );
      paint(false);
      check(sample()[0][2] < 100, "background fade", sample());
      const blood = A.add(s, "FX096");
      blood.blend = "multiply";
      A.saveSet(s, "試験");
      A.applySet(s, p.sets[0]);
      check(
        pg.layers.length === 4 &&
          pg.layers[3].blend === "multiply" &&
          eq(pg.layers[2].effect, mix),
        "set",
      );
      pg.layers[2].effect.seed++;
      check(mix.seed !== pg.layers[2].effect.seed, "independent copy");
      await S.persist(s, lib, 0);
      for (const [name, file] of [
        ["JSON", S.json(p)],
        ["ZIP", await S.archive(p, lib)],
        ["IDB", null],
      ]) {
        const loaded = file
          ? await S.importWork(new File([file], "work." + name.toLowerCase()))
          : await S.restore(p.id);
        const data = loaded.session.project;
        check(
          eq(data.sets, p.sets) &&
            eq(
              data.pages[0].layers.map((l) => l.effect),
              pg.layers.map((l) => l.effect),
            ) &&
            loaded.lib.size === 2 &&
            data.assets.every((a) => lib.get(a.id).asset.hash === a.hash),
          name,
        );
      }
      for (const [name, change] of Object.entries({
        reference: (x) => x.particles.pop(),
        definition: (x) => (x.sets[0].layers[0].effect.id = "FX100"),
        target: (x) => (x.pages[0].layers[0].effect.target = "missing"),
        version: (x) => x.pages[0].layers[0].effect.version++,
      })) {
        const bad = structuredClone(p);
        change(bad);
        let rejected = false;
        try {
          M.verifyProject(bad);
        } catch {
          rejected = true;
        }
        check(rejected, "reject " + name);
      }
      clear();
      p.assets.push(lake.asset);
      Object.assign(back, { x: 330, y: 280, w: 660, h: 560, angle: 0 });
      C.insert(s, back);
      const mist = A.add(s, "FX042");
      mist.blend = "screen";
      const petals = A.add(s, "FX001");
      Object.assign(petals.effect, {
        placement: "両端",
        count: 36,
        edge: "背景色",
        fade: [12, 6, 12, 6],
      });
      const t = M.makeLayer("text", "題", {
        x: 420,
        y: 280,
        w: 174,
        h: 490,
        fontSize: 62,
        fill: "#fff9ec",
        text: "星降る湖の夜",
        rich: {
          ...T.defaults(),
          vertical: true,
          ja: "ShipporiMincho",
          rubies: [
            {
              start: 3,
              end: 4,
              reading: "みずうみ",
              font: "ShipporiMincho",
              color: "#ffe3ae",
              size: 0.42,
              gap: 3,
            },
          ],
          runs: [{ start: 0, end: 1, color: "#ffdda0" }],
        },
      });
      C.insert(s, t);
      await F.prepareFonts([t], true);
      for (const [alpha, k] of [
        [false, 1],
        [true, 1],
        [true, 2],
        [true, 3],
      ]) {
        const label = (alpha ? "alpha" : "proof") + k;
        const ref = paint(alpha, k);
        const second = paint(alpha, k);
        let mismatch = 0;
        for (let i = 0; i < ref.length; i++)
          if (ref[i] !== second[i]) mismatch++;
        const file = await R.exportPNG(
          p,
          pg,
          lib,
          w * k,
          h * k,
          alpha,
          "伸縮",
          () => true,
        );
        const img = new Image();
        img.src = URL.createObjectURL(file);
        await img.decode();
        URL.revokeObjectURL(img.src);
        g.clearRect(0, 0, w * k, h * k);
        g.drawImage(img, 0, 0);
        const raw = g.getImageData(0, 0, w * k, h * k).data;
        let a = 0,
          pre = 0;
        for (let i = 3; i < raw.length; i += 4) {
          a = Math.max(a, Math.abs(ref[i] - raw[i]));
          for (let j = 1; j <= 3; j++)
            pre = Math.max(
              pre,
              Math.abs(raw[i - j] * raw[i] - ref[i - j] * ref[i]) / 255,
            );
        }
        check(
          mismatch === 0 &&
            a === 0 &&
            pre <= 2 &&
            img.naturalWidth === w * k &&
            (!alpha || ink(raw) < raw.length / 4),
          label,
          {
            a,
            pre,
            mismatch,
            bytes: file.size,
            width: img.naturalWidth,
            height: img.naturalHeight,
          },
        );
        if (k === 1) images[label] = g.canvas.toDataURL();
      }
      const base = paint(false);
      mist.blend = "multiply";
      const changed = paint(false);
      const count = (a, b) => a.reduce((sum, n, i) => sum + (n !== b[i]), 0);
      const m = count(base, changed);
      check(m > 100, "blend", m);
      mist.blend = "screen";
      t.rich.plate = "すりガラス";
      const frosted = paint(false);
      check(count(base, frosted) > 100, "glass");
      pg.order.reverse();
      check(count(paint(false), frosted) > 100, "reorder");
      pg.order.reverse();
      t.rich.plate = "なし";
      const [group] = [
        M.makeLayer("group", "隔離", { w, h, x: w / 2, y: h / 2 }),
      ];
      const glitch = A.add(s, "FX072");
      pg.layers.pop();
      pg.order.pop();
      Object.assign(glitch, { x: 0, y: 0 });
      glitch.effect.target = "free";
      group.children = [glitch, M.makeLayer("shape", "透明", { opacity: 0 })];
      group.isolate = true;
      C.insert(s, group);
      check(count(base, paint(false)) === 0, "isolated displacement");
      group.isolate = false;
      check(count(base, paint(false)) > 0, "nonisolated displacement");
      C.drop(s);
      const huge = A.add(s, "FX001");
      huge.w = 4000;
      huge.h = 4000;
      huge.effect.target = "free";
      let stopped = false;
      try {
        paint(false);
      } catch (e) {
        stopped = e.message.includes("1200万");
      }
      check(stopped, "large surface refused");
      C.drop(s);
      check(count(base, paint(false)) === 0, "recover after refusal");
      check(
        D.presets.length === 20 &&
          D.presets.every((v) => v.ids.every((id) => D.material(id))),
        "preset refs",
      );
      pg.height = 1120;
      Object.assign(back, { x: 400, y: 560, w: 800, h: 1120 });
      Object.assign(t, { x: 590, y: 386, fontSize: 79, h: 610 });
      mist.opacity = 0.28;
      Object.assign(petals.effect, {
        count: 48,
        placement: "斜め",
        width: 67,
        exclude: "両方",
        hole: { x: 63, y: 9, w: 25, h: 52 },
      });
      const gold = A.add(s, "FX020");
      gold.opacity = 0.8;
      R.paint(g.canvas, p, pg, lib, 800, 1120, false);
      images.cover = g.canvas.toDataURL();
      return { images, log };
    });
    fs.writeFileSync(
      dir + engine + "-effects.json",
      JSON.stringify(
        {
          engine,
          version: b.version(),
          dpr: [a1.dpr, a2.dpr],
          widths: [a1.size, 685, a2.size],
          ...result.log,
        },
        null,
        2,
      ),
    );
    if (engine === "chromium")
      for (const [name, url] of Object.entries(result.images))
        fs.writeFileSync(
          dir + name + ".png",
          Buffer.from(url.split(",")[1], "base64"),
        );
    console.log(engine, Object.keys(result.log).length, result.log.alpha3);
  } finally {
    await b.close();
  }
}
