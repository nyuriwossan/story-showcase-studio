import assert from "node:assert/strict";
import { initial, validate } from "./src/model.ts";

const legacy = { ...initial };
delete legacy.opacity;
assert.deepEqual(validate(legacy), initial);
assert.equal("opacity" in legacy, false);
for (const opacity of [0, 1, 55, 94, 100])
  assert.equal(validate({ ...initial, opacity }).opacity, opacity);
for (const opacity of [-1, 101, Infinity, NaN, null])
  assert.throws(() => validate({ ...initial, opacity }));
console.log("旧形式の不透明度と入力範囲の検査が完了しました。");
