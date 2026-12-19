import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { create } from "fontkit";
registerHooks({
  resolve(id, ctx, next) {
    return next(
      id.startsWith(".") && !id.endsWith(".ts") && !id.endsWith(".js")
        ? id + ".ts"
        : id,
      ctx,
    );
  },
});
const [fx, dc, styles, t, l, f] = await Promise.all(
  [
    "fx/catalog",
    "decor/catalog",
    "type/presets",
    "design/themes",
    "design/layouts",
    "type/faces",
  ].map((n) => import("../src/editor/" + n + ".ts")),
);
const known = JSON.parse(
  fs.readFileSync("evidence/phase6c/fonts.json", "utf8"),
);
const fonts = f.default.map((x) => {
  const row = known.find((y) => x.id === y.id),
    path = "staging-dist/fonts/" + x.id;
  const data = fs.readFileSync(path + ".ttf");
  const hash = (d) => createHash("sha256").update(d).digest("hex");
  assert.equal(hash(data), row.hash);
  assert.equal(x.hash, row.hash);
  assert.equal(hash(fs.readFileSync(path + ".txt")), row.licenseHash);
  const font = create(data);
  const glyph = font.glyphForCodePoint(
    (x.lang === "ja" ? "月" : "A").codePointAt(0),
  );
  assert.ok(glyph.id && glyph.path.commands.length);
  return {
    id: x.id,
    hash: x.hash,
    licenseHash: row.licenseHash,
    lang: x.lang,
    outline: glyph.path.commands.length,
  };
});
for (const x of styles.samples)
  for (const id of [x.style.ja, x.style.latin])
    assert.ok(
      ["serif", "sans-serif"].includes(id) || fonts.some((y) => y.id === id),
    );
const effects = fx.catalog.filter((x) => x.id !== "user");
for (const preset of fx.presets)
  assert.ok(preset.ids.every((id) => effects.some((x) => x.id === id)));
for (const x of effects) fx.effectSchema.parse(x.initial);
const unique = (a) => new Set(a.map((x) => JSON.stringify(x))).size;
const counts = [
  unique(effects),
  unique(fx.presets),
  unique(dc.catalog.filter((x) => x.id.startsWith("DC"))),
  unique(dc.presets),
  unique(dc.catalog.filter((x) => x.id.startsWith("SH"))),
  ...["ja", "en"].map((lang) => fonts.filter((x) => x.lang === lang).length),
  unique(styles.samples),
  unique(t.themes),
  unique(l.layouts),
  unique(l.sets),
];
assert.deepEqual(counts, [100, 20, 180, 30, 21, 30, 30, 30, 43, 98, 10]);
const files = fs
  .readdirSync("staging-dist", { recursive: true })
  .map((x) => fs.statSync("staging-dist/" + x))
  .filter((x) => x.isFile())
  .map((x) => x.size);
const bytes = files.reduce((a, b) => a + b);
console.log({ counts, bytes, files: files.length, max: Math.max(...files) });
fs.writeFileSync(
  "evidence/phase9/assets.json",
  JSON.stringify(
    { counts, bytes, files: files.length, max: Math.max(...files), fonts },
    null,
    2,
  ),
);
