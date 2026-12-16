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
const m = await import("../src/editor/model.ts");
const c = await import("../src/editor/commands.ts");
const { direction, formatOf, scaled, resized } =
  await import("../src/editor/type/transform.ts");
const title = () =>
  m.makeLayer("text", "タイトル", {
    w: 631,
    h: 112,
    y: 241,
    text: "星降る湖の夜",
    fontSize: 96,
  });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + " vs " + b);
test("Reorient old title and keep its frame inside the page", () => {
  const p = m.blank().pages[0],
    l = title();
  const v = { ...l, ...direction(l, { ...formatOf(l), vertical: true }, p) };
  assert.equal(v.h, 631);
  assert.equal(v.w, 112);
  assert.equal(v.y, 315.5);
  const back = direction(v, { ...v.rich, vertical: false }, p);
  assert.equal(back.h, 112);
  assert.equal(back.w, 631);
  assert.equal(v.text, l.text);
});
test("Each corner preserves the opposite corner and typography across rotations", () => {
  for (const angle of [0, 35, 90, -113])
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        const l = { ...title(), angle, textScale: 1.1 };
        const d = m.turn(i * l.w * 0.4, j * l.h * 0.4, angle);
        const t = resized(l, i, j, d.x, d.y);
        near(t.textScale, 1.54);
        const a = m.turn((-i * l.w) / 2, (-j * l.h) / 2, angle);
        const b = m.turn((-i * t.w) / 2, (-j * t.h) / 2, angle);
        near(l.x + a.x, t.x + b.x);
        near(l.y + a.y, t.y + b.y);
        near(l.w / l.textScale, t.w / t.textScale);
        near(l.h / l.textScale, t.h / t.textScale);
      }
});
test("Four frame edges resize one axis at constant layer scale", () => {
  for (const [i, j] of [
    [0, -1],
    [0, 1],
    [1, 0],
    [-1, 0],
  ]) {
    const l = { ...title(), angle: 31, textScale: 1.25 };
    const d = m.turn(i * 20, j * 20, l.angle);
    const t = { ...l, ...resized(l, i, j, d.x, d.y) };
    near(t.w, l.w + Math.abs(i) * 20);
    near(t.h, l.h + Math.abs(j) * 20);
    near(t.textScale, l.textScale);
    near(t.fontSize, l.fontSize);
  }
});
test("Repeated layer scaling and group release preserve effective type size", () => {
  const s = m.initialState(m.blank()),
    l = title();
  for (let i = 0; i < 100; i++) {
    Object.assign(l, scaled(l, 1.3));
    Object.assign(l, scaled(l, 1 / 1.3));
  }
  near(l.w, 631);
  near(l.textScale, 1);
  c.insert(s, l);
  c.insert(s, m.makeLayer("shape", "帯"));
  s.selection = m.current(s).order.slice();
  c.group(s);
  const group = m.current(s).layers[0];
  group.w *= 1.5;
  group.h *= 1.5;
  c.ungroup(s);
  const t = m.current(s).layers.find((l) => l.type === "text");
  near(t.w, 631 * 1.5);
  near(t.textScale, 1.5);
  near(t.fontSize, 96);
  m.verifyProject(s.project);
});
