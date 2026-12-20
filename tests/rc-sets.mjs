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
const a = await import("../src/editor/fx/actions.ts");
test("hidden single effects remain opt-in and preserve mirror, visibility and seed", () => {
  const s = m.initialState(m.blank()),
    visible = a.add(s, "FX001"),
    hidden = a.add(s, "FX002");
  hidden.visible = false;
  hidden.mirrorX = true;
  a.saveSet(s, "通常");
  a.saveSet(s, "非表示入り", true);
  const [first, second] = s.project.sets;
  assert.deepEqual(
    first.layers.map((x) => x.effect.seed),
    [visible.effect.seed],
  );
  assert.equal(second.layers.length, 2);
  const restored = m.initialState(m.blank());
  a.applySet(restored, second);
  const layers = m.current(restored).layers;
  assert.equal(layers.length, 2);
  const h = layers.find((x) => !x.visible);
  assert.ok(h.mirrorX);
  assert.deepEqual(h.effect, hidden.effect);
  assert.notEqual(h.id, hidden.id);
});
