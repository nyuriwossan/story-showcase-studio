import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:4356/story-showcase-studio/",
  dir = process.env.EVIDENCE ?? "evidence/phase6c/";
fs.mkdirSync(dir, { recursive: true });
for (const engine of (process.env.ENGINE ?? "chromium,webkit,firefox").split(
  ",",
)) {
  const browser = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await browser.newPage({ locale: "ja-JP" });
    page.on("pageerror", (e) => console.error(e));
    await page.goto(base);
    await page.getByLabel("文字内容", { exact: true }).waitFor();
    const result = await page.evaluate(async () => {
      const load = (name) =>
        import(location.pathname + "src/editor/" + name + ".ts");
      const [M, S, F, L, R, D, P, B] = await Promise.all(
        [
          "model",
          "type/settings",
          "type/fonts",
          "type/layout",
          "render",
          "type/markdown",
          "type/presets",
          "storage",
        ].map(load),
      );
      const log = {},
        images = {};
      function check(condition, name, value = true) {
        if (!condition)
          throw Error(name + " " + JSON.stringify(value).slice(0, 900));
        log[name] = value;
      }
      const create = (text, params = {}, props = {}) =>
        M.makeLayer("text", "試験", {
          x: 300,
          y: 320,
          w: 520,
          h: 500,
          fontSize: 44,
          text,
          fill: "#24395a",
          rich: { ...S.defaults(), ...params },
          ...props,
        });
      const p = M.blank(),
        pg = p.pages[0];
      pg.width = 600;
      pg.height = 640;
      function scene(ls) {
        pg.layers = ls;
        pg.order = ls.map((l) => l.id);
      }
      const c = document.createElement("canvas");
      function paint(alpha = false) {
        R.paint(c, p, pg, new Map(), pg.width, pg.height, alpha);
        return c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      }
      async function compare(alpha) {
        const ref = paint(alpha),
          png = await R.exportPNG(
            p,
            pg,
            new Map(),
            pg.width,
            pg.height,
            alpha,
            "伸縮",
            () => true,
          );
        const img = new Image();
        img.src = URL.createObjectURL(png);
        await img.decode();
        const ctx = c.getContext("2d");
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(img.src);
        const raw = ctx.getImageData(0, 0, c.width, c.height).data;
        let a = 0,
          rgb = 0,
          ink = 0;
        for (let i = 3; i < ref.length; i += 4) {
          a = Math.max(a, Math.abs(ref[i] - raw[i]));
          if (raw[i]) ink++;
          for (let j = 1; j <= 3; j++)
            rgb = Math.max(
              rgb,
              Math.abs(ref[i - j] * ref[i] - raw[i - j] * raw[i]) / 255,
            );
        }
        check(
          a === 0 && rgb <= 2 && ink > 100 && (!alpha || ink < ref.length / 4),
          "EXP01 " + (alpha ? "alpha" : "opaque"),
          { a, rgb, ink },
        );
        images[alpha ? "vertical-alpha" : "vertical"] = c.toDataURL();
      }
      const text = "12月、君と『約束』を交わす。",
        start = text.indexOf("約");
      const ruby = {
        start,
        end: start + 2,
        reading: "やくそく",
        font: "ShipporiMincho",
        color: "#863355",
        size: 0.48,
        gap: 4,
      };
      const l = create(
        text,
        {
          vertical: true,
          ja: "ShipporiMincho",
          latin: "Lora",
          rubies: [ruby],
          runs: [
            { start: 2, end: 10, color: "#a23b4f", mark: "﹅" },
            { start, end: start + 1, fx: [S.effect("縁取り", "#e7c169")] },
          ],
        },
        { h: 314, fontSize: 52 },
      );
      scene([l]);
      check(document.fonts.size === 0, "lazy");
      const file = await R.exportPNG(p, pg, new Map(), 1200, 1280, true);
      check(file.size > 1000 && document.fonts.size >= 2, "font barrier", {
        bytes: file.size,
        faces: document.fonts.size,
      });
      const high = new Image();
      high.src = URL.createObjectURL(file);
      await high.decode();
      URL.revokeObjectURL(high.src);
      check(
        high.naturalWidth === 1200 && high.naturalHeight === 1280,
        "2x PNG decoded",
        [high.naturalWidth, high.naturalHeight],
      );
      check(!F.warnings(l).length, "coverage", F.warnings(l));
      const { pieces, lines } = L.compose(l),
        body = pieces.filter((q) => q.role === "body"),
        rs = pieces.filter((q) => q.role === "ruby");
      check(
        body[0].text === "12" &&
          body[0].angle === 0 &&
          body[0].tcy &&
          body[0].x > body.at(-1).x,
        "T01 columns",
        lines,
      );
      const parents = body.filter(
        (q) => q.start >= start && q.end <= start + 2,
      );
      check(
        parents.length === 2 &&
          parents[0].x === parents[1].x &&
          parents.every((q) => q.ink === "#a23b4f") &&
          rs.length === 4 &&
          rs.every(
            (q) =>
              q.start === start && q.end === start + 2 && q.x > parents[0].x,
          ) &&
          Math.abs(rs[0].y + rs[3].y - parents[0].y - parents[1].y) < 0.01,
        "T02 ruby",
        pieces.map(({ text, x, y, start, end, role }) => ({
          text,
          x,
          y,
          start,
          end,
          role,
        })),
      );
      check(
        pieces.some((q) => q.role === "mark") &&
          !pieces.some((q) => q.role === "mark" && q.start === start),
        "ruby mark collision",
      );
      for (const vertical of [true, false])
        for (const n of [4, 5, 6, 7, 8, 9]) {
          const u = create(
            "冬の夜に君と『約束』ー🌙12月、A。\n花房",
            { vertical },
            { w: vertical ? 520 : n * 44, h: vertical ? n * 44 : 520 },
          );
          const out = L.compose(u);
          check(
            out.lines.join("") === u.text.replace("\n", "") &&
              !out.lines.some((v) => /^[、。』ー]/.test(v) || /『$/.test(v)),
            "T01 kinsoku " + vertical + n,
            out.lines,
          );
        }
      await compare(true);
      await compare(false);
      const band = M.makeLayer("shape", "帯", {
        x: 300,
        y: 320,
        w: 510,
        h: 150,
        fill: "#763f5b",
        opacity: 0.36,
      });
      const base = await B.prepare(
        await (await fetch("tests/media/alpha.png")).blob(),
        "alpha.png",
      );
      const image = M.makeLayer(
        "image",
        "見本",
        { x: 300, y: 320, w: 550, h: 560 },
        base.asset.id,
      );
      const lib = new Map([[base.asset.id, base]]);
      scene([image, band, l]);
      async function layered(name, key) {
        const out = document.createElement("canvas");
        R.paint(out, p, pg, lib, 600, 640, true);
        const file2 = await R.exportPNG(
          p,
          pg,
          lib,
          600,
          640,
          true,
          "伸縮",
          () => true,
        );
        const decoded = new Image();
        decoded.src = URL.createObjectURL(file2);
        await decoded.decode();
        const g = out.getContext("2d"),
          ref = g.getImageData(0, 0, 600, 640).data;
        g.clearRect(0, 0, 600, 640);
        g.drawImage(decoded, 0, 0);
        URL.revokeObjectURL(decoded.src);
        const pix = g.getImageData(0, 0, 600, 640).data;
        let delta = 0,
          pre = 0;
        for (let i = 3; i < pix.length; i += 4) {
          delta = Math.max(delta, Math.abs(pix[i] - ref[i]));
          for (let j = 1; j < 4; j++)
            pre = Math.max(
              pre,
              Math.abs(pix[i - j] * pix[i] - ref[i - j] * ref[i]) / 255,
            );
        }
        check(delta === 0 && pre <= 2, name, {
          delta,
          pre,
        });
        images[key] = out.toDataURL();
      }
      await layered("transparent image + band + ruby", "composite");
      const detail = await B.prepare(
        await (await fetch("tests/media/detail.png")).blob(),
        "detail.png",
      );
      lib.set(detail.asset.id, detail);
      image.assetId = detail.asset.id;
      image.photo = (await load("photo/settings")).defaults();
      const testCanvas = document.createElement("canvas");
      const alphaSum = () => {
        R.paint(testCanvas, p, pg, lib, 600, 640, true);
        const data = testCanvas
          .getContext("2d")
          .getImageData(0, 0, 600, 640).data;
        let sum = 0;
        for (let i = 3; i < data.length; i += 4) sum += data[i];
        return sum;
      };
      const before = alphaSum();
      image.photo.mask.asset = base.asset.id;
      const after = alphaSum();
      check(after > 0 && after < before, "mask changes opacity", {
        before,
        after,
      });
      await layered("layered alpha mask + band + ruby", "masked");
      scene([l]);

      const h = create("花房の約束", {
        rubies: [{ ...ruby, start: 0, end: 2, reading: "はなぶさ" }],
      });
      const hp = L.compose(h).pieces;
      check(hp.find((q) => q.role === "ruby").y < hp[0].y, "horizontal ruby");
      const u = create("AIの朝", {
        vertical: true,
        tcy: [{ start: 0, end: 2 }],
      });
      check(
        L.compose(u).pieces[0].text === "AI" && L.compose(u).pieces[0].tcy,
        "explicit tcy",
      );
      const graphemes = "か\u3099👩‍💻葛\u{e0100}";
      check(S.split(graphemes).length === 3, "graphemes");
      const next = S.revise(text, graphemes + text, l.rich);
      S.validate(graphemes + text, next);
      check(
        next.rubies[0].start === start + graphemes.length &&
          next.runs[0].start === 2 + graphemes.length,
        "T03 insertion",
      );
      const bad = structuredClone(p);
      bad.pages[0].layers[0].rich.rubies[0].end = 999;
      let rejected = false;
      try {
        M.verifyProject(bad);
      } catch {
        rejected = true;
      }
      check(rejected, "invalid ruby rejected");
      const short = create(
        "夢".repeat(32),
        { fit: "自動縮小", min: 12 },
        { w: 210, h: 100 },
      );
      const fit = L.compose(short);
      check(!fit.over && fit.size >= 12 && fit.size < 44, "T05 fit", fit.size);
      short.rich.min = 34;
      check(
        L.compose(short).over && L.compose(short).size === 34,
        "T05 lower bound",
      );
      const mixed = create("Hello AVA", { latin: "Lora" });
      check(
        L.compose(mixed).pieces.some((v) => v.text.includes("AVA")),
        "Latin run",
      );
      const source =
        "# 題\n## 小題\n### 章\n**強** *斜* ~~消~~ {聖痕|スティグマ}\n- 林\n1. 夏\n> 引用\n---\n|a|b|\n<script>window.bad=1</script>\n![x](https://example.invalid/a)";
      const s = M.initialState(M.blank());
      const unsupported = D.convert(s, source),
        m = M.current(s);
      M.verifyProject(s.project);
      const z = m.blocks[3].layers[0];
      check(
        z.rich.runs.length === 3 &&
          z.rich.rubies[0].reading === "スティグマ" &&
          m.blocks[8].layers.length === 2 &&
          m.blocks[9].layers[0].text.includes("<script>") &&
          !window.bad &&
          unsupported.length === 2 &&
          s.project.publication.markdown[0] === source,
        "TXT03 Markdown",
        m.blocks.map((b) => b.layers.map((q) => q.text)),
      );
      const offset = M.layout(m).offsets.get(m.blocks[1].id);
      m.blocks[0].layers[0].text = "朝".repeat(120);
      check(
        M.layout(m).offsets.get(m.blocks[1].id) > offset,
        "UI03 automatic blocks",
      );
      for (const [name, file] of [
        ["json", B.json(p)],
        ["zip", await B.archive(p, new Map())],
      ]) {
        const { session } = await B.importWork(
          new File([file], "work." + name),
        );
        check(
          JSON.stringify(session.project.pages) ===
            JSON.stringify(M.verifyProject(p).pages),
          "DATA04 " + name,
        );
      }
      const local = await F.bring(
        new File([await (await fetch("fonts/Lora.ttf")).blob()], "持込.ttf"),
      );
      const missing = create("日本語", { ja: local.id });
      check(
        F.warnings(missing).some((v) => v.includes("未収録")),
        "TXT04 missing glyph",
        F.warnings(missing),
      );
      const absent = create("欠落", { ja: "local_unknown" });
      scene([absent]);
      let stopped = false;
      try {
        await R.exportPNG(p, pg, new Map(), 600, 640, false);
      } catch (e) {
        stopped = String(e);
      }
      check(
        String(stopped).includes("失敗"),
        "missing font blocks output",
        stopped,
      );
      const rows = (name, items, build, cols = 2, height = 140) => {
        const ls = [];
        pg.width = cols * 480;
        pg.height = Math.ceil(items.length / cols) * height;
        for (const [i, item] of items.entries()) {
          const x = (i % cols) * 480 + 240,
            y = Math.floor(i / cols) * height + height / 2;
          ls.push(
            M.makeLayer("shape", "面", {
              x,
              y,
              w: 480,
              h: height,
              fill:
                name === "presets" && i === 4
                  ? "#eedcb8"
                  : i % 2
                    ? "#253957"
                    : "#1b2c46",
            }),
          );
          ls.push(
            M.makeLayer("text", "ラベル", {
              x,
              y: y - height / 2 + 21,
              w: 440,
              h: 28,
              text: item,
              fontSize: 17,
              fill: name === "presets" && i === 4 ? "#654323" : "#9ebed0",
            }),
          );
          const obj = build(i, item);
          Object.assign(obj, { x, y: y + 13, w: 445, h: height - 42 });
          ls.push(obj);
        }
        scene(ls);
        paint();
        images[name] = c.toDataURL();
      };
      for (const f of F.catalog.slice(2, 10)) await F.ensure(f.id);
      check(
        F.catalog.slice(2, 10).every((f) => !F.status.has(f.id)),
        "8 faces",
        Array.from(F.status.entries()),
      );
      rows(
        "fonts",
        F.catalog.slice(2, 10).map((f) => f.name),
        (i) => {
          const f = F.catalog[i + 2];
          return create(
            i < 4 ? "月影の物語" : "Moonlight",
            { ja: f.id, latin: f.id },
            { fill: "#fff3da", fontSize: 58 },
          );
        },
      );
      rows(
        "presets",
        P.samples
          .filter((x) =>
            ["T01", "T02", "T03", "T04", "T05", "T07", "T11", "T12"].includes(
              x.id,
            ),
          )
          .map((s) => s.name),
        (i) => {
          const v = P.samples.find(
            (x) =>
              x.id ===
              ["T01", "T02", "T03", "T04", "T05", "T07", "T11", "T12"][i],
          );
          return create("夜空  Luna", v.style, { fill: v.fill, fontSize: 51 });
        },
      );
      const fx = (i) => S.effect(S.effects[i], "#e17365", "#ffdb98");
      rows("effects", S.effects, (i) =>
        create(
          "星月夜  Story",
          { ja: "ShipporiMincho", latin: "Lora", fx: [fx(i)] },
          { fill: "#fff4d9", fontSize: 54 },
        ),
      );
      rows(
        "paths",
        S.paths.slice(1),
        (_, path) =>
          create(
            "星空 Luna",
            { path, ja: "ShipporiMincho", latin: "Lora" },
            { fontSize: 34, fill: "#f3cc93" },
          ),
        2,
        250,
      );
      rows("plates", S.plates.slice(1), (_, plate) =>
        create(
          "約束の朝",
          { plate, ja: "ZenMaruGothic", paper: "#ffe1ae", edge: "#e79471" },
          {
            fontSize: 40,
            fill:
              plate === "装飾枠" ||
              plate === "マーカー" ||
              plate === "すりガラス"
                ? "#ffffff"
                : "#2e2442",
          },
        ),
      );
      pg.width = 600;
      pg.height = 640;
      const counts = {};
      const metric = (pixels) => {
        let ink = 0,
          opacity = 0;
        for (let i = 3; i < pixels.length; i += 4) {
          if (pixels[i]) ink++;
          opacity += pixels[i];
        }
        return { ink, opacity };
      };
      for (const kind of ["標準", ...S.effects]) {
        const q = create(
          "物語",
          {
            ja: "ZenKakuGothicNew",
            fx: kind === "標準" ? [] : [S.effect(kind, "#f79c37")],
          },
          { fontSize: 86 },
        );
        scene([q]);
        counts[kind] = metric(paint(true));
      }
      check(
        counts.縁取り.ink > counts.標準.ink &&
          counts.二重縁取り.ink > counts.縁取り.ink &&
          counts.半透明.opacity < counts.標準.opacity * 0.6 &&
          counts.かすれ.ink < counts.標準.ink &&
          counts.背景付き.ink > counts.縁取り.ink &&
          counts.上線.ink > counts.標準.ink,
        "decoration mask areas",
        counts,
      );
      for (const title of ["星の庭", "Lunar Sky"]) {
        for (const path of S.paths.slice(1)) {
          const q = create(title, {
            path,
            ja: "ShipporiMincho",
            latin: "Lora",
          });
          const run = L.compose(q).pieces;
          check(
            run.map((p) => p.text).join("") === title &&
              new Set(run.map((p) => p.y)).size > 1 &&
              run.every((p) => Number.isFinite(p.x + p.y + p.angle)),
            title + path,
          );
        }
      }
      const stripes = Array.from({ length: 60 }, (_, i) =>
        M.makeLayer("shape", "stripe", {
          x: i * 10 + 5,
          y: 320,
          w: 10,
          h: 640,
          fill: i % 2 ? "#ffffff" : "#000000",
        }),
      );
      scene([
        ...stripes,
        create("　　　", { plate: "すりガラス", alpha: 1, frost: 10 }),
      ]);
      const frosted = paint();
      check(
        frosted[(320 * 600 + 305) * 4] > 50 &&
          frosted[(320 * 600 + 305) * 4] < 210 &&
          frosted[5 * 4] === 0,
        "actual backdrop blur",
        frosted[(320 * 600 + 305) * 4],
      );
      return { log, images };
    });
    for (const [key, data] of Object.entries(result.images))
      fs.writeFileSync(
        dir + engine + "-" + key + ".png",
        Buffer.from(data.split(",")[1], "base64"),
      );
    fs.writeFileSync(
      dir + engine + "-type.json",
      JSON.stringify(
        { engine, version: browser.version(), ...result.log },
        null,
        2,
      ),
    );
    console.log(engine, Object.keys(result.log).length, "checks");
  } finally {
    await browser.close();
  }
}
