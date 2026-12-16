import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
const base =
  "https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-3/";
const dir = "staging-dist/";
const report = { base, time: new Date().toISOString(), sha256: {} };
for (const f of fs
  .readdirSync(dir, { recursive: true })
  .filter((x) => x !== ".nojekyll" && fs.statSync(dir + x).isFile())) {
  const url = base + (f === "index.html" ? "" : f);
  const data = execFileSync(
    "curl",
    [
      "--fail",
      "--silent",
      "--show-error",
      "--retry",
      "3",
      "--max-time",
      "50",
      url,
    ],
    { maxBuffer: 15000000 },
  );
  const expected = fs.readFileSync(dir + f);
  assert.ok(data.equals(expected), f);
  report.sha256[f] = createHash("sha256").update(data).digest("hex");
  console.log(f, data.length, "OK");
}
const results = process.env.EVIDENCE || "evidence/phase3-fix/pages";
fs.mkdirSync(results, { recursive: true });
fs.writeFileSync(
  results + "/files.json",
  JSON.stringify(report, null, 2) + "\n",
);
