import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const evidence = (name) =>
  JSON.parse(readFileSync("evidence/phase3/" + name + ".json", "utf8"));

for (const engine of ["chromium", "webkit", "firefox"]) {
  const type = evidence(engine + "-type");
  const mobile = evidence("mobile/" + engine);
  const fonts = evidence(engine + "-font-cache");
  assert.equal(type.version, mobile.version);
  assert.equal(Object.keys(type).length - 2, 53);
  assert.deepEqual(type["2x PNG decoded"], [1200, 1280]);
  assert.equal(mobile.migration.prev, mobile.migration.migrated);
  assert.deepEqual(mobile.errors, []);
  assert.deepEqual(mobile.formats, ["ttf", "otf", "woff", "woff2"]);
  assert.equal(Object.keys(mobile.sizes).length, 9);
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
  assert.equal(new Set(evidence("images/" + engine).test).size, 6);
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
    "phase-2-approved and Phase 3 image measurements agree, max reference MAE",
    Math.max(...Object.values(after.colors).map((c) => c.mae)),
  );
}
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
