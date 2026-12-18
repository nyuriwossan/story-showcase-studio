import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const out = "evidence/phase6c/";
fs.mkdirSync(out + "specimens", { recursive: true });
const manifest = JSON.parse(fs.readFileSync(out + "fonts.json", "utf8"));
const spec = fs.readFileSync("docs/07_FONT_TYPOGRAPHY.md", "utf8");
const names = [...spec.matchAll(/^\| (T\d+) \| (.+?) \|/gm)].map(
  (m) => m[1] + " " + m[2],
);
for (const lang of ["ja", "en"])
  assert.equal(manifest.filter((x) => x.lang === lang).length, 30);
for (const field of ["id", "family", "hash"])
  assert.equal(new Set(manifest.map((x) => x[field])).size, 60);
for (const item of manifest) {
  assert.ok(spec.includes(item.name));
  for (const [ext, expected] of [
    ["ttf", item.hash],
    ["txt", item.licenseHash],
  ]) {
    const file = fs.readFileSync("public/fonts/" + item.id + "." + ext);
    assert.equal(createHash("sha256").update(file).digest("hex"), expected);
    if (ext === "txt")
      assert.ok(file.toString().includes("SIL OPEN FONT LICENSE"));
    else assert.equal(file.length, item.bytes);
  }
}
for (const engine of (process.env.ENGINE ?? "chromium,webkit,firefox").split(
  ",",
)) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      locale: "ja-JP",
    });
    const requests = [];
    p.on("request", (r) => {
      if (r.url().endsWith(".ttf")) requests.push(r.url());
    });
    await p.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await p.getByLabel("文字内容", { exact: true }).waitFor();
    assert.equal(requests.length, 0);
    const { images, fonts, styles } = await p.evaluate(async (save) => {
      const load = (n) => import(location.pathname + "src/editor/" + n + ".ts");
      const [F, S, M, R, P, L] = await Promise.all(
        [
          "type/fonts",
          "type/settings",
          "model",
          "render",
          "type/presets",
          "type/layout",
        ].map(load),
      );
      const images = {},
        fonts = [],
        styles = [];
      const project = M.blank(),
        pg = project.pages[0];
      pg.linked = false;
      const c = document.createElement("canvas");
      function sample(id, text, rich, fill, style = false) {
        const radial = rich.path === "円形";
        const w = 640,
          h = radial ? 380 : style ? 164 : 114;
        const layer = M.makeLayer("text", id, {
          rich,
          text,
          fontSize: radial ? 38 : style ? 50 : 63,
          w: w - 60,
          h: h - 30,
          x: w / 2,
          y: h / 2,
          fill,
        });
        pg.width = w;
        pg.height = h;
        pg.layers = [layer];
        pg.order = [layer.id];
        const both = document.createElement("canvas");
        both.width = w;
        both.height = h * 2;
        const g = both.getContext("2d");
        const result = [];
        for (const [i, bg] of ["#16273b", "#f4ebd8"].entries()) {
          pg.background = bg;
          if (!style) layer.fill = i ? "#263348" : "#fff4d9";
          R.paint(c, project, pg, new Map(), w, h, false);
          const bytes = c.getContext("2d").getImageData(0, 0, w, h).data;
          let count = 0,
            hash = 1;
          for (let j = 0; j < bytes.length; j += 4) {
            const a = bytes[j] * 65536 + bytes[j + 1] * 256 + bytes[j + 2];
            if (a !== parseInt(bg.slice(1), 16)) count++;
            hash = Math.imul(hash ^ a, 16777619);
          }
          if (!count) throw Error(id + " empty");
          result.push({ count, hash });
          g.drawImage(c, 0, h * i);
        }
        if (save) images[id] = both.toDataURL("image/png").split(",")[1];
        return {
          result,
          over: L.compose(layer).over,
          path: !!L.compose(layer).path,
        };
      }
      for (const f of F.catalog.slice(2)) {
        const t = performance.now();
        await F.ensure(f.id);
        const cold = performance.now() - t;
        if (!F.available(f.id)) throw Error(f.id + " " + F.status.get(f.id));
        const u = performance.now();
        await F.ensure(f.id);
        const warm = performance.now() - u;
        const text = f.lang === "ja" ? "星降る湖の夜" : "Moonlight";
        if (
          !F.covered(f.id, text) ||
          !document.fonts.check(f.min + " 52px " + F.family(f.id), text)
        )
          throw Error(f.id + " glyphs");
        const rich = { ...S.defaults(), ja: f.id, latin: f.id, weight: f.min };
        const drawn = sample(f.id, text, rich, "#fffabc");
        fonts.push({
          ...f,
          cold,
          warm,
          resident: document.fonts.size,
          ...drawn,
        });
      }
      for (const s of P.samples) {
        const rich = S.rich.parse({ ...s.style, fit: "自動縮小", wrap: false });
        const text =
          s.id === "T20"
            ? "LUNA · STELLA · "
            : ["T07", "T08", "T13", "T18", "T19", "T28"].includes(s.id)
              ? "STELLA"
              : "星降る湖  Luna";
        const l = M.makeLayer("text", s.name, { rich, text });
        const alerts = await F.prepareFonts([l]);
        if (F.usage(l).some((u) => !F.available(u.id)))
          throw Error(s.id + " font");
        const drawn = sample(s.id, text, rich, s.fill, true);
        if (alerts.length || drawn.over)
          throw Error(
            s.id + " " + alerts.join(",") + " overflow " + drawn.over,
          );
        styles.push({ ...s, text, alerts, ...drawn });
      }
      return { images, fonts, styles };
    }, engine === "chromium");
    for (const list of [fonts, styles])
      assert.equal(
        new Set(list.map((x) => x.result[0].hash)).size,
        list.length,
      );
    assert.deepEqual(
      fonts.map((x) => x.hash),
      manifest.map((x) => x.hash),
    );
    assert.deepEqual(
      styles.map((s) => s.id + " " + s.name),
      names,
    );
    assert.equal(requests.length, 60);
    assert.ok(Math.max(...fonts.map((f) => f.resident)) <= 8);
    for (const [id, data] of Object.entries(images))
      fs.writeFileSync(
        out + "specimens/" + id + ".png",
        Buffer.from(data, "base64"),
      );
    fs.writeFileSync(
      out + engine + "-fonts.json",
      JSON.stringify(
        {
          version: b.version(),
          initialRequests: 0,
          requests: requests.length,
          fonts,
          styles,
        },
        null,
        2,
      ),
    );
    console.log(
      engine,
      fonts.length,
      styles.length,
      styles.filter((s) => s.alerts.length).map((s) => s.id),
    );
  } finally {
    await b.close();
  }
}
