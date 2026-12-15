import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";
// TypeScript uses Vite-style extensionless relative imports.
registerHooks({
  resolve(id, ctx, next) {
    return next(
      id === "./model" && ctx.parentURL.endsWith("/editor/commands.ts")
        ? id + ".ts"
        : id,
      ctx,
    );
  },
});
const m = await import("../src/editor/model.ts");
const c = await import("../src/editor/commands.ts");
function fixture() {
  const s = m.initialState(m.blank());
  c.insert(s, m.makeLayer("shape", "四角", { x: 230, y: 220, w: 60, h: 80 }));
  c.insert(s, m.makeLayer("text", "題", { x: 530, y: 320, w: 104, h: 48 }));
  s.selection = m.current(s).order.slice();
  return s;
}
test("U1 project validation and JSON", () => {
  const s = fixture(),
    p = s.project;
  assert.deepEqual(m.verifyProject(JSON.parse(JSON.stringify(p))), p);
  for (const mutate of [
    (p) => (p.schemaVersion = 2),
    (p) => (p.rendererVersion = 0),
    (p) => p.pages[0].order.reverse().pop(),
    (p) => (p.pages[0].layers[0].w = Infinity),
    (p) => (p.pages[0].layers[0].type = "image"),
    (p) => (p.pages[0].layers[0].type = "filter"),
    (p) => (p.pages[0].id = p.id),
    (p) => (p.publication.pages = []),
    (p) => (p.unknown = true),
    (p) => (p.pages[0].layers[0].children = p.pages[0].layers),
  ]) {
    const q = structuredClone(p);
    mutate(q);
    assert.throws(() => m.verifyProject(q));
  }
});
test("U2 nested order and independent copy", () => {
  const s = fixture(),
    p = m.current(s);
  c.group(s);
  const source = structuredClone(p.layers[0]);
  c.duplicate(s);
  const copy = c.selected(s)[0];
  copy.children[0].initial.x = 123;
  assert.deepEqual(source, p.layers[0]);
  assert.notEqual(copy.children[1].id, source.children[1].id);
  s.selection = p.order.slice();
  c.group(s);
  m.verifyProject(s.project);
  c.ungroup(s);
  assert.equal(p.order.length, 2);
});
test("U3 inverse of group with 90 degree rotation", () => {
  const s = fixture();
  c.group(s);
  const g = c.selected(s)[0],
    first = g.children[0],
    x = g.x - 2 * first.y,
    y = g.y + 2 * first.x;
  Object.assign(g, { angle: 90, w: 2 * g.w, h: 2 * g.h, opacity: 0.45 });
  c.ungroup(s);
  const [l, r] = c.selected(s);
  assert.equal(l.x, x);
  assert.equal(l.y, y);
  assert.equal(l.w, 120);
  assert.equal(l.angle, 90);
  assert.equal(r.opacity, 0.45);
  m.verifyProject(s.project);
});
test("U4 independent vertical flow and paint order", () => {
  const s = fixture(),
    p = m.current(s);
  c.newBlock(s);
  c.newBlock(s);
  const [a, b] = p.blocks;
  c.insert(s, m.makeLayer("shape", "丸", { y: 170, h: 80 }));
  const l = c.selected(s)[0];
  c.swap(p.order, 2, 1);
  assert.equal(m.layout(p).offsets.get(b.id), 560);
  c.moveScope(s, null);
  assert.equal(l.y, 730);
  c.moveScope(s, b.id);
  assert.equal(l.y, 170);
  a.mode = "auto";
  a.layers.push(m.makeLayer("shape", "枠", { y: 660, h: 80 }));
  p.mode = "auto";
  assert.equal(m.layout(p).height, 1260);
  assert.equal(m.layout(p).offsets.get(b.id), 700);
  const copy = c.clonePage(p);
  s.project.pages.push(copy);
  c.normalize(s);
  m.verifyProject(s.project);
  assert.notEqual(copy.blocks[1].id, b.id);
});
test("U5 locks, alignment and cross-block group guard", () => {
  const s = fixture(),
    p = m.current(s);
  p.layers[0].locked = true;
  const before = structuredClone(p.layers[0]);
  assert.throws(() => c.group(s));
  c.align(s, "x", 0);
  assert.deepEqual(p.layers[0], before);
  c.drop(s);
  assert.deepEqual(p.layers, [before]);
  p.layers[0].locked = false;
  c.newBlock(s);
  c.insert(s, m.makeLayer("image", "画像", {}, "missing"));
  s.selection.push(p.layers[0].id);
  assert.throws(() => c.group(s));
  assert.throws(() => m.verifyProject(s.project));
});
