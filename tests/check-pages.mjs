import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run = promisify(execFile);
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
const base =
  "https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6c/";
const dir = "staging-dist/";
const report = { base, time: new Date().toISOString(), sha256: {} };
const queue = fs
  .readdirSync(dir, { recursive: true })
  .filter((x) => x !== ".nojekyll" && fs.statSync(dir + x).isFile());
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) {
      const f = queue.shift();
      const url = base + (f === "index.html" ? "" : f);
      const { stdout: data } = await run(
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
        { encoding: "buffer", maxBuffer: 20000000 },
      );
      const expected = fs.readFileSync(dir + f);
      assert.ok(data.equals(expected), f);
      report.sha256[f] = createHash("sha256").update(data).digest("hex");
      console.log(f, data.length, "OK");
    }
  }),
);
const results = process.env.EVIDENCE || "evidence/phase6c/pages";
fs.mkdirSync(results, { recursive: true });
fs.writeFileSync(
  results + "/files.json",
  JSON.stringify(report, null, 2) + "\n",
);
