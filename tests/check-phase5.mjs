import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const evidence = (name) =>
  JSON.parse(
    readFileSync(
      (process.env.EVIDENCE ?? "evidence/phase5/") + name + ".json",
      "utf8",
    ),
  );

for (const engine of ["chromium", "webkit", "firefox"]) {
  const d = evidence(engine + "-decor");
  const operation = evidence("decor-ui/" + engine + "-decor");
  assert.equal(d.SH.length, 21);
  assert.equal(d.DC.length, 26);
  assert.equal(d.rejected, 16);
  for (const key of [
    "corner invariance",
    "independence",
    "individual",
    "rule center and ends",
    "period",
    "opaque seam",
    "vertical",
    "group",
    "remap",
    "cycles",
    "missing",
    "shrink",
    "block",
    "mask",
    "clip",
    "glass over pattern",
    "stack",
    "effect order",
    "card top",
  ])
    assert.equal(d[key], true, key);
  for (const name of ["normal1", "alpha1", "alpha2", "alpha3"]) {
    const x = d.pngs[name];
    assert.equal(x.da, 0);
    assert.equal(x.mismatch, 0);
    assert.equal(x.repeat, 0);
    assert.ok(x.pre <= (name === "normal1" ? 0 : 2));
  }
  assert.equal(operation.v4.before, operation.v4.after);
  assert.ok(
    operation.resize[1] > operation.resize[0] &&
      operation.phoneLayout.min >= 44,
  );
  assert.ok(
    operation.allAssetsZip > operation.roundTrip.zip &&
      operation.art.length === 3,
  );
  assert.deepEqual(operation.errors, []);
  console.log(
    engine,
    "21 shapes + 26 ornaments, layout, v4 migration, edits, SVG, ZIP and PNG OK",
  );
  const fx = evidence(engine + "-effects"),
    ui = evidence("fx-ui/" + engine + "-effects");
  assert.equal(fx.catalog.length, 14);
  assert.deepEqual(fx.dpr, [1, 2]);
  for (const k of ["proof1", "alpha1", "alpha2", "alpha3"]) {
    assert.equal(fx[k].mismatch, 0);
    assert.equal(fx[k].a, 0);
    assert.ok(fx[k].pre <= 2);
  }
  for (const name of [
    "avoid",
    "clip",
    "blend",
    "glass",
    "reorder",
    "isolated displacement",
    "nonisolated displacement",
    "set",
    "mix",
    "ZIP",
    "JSON",
    "IDB",
    "block",
    "image",
    "detach",
    "reject reference",
    "preset refs",
    "recover after refusal",
  ])
    assert.ok(fx[name], name);
  assert.equal(ui.v3.before, ui.v3.after);
  assert.ok(
    ui.mobile.min >= 44 &&
      !ui.mobile.overflow &&
      ui.setAndUpload &&
      ui.roundTrip.zip > ui.roundTrip.json,
  );
  assert.deepEqual(ui.errors, []);
  console.log(engine, "effects, masks, blend, data, migration, UI and PNG OK");
  const type = evidence(engine + "-type");

  const updated = evidence(engine + "-after");
  const ime = evidence(engine + "-keyboard");
  assert.ok(updated.layout.endsWith("1列"));
  assert.ok(updated.v.dy > 4 * updated.v.dx && updated.h.dx > 4 * updated.h.dy);
  assert.ok(
    updated.handles.length === 8 &&
      updated.handles.every(([w, h]) => w === 44 && h === 44),
  );
  assert.deepEqual(updated.png, updated.final);
  assert.deepEqual(updated.roundtrip, ["json", "zip"]);
  assert.equal(updated.pinch.zoom, "100%");
  assert.ok(parseFloat(updated.camera) > 120);
  assert.ok(updated.pinch.after[3] > updated.bottom[3]);
  assert.ok(
    updated.edge[0] > updated.corner[0] && updated.bottom[1] < updated.edge[1],
  );
  assert.deepEqual(updated.bottom.slice(2), updated.corner.slice(2));
  assert.equal(ime.caret, 4);
  assert.equal(ime.top, ime.after);
  assert.ok(ime.selection.endsWith("星の海") && ime.direction === "縦書き");
  const lang = evidence(engine + "-language");
  assert.equal(lang.length, 2);
  assert.ok(
    lang.every((r) => r.lang === "ja" && !r.changes && !r.alpha && r.pre <= 2),
  );
  console.log(
    engine,
    "text pixel bounds",
    updated.h.dx,
    updated.h.dy,
    "horizontal",
    updated.v.dx,
    updated.v.dy,
    "vertical. Handles, pinch, keyboard, PNG and round trips OK",
  );
  const mobile = evidence("mobile/" + engine);
  const fonts = evidence(engine + "-font-cache");
  assert.equal(type.version, mobile.version);
  assert.equal(Object.keys(type).length - 2, 53);
  assert.deepEqual(type["2x PNG decoded"], [1200, 1280]);
  assert.equal(mobile.migration.prev, mobile.migration.migrated);
  assert.deepEqual(mobile.errors, []);
  assert.deepEqual(mobile.formats, ["ttf", "otf", "woff", "woff2"]);
  assert.equal(Object.keys(mobile.sizes).length, 10);
  for (const size of Object.values(mobile.sizes)) {
    assert.ok(size.min >= 44 && size.overflow === 0);
  }
  assert.deepEqual(fonts.errors, []);
  assert.ok(
    fonts.reloadedWithoutTTFRequest &&
      fonts.favoritesAndHistory &&
      fonts.invalidFileRejected,
  );
  assert.equal(
    new Set(evidence("editor/" + engine).passed.map((t) => t.id)).size,
    13,
  );
  assert.equal(new Set(evidence("images-ui/" + engine).test).size, 6);
  assert.equal(evidence("photo/" + engine + "-photo").identity.max, 0);
  console.log(
    engine,
    type.version,
    "typography, UI, migration, fonts, image evidence OK",
  );
}
for (const engine of ["chromium", "webkit"]) {
  const { before, after } = evidence("compare/" + engine);
  const measures = (record) =>
    record.probes.map(({ ms, mem, ...values }) => values);
  assert.equal(before.hash, after.hash);
  assert.equal(before.probes.length, 6);
  assert.deepEqual(measures(before), measures(after));
  assert.equal(Object.keys(before.colors).length, 6);
  assert.deepEqual(before.colors, after.colors);
  console.log(
    engine,
    "phase-2-approved and Phase 5 image measurements agree, max reference MAE",
    Math.max(...Object.values(after.colors).map((c) => c.mae)),
  );
}
if (process.env.LOCAL_ONLY) process.exit(0);
const decor = evidence("pages/webkit-decor");
assert.ok(
  decor.allAssetsZip &&
    decor.base.startsWith("https") &&
    decor.resize[1] > decor.resize[0],
);
assert.deepEqual(decor.errors, []);
const live = evidence("pages/webkit-effects");
assert.ok(live.setAndUpload && live.base.startsWith("https"));
assert.deepEqual(live.errors, []);
const { sha256 } = evidence("pages/files");
assert.equal(Object.keys(sha256).length, 35);
for (const [name, hash] of Object.entries(sha256)) {
  assert.equal(
    createHash("sha256")
      .update(readFileSync("staging-dist/" + name))
      .digest("hex"),
    hash,
    name,
  );
}
console.log("35 local build files match the recorded Pages hashes");
