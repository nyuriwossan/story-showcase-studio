import * as pw from "playwright";
import fs from "node:fs";
const dir = "evidence/phase9/";
fs.mkdirSync(dir, { recursive: true });
for (const engine of ["chromium", "webkit", "firefox"]) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage();
    page.on("pageerror", console.error);
    await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await page.getByLabel("文字内容", { exact: true }).waitFor();
    await page.waitForTimeout(1100);
    const result = await page.evaluate(async () => {
      const load = (n) => import(location.pathname + "src/editor/" + n + ".ts");
      const [m, v, s, o, c, p, u] = await Promise.all(
        [
          "model",
          "vault",
          "storage",
          "output",
          "commands",
          "publication",
          "bundle",
        ].map(load),
      );
      const rows = [];
      function ok(x, name) {
        if (!x) throw Error(name);
        rows.push(name);
      }
      async function reject(f, name) {
        let failed = false;
        try {
          await f();
        } catch {
          failed = true;
        }
        ok(failed, name);
      }
      const old = await (
        await fetch(
          location.pathname + "evidence/phase7/quality/comparison.zip",
        )
      ).blob();
      const migrated = await s.importWork(new File([old], "old.zip"));
      ok(migrated.lib.size > 0, "v7 ZIP");
      const work = m.blank("往復"),
        session = m.initialState(work),
        q = m.current(session);
      q.height = 960;
      for (let i = 0; i < 3; i++) {
        const l = m.makeLayer("shape", "枠", {
          x: 80,
          y: 100 + i * 300,
          w: 100,
          h: 90,
        });
        c.insert(session, l);
      }
      const lines = p.cuts(q, 0, 3, "");
      ok(lines.length === 4, "split target");
      ok(p.cuts(q, 480, 0, "").length === 4, "height");
      await reject(() => p.cuts(q, 0, 0, "100"), "unsafe cut");
      await reject(() => p.cuts(q, 80, 0, ""), "oversize");
      const long = m.blankPage("行", 400, 1200);
      const text = m.makeLayer("text", "本文", {
        x: 200,
        y: 600,
        w: 400,
        h: 1200,
        fontSize: 32,
        text: Array(15).fill("春の海").join("\n"),
        rich: (await load("type/settings")).rich.parse({ leading: 1.8 }),
      });
      long.layers.push(text);
      long.order.push(text.id);
      ok(p.cuts(long, 0, 3, "").length === 4, "paragraph row boundaries");
      const next = c.clonePage(q);
      next.width = 600;
      work.pages.push(next);
      c.normalize(session);
      const st = p.settings(work);
      st.stream.reverse();
      st.stream.splice(1, 0, { md: "**test**" });
      st.light = true;
      st.mode = "連続配置";
      ok(
        p.sequence(work)[0] === next &&
          o.guide(work, o.defaults).includes("**test**"),
        "independent order",
      );
      const hash = await o.fingerprint(work, q, o.defaults);
      q.updatedAt = m.now();
      ok(
        hash === (await o.fingerprint(work, q, o.defaults)),
        "timestamp ignored",
      );
      q.layers[0].fill = "#ff0000";
      ok(hash !== (await o.fingerprint(work, q, o.defaults)), "diff");
      for (const format of ["PNG", "透過PNG", "JPEG", "WebP"]) {
        try {
          const f = await o.output(session, q, new Map(), {
            ...o.defaults,
            format,
          });
          ok(
            f.type ===
              ({ JPEG: "image/jpeg", WebP: "image/webp" }[format] ??
                "image/png"),
            format,
          );
        } catch (e) {
          if (format !== "WebP" || !String(e).includes("指定形式")) throw e;
          rows.push("WebP unavailable, rejected");
        }
      }
      const part = await o.output(session, q, new Map(), {
        ...o.defaults,
        scope: "レイヤー",
        margin: 5,
        trim: true,
      });
      const dv = new DataView(await part.arrayBuffer());
      ok(
        dv.getUint32(16) === 110 && dv.getUint32(20) === 100,
        "trim alpha + margin",
      );
      await s.persist(migrated.session, migrated.lib, 0);
      const version = await s.persist(session, new Map(), 0, true);
      await v.write((tx) =>
        tx
          .objectStore("vault")
          .put({ kind: "ページ", name: "保存", v: version }, "sample"),
      );
      const archive = await v.backup();
      const input = await v.inspect(archive);
      ok(
        input.media.size > 0 && input.data.vault.length > 0,
        "full backup with media/library",
      );
      const count = async () => (await v.snapshot()).data.works.length,
        n = await count();
      await reject(
        () => v.apply(input, "置換", "", work.id),
        "active conflict",
      );
      await reject(
        () =>
          v.write((tx) => {
            tx.objectStore("works").clear();
            throw new DOMException("容量不足", "QuotaExceededError");
          }),
        "quota fault rollback",
      );
      ok((await count()) === n, "atomicity");
      await v.apply(input, "改名追加", "コピー", "");
      ok((await count()) === n * 2, "add with remap");
      await v.apply(input, "置換", "", "");
      ok(
        (await v.snapshot()).data.vault.some(([, e]) => e.kind === "置換前"),
        "replace point",
      );
      await v.cleanup();
      await v.inspect(await v.backup());
      ok(true, "cleanup references");
      const bytes = new Uint8Array(await archive.arrayBuffer());
      bytes[50] ^= 1;
      await reject(() => v.inspect(new Blob([bytes])), "broken zip");
      const bad = m.blank();
      bad.art = [
        {
          id: "svg_test",
          name: "危険",
          raw: '<svg xmlns="http://www.w3.org/2000/svg"><script>1</script></svg>',
        },
      ];
      await reject(() => m.verifyProject(bad), "unsafe SVG");
      const duplicate = await u.pack(
        {
          ["images/" + "a".repeat(64)]: new Uint8Array([1]),
          ["images/" + "b".repeat(64)]: new Uint8Array([2]),
        },
        "all",
      );
      const dup = new Uint8Array(await duplicate.arrayBuffer());
      for (let i = 0; i < dup.length - 64; i++)
        if (dup.slice(i, i + 64).every((n) => n === 98))
          dup.fill(97, i, i + 64);
      await reject(() => u.unpack(new Blob([dup]), true), "duplicate path");
      const raw = await u.unpack(archive, true);
      const data = JSON.parse(new TextDecoder().decode(raw["data.json"]));
      data.works[0].pageId = "unknown";
      raw["data.json"] = new TextEncoder().encode(JSON.stringify(data));
      await reject(
        async () => v.inspect(await u.pack(raw, "all")),
        "invalid page",
      );
      for (const [key, file] of Object.entries(raw))
        if (key.startsWith("images/")) {
          file[0] ^= 1;
          break;
        }
      data.works[0].pageId = data.works[0].snapshot.pages[0].id;
      raw["data.json"] = new TextEncoder().encode(JSON.stringify(data));
      await reject(
        async () => v.inspect(await u.pack(raw, "all")),
        "damaged image",
      );
      for (const [kind, offset, value] of [
        ["traversal", 30, 46],
        ["compressed", 8, 8],
        ["size", 21, 255],
      ]) {
        const d = new Uint8Array(await archive.arrayBuffer());
        d[offset] = value;
        await reject(() => v.inspect(new Blob([d])), kind);
      }
      await reject(() => s.persist(session, new Map(), 0), "stale revision");
      return rows;
    });
    console.log(engine, result);
    fs.writeFileSync(
      dir + engine + "-checks.json",
      JSON.stringify(result, null, 2),
    );
  } finally {
    await b.close();
  }
}
