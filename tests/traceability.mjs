import fs from "node:fs";
import assert from "node:assert/strict";
const rows = (file) =>
  fs
    .readFileSync("docs/" + file + ".md", "utf8")
    .split("\n")
    .filter((row) => /^\|\s*S\d\d-\d\d\s*\|/.test(row))
    .map((row) =>
      row
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim()),
    );
const spec = rows("01_MASTER_SPECIFICATION"),
  matrix = rows("REQUIREMENTS_TRACEABILITY");
assert.equal(new Set(matrix.map((row) => row[0])).size, 182);
assert.deepEqual(
  spec,
  matrix.map((row) => row.slice(0, 2)),
);
assert.ok(matrix.every((row) => row.length === 7 && row.every(Boolean)));
console.log(
  "182 unique IDs, all original texts and ordering match. All seven columns populated.",
);
