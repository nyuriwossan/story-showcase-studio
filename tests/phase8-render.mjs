import assert from "node:assert/strict";
import * as pw from "playwright";
import fs from "node:fs";
const out = "evidence/phase8/output/";
fs.mkdirSync(out, { recursive: true });
for (const engine of ["chromium", "webkit", "firefox"]) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage();
    await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await page.getByLabel("文字内容", { exact: true }).waitFor();
    const result = await page.evaluate(async () => {
      const load = (n) => import(location.pathname + "src/editor/" + n + ".ts");
      const [m, p, o, c, s] = await Promise.all(
        ["model", "publication", "output", "commands", "storage"].map(load),
      );
      const project = m.blank("潮の満ちる町"),
        session = m.initialState(project),
        q = m.current(session);
      const pub = (project.publication.station = p.settings(project));
      pub.mode = "連続配置";
      pub.line = true;
      pub.light = true;
      pub.numbers = true;
      pub.color = "#96e8dc";
      project.theme.background = "#101d38";
      const lib = new Map(),
        files = {},
        tests = [];
      function ok(v, k) {
        if (!v) throw Error(k);
        tests.push(k);
      }
      async function render(page, label, options = {}) {
        const f = await o.output(session, page, lib, {
          ...o.defaults,
          ...options,
        });
        const c = document.createElement("canvas"),
          img = new Image();
        img.src = URL.createObjectURL(f);
        await img.decode();
        c.width = img.width;
        c.height = img.height;
        c.getContext("2d").drawImage(img, 0, 0);
        URL.revokeObjectURL(img.src);
        files[label] = c.toDataURL().split(",")[1];
        return c;
      }
      Object.assign(q, { width: 540, height: 400 });
      function text(t, y, size, fill = "#f2f2df") {
        return m.makeLayer("text", t, {
          text: t,
          x: q.width / 2,
          y,
          w: q.width - 100,
          h: size * 1.4,
          fontSize: size,
          fill,
        });
      }
      c.insert(session, text("N I G H T   T I D E", 90, 16, "#96e8dc"));
      c.insert(session, text("潮の満ちる町", 184, 55));
      c.insert(session, text("海が星を映すたび、あの夏へ戻る。", 264, 18));
      const t = m.blankPage("章", 810, 560);
      project.pages.push(t);
      c.normalize(session);
      c.focus(session, t.id);
      for (const [i, line] of [
        "第一章　夜の郵便局",
        "午前二時。誰もいないはずの窓口で、",
        "古い呼び鈴が小さく鳴った。",
      ].entries())
        c.insert(
          session,
          m.makeLayer("text", "本文", {
            text: line,
            x: 405,
            y: [152, 280, 340][i],
            w: 690,
            h: 64,
            fontSize: i ? 32 : 50,
            fill: i ? "#f2f2df" : "#96e8dc",
          }),
        );
      const first = await render(q, "continuous-1");
      const second = await render(t, "continuous-2");
      ok(first.width === 540 && second.width === 810, "different widths");
      t.fadeTop = 80;
      t.fadeBottom = 140;
      const faded = await render(t, "fade");
      ok(
        faded.getContext("2d").getImageData(300, 0, 1, 1).data[3] < 5,
        "edge fade",
      );
      c.focus(session, q.id);
      session.selection = q.layers.slice(1).map((l) => l.id);
      c.group(session);
      const group = await render(q, "group", {
        scope: "グループ",
        margin: 8,
        trim: true,
      });
      ok(group.width < 540 && group.height < 400, "group alpha trim");
      c.newBlock(session);
      c.insert(
        session,
        m.makeLayer("shape", "試験", {
          x: 150,
          y: 100,
          w: 200,
          h: 90,
          fill: "#ff0044",
        }),
      );
      const block = await render(q, "block", { scope: "ブロック", trim: true });
      ok(block.width === 200 && block.height === 90, "single block");
      const r = await render(q, "region", {
        scope: "範囲",
        rect: "120,80,120,65",
        ratio: "1:1",
      });
      ok(r.width === 120 && r.height === 120, "region aspect");
      const jpeg = await render(q, "matte", {
        format: "JPEG",
        scope: "ブロック",
        matte: "#ff0000",
      });
      ok(
        jpeg.getContext("2d").getImageData(4, 4, 1, 1).data[0] > 250,
        "jpeg matte",
      );
      q.layers.push(
        m.makeLayer("text", "警告", {
          x: -8,
          y: 22,
          w: 300,
          h: 18,
          fontSize: 5,
          fill: "#101d38",
        }),
      );
      q.order.push(q.layers.at(-1).id);
      const notes = await o.check(project, q, lib, p.zeta, 300, 12);
      for (const k of ["推定", "はみ出し", "コントラスト"])
        ok(
          notes.some((x) => x.message.includes(k)),
          k,
        );
      const original = project.pages.map((q) => q.id);
      project.pages.reverse();
      c.normalize(session);
      ok(
        p
          .sequence(project)
          .map((q) => q.id)
          .join() === original.join(),
        "editor reorder independent",
      );
      t.skip = true;
      ok(p.sequence(project).length === 1, "exclusion");
      t.skip = false;
      const zip = await s.archive(project, lib);
      const back = (await s.importWork(new File([zip], "new.zip"))).session
        .project;
      return {
        files,
        tests,
        original: project.publication,
        back: back.publication,
      };
    });
    assert.deepEqual(result.back, result.original);
    result.tests.push("publication ZIP");
    for (const [k, bytes] of Object.entries(result.files))
      fs.writeFileSync(
        out + engine + "-" + k + ".png",
        Buffer.from(bytes, "base64"),
      );
    fs.writeFileSync(
      out + engine + ".json",
      JSON.stringify(result.tests, null, 2),
    );
    console.log(engine, result.tests);
  } finally {
    await b.close();
  }
}
