import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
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
const { themes } = await import("../src/editor/design/themes.ts");
const { layouts, sets } = await import("../src/editor/design/layouts.ts");
const { build, empty, applyTheme, arrange, synchronize, fillVacancy } =
  await import("../src/editor/design/engine.ts");
const { share, recipe, kinds } =
  await import("../src/editor/design/sharing.ts");
const M = await import("../src/editor/model.ts");
const { clonePage } = await import("../src/editor/commands.ts");
const hash = "a".repeat(64),
  id = "img_" + hash;
const media = new Map([
  [
    id,
    {
      asset: {
        ...M.identity(),
        hash,
        id,
        name: "SECRET.png",
        bytes: 300,
        mime: "image/png",
        width: 640,
        height: 640,
      },
    },
  ],
]);
const b = {
  title: "SECRET",
  intro: "SECRET STORY",
  cast: [{ name: "SECRET", fields: ["SECRET"], quote: "SECRET", portrait: id }],
};
const create = (i = 0) =>
  build(720, 960, "#151516", false, b, [layouts[i]], themes[27].values, media);
test("43 independent themes x 98 structures, verified including every role and asset", () => {
  assert.equal(
    new Set(
      themes.map((t) =>
        JSON.stringify([
          t.values.title,
          t.values.frame,
          t.values.fx,
          t.values.rule,
          t.values.style,
        ]),
      ),
    ).size,
    43,
  );
  assert.equal(new Set(layouts.map((l) => JSON.stringify(l.plan))).size, 98);
  for (const t of themes)
    for (const l of layouts) {
      const p = build(
        720,
        960,
        t.values.bg,
        false,
        empty,
        [l],
        t.values,
        media,
      );
      const q = p.pages[0];
      for (const v of q.layers)
        if (v.slot !== undefined)
          assert.equal(v.mark.role, q.grid.slots[v.slot].r);
    }
  assert.equal(sets.length, 10);
  for (const [, ids] of sets) assert(ids.every((i) => layouts[i - 1]));
});
test("all six design formats project only explicit fields, reject external data", () => {
  const p = create(26),
    q = p.pages[0];
  q.blocks.push({
    ...M.identity(),
    name: "SECRET",
    height: 100,
    mode: "auto",
    layers: [M.makeLayer("text", "SECRET", { text: "SECRET" })],
  });
  for (const kind of kinds) {
    const data = share(kind, p, q, null);
    assert.doesNotMatch(JSON.stringify(data), /SECRET|img_|local_|svg_/);
    assert.throws(() => recipe.parse({ ...data, thumbnail: "secret" }));
    assert.throws(() =>
      recipe.parse({
        ...data,
        theme: { ...themes[0].values, title: "local_secret" },
      }),
    );
  }
});
test("role recovery, individual pin, partial palette, ownership and independent clone", () => {
  const p = create(),
    q = p.pages[0],
    l = q.layers.find((v) => v.type === "text");
  const user = M.makeLayer("shape", "user");
  q.layers.push(user);
  q.order.push(user.id);
  const before = structuredClone(l);
  q.pins = ["書体"];
  applyTheme(q, themes[3].values, ["書体", "配色"]);
  assert.equal(l.rich.ja, before.rich.ja);
  assert.notEqual(l.fill, before.fill);
  l.mark.fixed = true;
  const fixed = structuredClone(l);
  applyTheme(q, themes[9].values);
  assert.deepEqual(l, fixed);
  l.mark.fixed = false;
  arrange(q, layouts[88].plan, b);
  assert(l.mark.parked && !l.visible);
  arrange(q, layouts[0].plan, b);
  assert(l.visible && l.text === "SECRET");
  assert(q.layers.includes(user));
  const copy = clonePage(q);
  copy.grid.slots[0].x = 40;
  assert.notEqual(copy.grid.slots[0].x, q.grid.slots[0].x);
  M.verifyProject(p);
});
test("ordered character fields, shared references and deliberate direct overrides", () => {
  const p = create(26),
    q = p.pages[0],
    profile = q.layers.find((l) => l.mark?.role === "人");
  const c = structuredClone(b);
  c.cast[0].fields = ["B", "A"];
  synchronize(p, c);
  assert.equal(profile.text, "B\nA");
  profile.text = "override";
  synchronize(p, b);
  assert.equal(profile.text, "override");
  assert.equal(q.layers.find((l) => l.type === "image").assetId, id);
  M.verifyProject(p);
});
test("manual image insert fills missing role, long text retained", () => {
  const p = build(
    720,
    960,
    "#ffffff",
    false,
    { ...empty, intro: "物語".repeat(900) },
    [layouts[18]],
    themes[2].values,
    new Map(),
  );
  const q = p.pages[0],
    l = M.makeLayer("image", "late", {}, id);
  p.assets.push(media.get(id).asset);
  q.layers.push(l);
  q.order.push(l.id);
  fillVacancy(q, l);
  assert.equal(l.slot, 0);
  assert(q.layers.some((l) => l.text.length === 1800));
  M.verifyProject(p);
});
