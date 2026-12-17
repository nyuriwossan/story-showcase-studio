import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const evidence = (name) =>
  JSON.parse(
    readFileSync(
      (process.env.EVIDENCE ?? "evidence/phase6a/") + name + ".json",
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
  assert.equal(operation.v5.before, operation.v5.after);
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
    "21 shapes + 26 ornaments, layout, v5 migration, edits, SVG, ZIP and PNG OK",
  );
  const fx = evidence(engine + "-effects"),
    ui = evidence("fx-ui/" + engine + "-effects");
  assert.equal(fx.catalog.length, 100);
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

  assert.ok(type.lazy);
  const m = evidence("masks/" + engine);
  assert.ok(m.ok && m.frame.width > 200 && m.masks.length === 4);
  assert.equal(evidence("photo/" + engine + "-photo").identity.max, 0);
  const g = evidence(engine + "-gallery");
  assert.equal(g.data.length, 100);
  assert.deepEqual(
    Object.values(Object.groupBy(g.data, (v) => v.category)).map(
      (v) => v.length,
    ),
    [10, 9, 10, 7, 5, 7, 9, 6, 8, 9, 7, 7, 6],
  );
  assert.equal(g.sets.length, 20);
  assert.equal(new Set(g.data.map((v) => v.hash)).size, 100);
  assert.equal(evidence(engine + "-perf").rows.length, 24);
  console.log(
    engine,
    "100 materials, 20 sets, masks, photo identity, timing OK",
  );
}
if (process.env.LOCAL_ONLY) process.exit(0);
assert.ok(evidence("pages-masks/chromium").ok);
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
