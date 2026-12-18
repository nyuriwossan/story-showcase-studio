import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";

const evidence = (name) =>
  JSON.parse(
    readFileSync(
      (process.env.EVIDENCE ?? "evidence/phase6c/") + name + ".json",
      "utf8",
    ),
  );

const gallery = readdirSync(
  (process.env.EVIDENCE ?? "evidence/phase6c/") + "gallery",
).sort();
const names = [
  ...Array.from(
    { length: 180 },
    (_, i) => "DC" + String(i + 1).padStart(3, "0") + ".jpg",
  ),
  ...Array.from({ length: 30 }, (_, i) => "set" + i + ".jpg"),
].sort();
assert.deepEqual(gallery, names);
assert.deepEqual(
  [
    ...readFileSync("docs/PHASE_6B_CATALOG.md", "utf8").matchAll(
      /gallery\/([^()]+\.jpg)/g,
    ),
  ]
    .map((m) => m[1])
    .sort(),
  names,
);
console.log("180 material and 30 set images correspond to catalog links.");
for (const engine of ["chromium", "webkit", "firefox"]) {
  const fonts = evidence(engine + "-fonts");
  assert.equal(fonts.initialRequests, 0);
  assert.equal(fonts.requests, 60);
  assert.equal(fonts.fonts.length, 60);
  assert.equal(fonts.styles.length, 30);
  for (const set of [fonts.fonts, fonts.styles]) {
    assert.equal(new Set(set.map((x) => x.result[0].hash)).size, set.length);
    for (const item of set) {
      assert.ok(item.result.every((r) => r.count > 0));
      assert.equal(item.over, false);
      assert.ok(!item.alerts?.length);
      if (engine === "chromium")
        assert.ok(
          readFileSync("evidence/phase6c/specimens/" + item.id + ".png")
            .length > 1000,
        );
    }
  }
  const links = evidence(engine + "-links");
  assert.ok(
    links.blocked &&
      links.rows.length === 12 &&
      links.rows.every((r) => r.da === 0 && r.pre <= (r.alpha ? 2 : 0)),
  );
  const panel = evidence("panel/" + engine);
  assert.ok(panel.ok && panel.retry && panel.cache && panel.sizes.length === 5);
  assert.deepEqual(panel.errors, []);
  const ime = evidence("ime/" + engine);
  assert.ok(
    ime.simulatedIME.undoRedo && ime.styled && ime.local && ime.restore,
  );
  assert.deepEqual(ime.errors, []);
  console.log(
    engine,
    "60 faces, 30 styles, mixed typography, IME simulation, fold, cache, retry and PNG OK",
  );
  const art = evidence(engine + "-art").log;
  assert.equal(art.length, 210);
  assert.equal(new Set(art.map((r) => r.base.hash)).size, 210);
  for (const [i, r] of art.entries()) {
    if (i < 180) assert.equal(r.id, "DC" + String(i + 1).padStart(3, "0"));
    for (const name of i < 180
      ? ["base", "pale", "wide", "tall", "small"]
      : ["base", "pale"])
      assert.ok(r[name].count > 0);
  }
  const trial = evidence("trial/" + engine);
  const scroll = evidence("trial/" + engine + "-scroll");
  assert.ok(scroll.before.every((n) => n > 0));
  for (const name of ["added", "back", "cancelled"])
    assert.deepEqual(scroll[name], scroll.before);
  assert.ok(trial.clean && trial.ok && trial.switchMs.length === 6);
  assert.equal(trial.preview, trial.committed);
  assert.ok(
    trial.preview?.length === 64 &&
      trial.sizes.length === 5 &&
      trial.sizes.every((r) => r.bounds.low >= 44),
  );
  assert.deepEqual(trial.errors, []);
  console.log(
    engine,
    "180 decorations & 30 sets, trial isolation, replacement, preview equality, mobile navigation OK",
  );
  const d = evidence(engine + "-decor");
  const operation = evidence("decor-ui/" + engine + "-decor");
  assert.equal(d.SH.length, 21);
  assert.equal(d.DC.length, 180);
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
  assert.equal(operation.v6b.before, operation.v6b.after);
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
    "21 shapes + 180 ornaments, layout, v6b migration, edits, SVG, ZIP and PNG OK",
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
assert.ok(evidence("live/chromium").ok);
assert.ok(evidence("live-panel/chromium").ok);
assert.deepEqual(
  evidence("pages/before-6b").sha256,
  evidence("pages/after-6b").sha256,
);
console.log("Phase 6B: 35 HTTPS files unchanged before and after deployment");
const live = evidence("pages/webkit-effects");
assert.ok(live.setAndUpload && live.base.startsWith("https"));
assert.deepEqual(live.errors, []);
const { sha256 } = evidence("pages/files");
assert.equal(Object.keys(sha256).length, 139);
for (const [name, hash] of Object.entries(sha256)) {
  assert.equal(
    createHash("sha256")
      .update(readFileSync("staging-dist/" + name))
      .digest("hex"),
    hash,
    name,
  );
}
console.log("139 local build files match the recorded Pages hashes");
