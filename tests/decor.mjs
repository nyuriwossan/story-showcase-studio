import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "evidence/phase6c/";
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
    page.on("console", (m) => {
      if (m.type() === "log") console.log(m.text());
    });
    const { log, pics } = await page.evaluate(async (engine) => {
      const [M, R, A, D, C, L, S, T, V, G, F, O, H] = await Promise.all(
        [
          "model",
          "render",
          "decor/actions",
          "decor/catalog",
          "commands",
          "decor/link",
          "sample",
          "type/settings",
          "decor/svg",
          "decor/draw",
          "type/layout",
          "decor/ornaments",
          "type/fonts",
        ].map((n) => import(location.pathname + "src/editor/" + n + ".ts")),
      );
      const log = { engine },
        pics = {};
      const ok = (key, v) => {
        if (!v) throw Error(key);
        log[key] = true;
      };
      function canvas(w, h, bg) {
        const c = document.createElement("canvas");
        c.lang = "ja";
        c.width = w;
        c.height = h;
        const g = c.getContext("2d");
        if (bg) {
          g.fillStyle = bg;
          g.fillRect(0, 0, w, h);
        }
        return g;
      }
      const bytes = (g) =>
        g.getImageData(0, 0, g.canvas.width, g.canvas.height).data;
      const image = (key, g) => {
        if (engine === "chromium")
          pics[key] = g.canvas.toDataURL().split(",")[1];
      };
      function render(l, w = l.w, h = l.h, style = {}, source = {}) {
        const g = canvas(w, h);
        g.translate(w / 2, h / 2);
        G.drawDecor(
          g,
          { ...l, w, h, decor: { ...l.decor, ...style } },
          source,
          new Map(),
        );
        return g;
      }
      const sum = (g, x = 0, y = 0, w = g.canvas.width, h = g.canvas.height) =>
        g
          .getImageData(x, y, w, h)
          .data.reduce((a, v, i) => a + (i % 4 === 3 ? v : 0), 0);
      function diff(a, b) {
        let n = 0;
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++;
        return n;
      }
      const ids = D.catalog.filter((d) => d.kind !== "asset");
      await H.prepareFonts(
        ids.map((d) => A.create(d.id)).filter((l) => l.rich),
        true,
      );
      for (const [group, cols] of [
        ["SH", 4],
        ["DC", 12],
      ]) {
        const pack = ids.filter((m) => m.id.startsWith(group)),
          cw = group === "SH" ? 235 : 192,
          ch = group === "SH" ? 208 : 172;
        const sheet = canvas(
          cw * cols,
          ch * Math.ceil(pack.length / cols),
          "#101b2c",
        );
        log[group] = [];
        for (const [i, m] of pack.entries()) {
          const l = F.frame(A.create(m.id)),
            t = performance.now(),
            g = render(l);
          const alpha = sum(g);
          ok(m.id, alpha > 0);
          log[group].push({
            id: m.id,
            ink: alpha,
            ms: +(performance.now() - t).toFixed(2),
          });
          const x = (i % cols) * cw,
            y = Math.floor(i / cols) * ch,
            k = Math.min((cw - 50) / l.w, (ch - 84) / l.h);
          sheet.fillStyle = "#202f44";
          sheet.fillRect(x + 4, y + 4, cw - 8, ch - 8);
          sheet.save();
          sheet.translate(x + cw / 2, y + ch / 2 - 15);
          sheet.scale(k, k);
          G.drawDecor(sheet, l, {}, new Map());
          sheet.restore();
          sheet.fillStyle = "#faf3d7";
          sheet.font = "16px sans-serif";
          sheet.fillText(m.id + "　" + m.name, x + 18, y + ch - 19);
        }
        image(group, sheet);
      }
      const sh = A.create("SH001");
      const no = { edge: "なし", paint: "なし" };
      ok("no fill or stroke", sum(render(sh, 200, 120, no)) === 0);
      const color = render(sh, 200, 120, {
        ...no,
        paint: "グラデーション",
        direction: 0,
      });
      ok(
        "gradient",
        diff(
          color.getImageData(4, 40, 1, 1).data,
          color.getImageData(190, 40, 1, 1).data,
        ) > 0,
      );
      const frame = A.create("DC001"),
        card = A.create("DC157");
      const style = {
        edge: "単色",
        part: 72,
        width: 3,
        pad: 14,
        repeat: false,
      };
      const a = render(frame, 304, 504, style),
        b = render(frame, 504, 304, style);
      const corner = (g) => g.getImageData(0, 0, 95, 95).data;
      const ca = corner(a),
        cb = corner(b);
      log.cornerInk = sum(a, 0, 0, 95, 95);
      log.cornerAlpha = ca.reduce(
        (n, v, i) => (i % 4 === 3 ? n + Math.abs(v - cb[i]) : n),
        0,
      );
      console.log(log.cornerAlpha, sum(a, 0, 0, 95, 95));
      ok(
        "corner invariance",
        log.cornerAlpha < sum(a, 0, 0, 95, 95) * 0.005 &&
          O.cornerSize({ ...frame.decor, ...style }, 304, 504) ===
            O.cornerSize({ ...frame.decor, ...style }, 504, 304),
      );
      const thickness = (g, x) => sum(g, x, 0, 1, 20);
      ok(
        "independence",
        thickness(a, 152) === thickness(b, 252) &&
          thickness(a, 152) ===
            thickness(render(frame, 304, 504, { ...style, part: 105 }), 152) &&
          thickness(a, 152) <
            thickness(render(frame, 304, 504, { ...style, width: 6 }), 152),
      );
      ok("clamp", O.cornerSize({ ...frame.decor, ...style }, 60, 64) === 16);
      const c = render(A.create("DC021"), 380, 300, {
        corners: [true, false, false, false],
      });
      ok(
        "individual",
        sum(c, 0, 0, 150, 150) > 0 &&
          sum(c, 190, 0, 190, 300) === 0 &&
          sum(c, 0, 150, 190, 150) === 0,
      );
      const rule = A.create("DC041"),
        r1 = render(rule, 400, 96, style),
        r2 = render(rule, 612, 96, style);
      ok(
        "rule center and ends",
        !diff(
          r1.getImageData(160, 0, 80, 96).data,
          r2.getImageData(266, 0, 80, 96).data,
        ) &&
          !diff(corner(r1), corner(r2)) &&
          sum(r1, 170, 23, 60, 50) > 0 &&
          sum(r1, 0, 23, 60, 50) > 0,
      );
      const compare = canvas(900, 564, "#182639");
      compare.drawImage(a.canvas, 28, 28);
      compare.drawImage(b.canvas, 368, 28);
      compare.drawImage(r1.canvas, 420, 362);
      compare.drawImage(render(rule, 504, 96, style).canvas, 368, 440);
      image("stretch", compare);
      for (const id of ["DC057", "DC087", "DC091"]) {
        const l = A.create(id);
        ok(
          "editable " + id,
          diff(bytes(render(l)), bytes(render({ ...l, text: "Z" }))) > 100,
        );
      }
      const pat = A.create("DC163"),
        tile = render(pat, 400, 400, { direction: 27 });
      ok("opaque seam", sum(tile) === 400 * 400 * 255);
      ok(
        "period",
        !diff(
          bytes(tile),
          bytes(render(pat, 400, 400, { direction: 27, ox: 88, oy: 88 })),
        ),
      );
      const short = F.frame(card),
        long = F.frame({
          ...card,
          text: "湖のほとりで、また会おう。".repeat(9),
        });
      ok(
        "card top",
        long.h > short.h &&
          Math.abs(long.y - long.h / 2 - (short.y - short.h / 2)) < 0.001,
      );
      log.heights = [short.h, long.h];
      const raw =
        '<svg viewBox="0 0 50 50"><g fill="#abc"><circle cx="25" cy="25" r="18"/></g></svg>';
      const u = A.create("USER", undefined, "svg_test");
      ok(
        "svg",
        sum(render(u, 100, 100, {}, { art: [{ id: "svg_test", raw }] })) >
          200000,
      );
      for (const str of [
        "<script/>",
        "<foreignObject/>",
        '<rect onload="x"/>',
        '<image href="https://example.org"/>',
        "<style/>",
        '<path d="M1 2" fill="url(#a)"/>',
        '<use href="javascript:x"/>',
        '<g style="color:red"/>',
        "<text/>",
        "<!DOCTYPE svg>",
        "&amp;",
        "<g>".repeat(20),
        "<circle/>".repeat(16001),
        "<g></svg>",
        '<path d="M0 0 C1"/>',
        "<g>".repeat(60000),
      ]) {
        let threw = false;
        try {
          V.parseSVG(raw.replace("</svg>", str + "</svg>"));
        } catch {
          threw = true;
        }
        if (!threw) throw Error(str.slice(0, 80));
        log.rejected = (log.rejected || 0) + 1;
      }
      console.log("draw ok");
      const s = M.initialState(M.blank()),
        p = s.project,
        pg = M.current(s);
      const t = M.makeLayer("text", "連動試験", {
        text: "星空",
        x: 348,
        y: 190,
        w: 250,
        h: 64,
        fontSize: 38,
        rich: { ...T.defaults(), fit: "自動拡張" },
      });
      C.insert(s, t);
      const f = A.add(s, "DC002");
      f.decor = { ...f.decor, target: t.id, margin: 47, part: 40, pad: 6 };
      L.syncLinks(pg);
      const before = f.h;
      const flow = canvas(760, 566, "#1b3144");
      function drawLink(x) {
        const g = canvas(360, 540);
        const text = F.frame(t);
        g.translate(180 - f.x, 32 - f.y + f.h / 2);
        g.save();
        g.translate(f.x, f.y);
        G.drawDecor(g, f, p, new Map());
        g.restore();
        g.translate(text.x, text.y);
        g.fillStyle = "#f5ede0";
        return import(location.pathname + "src/editor/type/draw.ts").then(
          (v) => {
            v.drawText(g, text);
            flow.drawImage(g.canvas, x, 0);
          },
        );
      }
      await drawLink(10);
      t.text =
        "星空の下で\n一人の旅人が\n扉を開いた。\n夜はまだ、\n終わらない。";
      L.syncLinks(pg);
      await drawLink(390);
      image("follow", flow);
      ok("text follow", f.h > before && f.h === F.frame(t).h + 94);
      t.rich.vertical = true;
      L.syncLinks(pg);
      ok("vertical", f.w === F.frame(t).w + 94);
      t.rich.vertical = false;
      t.text = "湖";
      L.syncLinks(pg);
      ok("shrink", f.h === before);
      s.selection = [t.id, f.id];
      C.group(s);
      const group = C.selected(s)[0];
      group.angle = 29;
      group.x += 60;
      L.syncLinks(pg);
      ok("group", Math.abs(f.x - t.x) < 0.001 && Math.abs(f.y - t.y) < 0.001);
      C.duplicate(s);
      const clone = C.selected(s)[0];
      ok(
        "remap",
        clone.children[1].decor.target === clone.children[0].id &&
          clone.children[0].id !== t.id,
      );
      C.ungroup(s);
      L.syncLinks(pg);
      M.verifyProject(p);
      const [one, two] = C.selected(s);
      s.selection = [one.id];
      C.drop(s);
      ok("missing", L.missingLinks(pg).length === 1);
      const keep = two.x;
      L.detachMissing(pg, false);
      ok("detach", !two.decor.target && two.x === keep);
      const a1 = A.add(s, "SH002"),
        a2 = A.add(s, "SH003");
      a1.decor = { ...a1.decor, target: a2.id };
      a2.decor = { ...a2.decor, target: a1.id };
      let rejected = false;
      try {
        M.verifyProject(p);
      } catch {
        rejected = true;
      }
      ok("cycles", rejected && L.missingLinks(pg).length === 2);
      L.detachMissing(pg, true);
      M.verifyProject(p);
      s.selection = [group.id];
      A.saveSet(s, "試験");
      A.reuse(s, 0);
      ok("set", !C.selected(s)[0].decor.target);
      C.newBlock(s);
      const block = pg.blocks.at(-1);
      block.mode = "auto";
      const base = A.add(s, "SH001"),
        deco = A.add(s, "DC001");
      deco.decor = { ...deco.decor, target: block.id };
      base.y = 955;
      L.syncLinks(pg);
      const bh = deco.h;
      base.y += 150;
      L.syncLinks(pg);
      ok("block", deco.h === bh + 150);
      deco.decor.target = "page";
      pg.width = 1008;
      L.syncLinks(pg);
      ok("page", deco.w === 1008);
      M.verifyProject(p);
      const FX = await import(location.pathname + "src/editor/fx/actions.ts");
      const ms = M.initialState(M.blank()),
        mp = M.current(ms);
      const plate = A.add(ms, "SH001");
      plate.w = 640;
      plate.h = 900;
      plate.decor = { ...plate.decor, paint: "市松", part: 26 };
      const petals = FX.add(ms, "FX001");
      const mixed = () => {
        const g = canvas(400, 560);
        R.paint(g.canvas, ms.project, mp, new Map(), 400, 560);
        return bytes(g);
      };
      const front = mixed();
      mp.order.reverse();
      ok("effect order", diff(front, mixed()) > 100);
      const glass = M.makeLayer("text", "硝子", {
        text: "湖",
        x: 400,
        y: 560,
        w: 400,
        h: 180,
        rich: { ...T.defaults(), plate: "すりガラス" },
      });
      C.insert(ms, glass);
      const frosted = mixed();
      glass.rich.plate = "半透明帯";
      ok("glass over pattern", diff(frosted, mixed()) > 1000);
      for (const [i, set] of D.presets.entries()) {
        const demo = M.initialState(M.blank());
        A.placeSet(demo, i, true);
        M.verifyProject(demo.project);
        const items = M.current(demo).layers;
        ok(
          set.name,
          items.map((l) => l.decor.id).join() === set.ids.join() &&
            items.every((l) => l.decor.ink === demo.project.theme.ink),
        );
      }
      const combo = render(sh, 208, 160, {
        shade: 10,
        glow: 14,
        blur: 2,
        fillOpacity: 45,
      });
      ok("stack", sum(combo) > 0 && sum(combo, 104, 80, 1, 1) < 255);
      const { session: ex, lib } = await S.sample(),
        proj = ex.project,
        page = M.current(ex);
      const pic = page.layers[0],
        q = A.add(ex, "DC001");
      q.decor = {
        ...q.decor,
        target: pic.id,
        margin: -22,
        part: 124,
        width: 3,
      };
      pic.x -= 50;
      pic.w -= 100;
      L.syncLinks(page);
      ok("image", q.w === pic.w - 44 && q.x === pic.x);
      pic.x += 50;
      pic.w += 100;
      L.syncLinks(page);
      const ornament = A.add(ex, "DC042");
      ornament.y = 390;
      ornament.w = 380;
      const badge = A.add(ex, "DC087");
      badge.x = 673;
      badge.y = 952;
      badge.w = badge.h = 148;
      badge.text = "M";
      const cover = canvas(800, 1120);
      R.paint(cover.canvas, proj, page, lib, 800, 1120);
      image("cover", cover);
      pic.locked = false;
      A.mask(ex, A.create("SH011"), pic.id);
      ok("mask", pic.photo.mask.vector.shape === "ハート");
      M.verifyProject(proj);
      const mask = canvas(800, 1120);
      R.paint(mask.canvas, proj, page, lib, 800, 1120, true);
      console.log(sum(mask, 130, 912, 8, 8), sum(mask, 400, 560, 8, 8));
      ok(
        "clip",
        sum(mask, 130, 912, 8, 8) === 0 && sum(mask, 400, 560, 8, 8) > 0,
      );
      image("mask", mask);
      const speech = A.add(ex, "DC159");
      speech.y = 707;
      const pngs = {};
      for (const [k, alpha] of [
        [1, false],
        [1, true],
        [2, true],
        [3, true],
      ]) {
        const w = k * 800,
          h = k * 1120;
        const expected = canvas(w, h),
          actual = canvas(w, h);
        R.paint(expected.canvas, proj, page, lib, w, h, alpha);
        const a = bytes(expected);
        R.paint(expected.canvas, proj, page, lib, w, h, alpha);
        const repeat = diff(a, bytes(expected));
        const start = performance.now();
        const file = await R.exportPNG(
          proj,
          page,
          lib,
          w,
          h,
          alpha,
          "伸縮",
          () => true,
        );
        const ms = performance.now() - start;
        const img = new Image();
        img.src = URL.createObjectURL(file);
        await img.decode();
        actual.drawImage(img, 0, 0);
        URL.revokeObjectURL(img.src);
        const b = bytes(actual);
        let da = 0,
          pre = 0,
          mismatch = 0;
        for (let i = 0; i < a.length; i += 4) {
          const u = a[i + 3],
            v = b[i + 3];
          da = Math.max(da, Math.abs(u - v));
          for (let j = i; j < i + 3; j++) {
            const z = Math.abs(a[j] * u - b[j] * v) / 255;
            pre = Math.max(pre, z);
            if (u !== v || z > (alpha ? 2 : 0)) {
              if (mismatch < 15 && i === j)
                console.log(
                  "pixel",
                  k,
                  ((i / 4) % w) / k,
                  Math.floor(i / 4 / w) / k,
                  u,
                  v,
                );
              mismatch++;
            }
          }
        }
        pngs[(alpha ? "alpha" : "normal") + k] = {
          w,
          h,
          ms,
          bytes: file.size,
          da,
          pre,
          mismatch,
          repeat,
        };
        expected.canvas.width = actual.canvas.width = 0;
      }
      log.pngs = pngs;
      return { log, pics };
    }, engine);
    log.browser = b.version();
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      dir + engine + "-decor.json",
      JSON.stringify(log, null, 2),
    );
    for (const [key, data] of Object.entries(pics))
      fs.writeFileSync(
        dir + "decor-" + key + ".png",
        Buffer.from(data, "base64"),
      );
    console.log(engine, log.pngs);
    for (const v of Object.values(log.pngs))
      assert.ok(v.mismatch === 0 && v.repeat === 0);
  } finally {
    await b.close();
  }
}
