import { test } from "node:test";
import assert from "node:assert/strict";
import {
  defaults,
  revise,
  validate,
  snap,
  clearRange,
} from "../src/editor/type/settings.ts";
const r = {
  ...defaults(),
  runs: [
    { start: 2, end: 4, color: "#cc1111" },
    { start: 3, end: 5, weight: 700 },
  ],
  rubies: [{ start: 2, end: 4, reading: "やくそく" }],
};
test("Expand selection to include the full ZWJ sequence", () => {
  assert.deepEqual(snap("日👩‍💻本", 2, 4), { start: 1, end: 6 });
  assert.throws(() => validate("日👩‍💻本", r));
});
test("Insertion in ruby, deletion before ruby and full replacement", () => {
  for (const [after, end] of [
    ["冬の約と束よ", 5],
    ["の約束よ", 3],
    ["冬の夕方よ", undefined],
  ]) {
    const updated = revise("冬の約束よ", after, r);
    validate(after, updated);
    assert.equal(updated.rubies[0]?.end, end);
  }
});
test("Clear intersecting styles without dropping adjacent text", () => {
  const n = clearRange(r, { start: 3, end: 4 });
  assert.deepEqual(
    n.runs.map((a) => [a.start, a.end]),
    [
      [2, 3],
      [4, 5],
    ],
  );
  assert.deepEqual(n.rubies, []);
});
test("Use actual caret for repeated characters", () => {
  const n = revise("夏夏夏夏夏", "夏夏夏夏夏夏", r, { start: 1, end: 1 });
  assert.equal(n.rubies[0].start, 3);
});
