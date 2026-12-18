import assert from "node:assert/strict";
import { registerHooks } from "node:module";
// TypeScript uses Vite-style extensionless relative imports.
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
import fs from "node:fs";
const { catalog, decorSchema, presets, material } =
  await import("../src/editor/decor/catalog.ts");
const spec = fs.readFileSync("docs/06_DECORATION_CATALOG.md", "utf8");
const table = [...spec.matchAll(/^\| (DC\d{3}) \| (.*?) \| (.*?) \|/gm)];
const candidates = new Map(
  table.map(([, id, category, name]) => [id, { category, name }]),
);
const shipped = catalog.filter((m) => m.id !== "USER");
const shapes = shipped.filter((m) => m.id.startsWith("SH"));
const dc = shipped.filter((m) => m.id.startsWith("DC"));
const missing = [...candidates.keys()].filter((id) => !material(id));
assert.equal(candidates.size, 180);
assert.equal(shapes.length, 21);
assert.equal(dc.length, 180);
assert.equal(missing.length, 0);
assert.equal(new Set(dc.map((m) => m.category)).size, 12);
assert.equal(new Set(catalog.map((m) => m.id)).size, catalog.length);
for (const m of shipped) {
  assert.equal(m.version, 1);
  assert.ok(
    m.tags.includes(m.name) &&
      m.parts.length &&
      m.thumbnail === "canvas:" + m.id &&
      m.license === "工房オリジナル",
  );
  assert.ok(
    m.parameters.length && m.parameters.every((k) => k in m.initial),
    m.id,
  );
  assert.equal(decorSchema.parse(m.initial).id, m.id);
  if (m.id.startsWith("DC")) {
    const c = candidates.get(m.id);
    assert.equal(m.category, c.category);
    assert.ok(m.name.includes(c.name), m.id);
  }
}
assert.equal(new Set(presets.map((p) => p.ids.slice().sort().join())).size, 30);
for (const p of presets)
  assert.ok(
    spec.includes("| " + p.name + " |") &&
      p.ids.length > 1 &&
      p.ids.every((id) => material(id) && id !== "USER"),
  );
const body = shipped.map(
  ({
    id,
    name,
    category,
    kind,
    license,
    parts,
    parameters,
    version,
    thumbnail,
    tags,
    initial,
    w,
    h,
    text,
  }) => ({
    id,
    name,
    category,
    kind,
    license,
    parts,
    parameters,
    version,
    thumbnail,
    tags,
    initial,
    w,
    h,
    text,
  }),
);
const record = {
  body,
  presets,
  missing: missing.map((id) => ({ id, ...candidates.get(id) })),
};
const location = "evidence/phase6b/materials.json";
if (process.argv.includes("--write"))
  fs.writeFileSync(location, JSON.stringify(record, null, 2) + "\n");
assert.deepEqual(JSON.parse(fs.readFileSync(location, "utf8")), record);
console.log(
  "SH 21, DC 180/180 (12 categories), 0 pending, 30 distinct presets. Catalog matches definitions and specification.",
);
const previous = JSON.parse(
  fs.readFileSync("evidence/phase5/materials.json", "utf8"),
);
for (const row of previous.body)
  assert.deepEqual(
    body.find((v) => v.id === row.id),
    row,
    row.id,
  );
assert.deepEqual(presets.slice(0, previous.presets.length), previous.presets);
console.log("All 47 original records and 4 preset definitions preserved.");
