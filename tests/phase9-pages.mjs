import { execFile } from "node:child_process";
import { promisify } from "node:util";
const run = promisify(execFile);
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
const prod = process.env.PRODUCTION === "1";
const base = prod
  ? "https://nyuriwossan.github.io/story-showcase-studio/"
  : "https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/";
const dir = prod ? "release-dist/" : "staging-dist/";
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
if (prod) {
  assert.equal(Object.keys(report.sha256).length, 141);
  assert.equal(
    Object.keys(report.sha256).filter(
      (x) => x.startsWith("fonts/") && x.endsWith(".txt"),
    ).length,
    61,
  );
  report.headers = {};
  for (const name of [
    "",
    "sw.js",
    "studio.webmanifest",
    "icon-512.png",
    "LICENSES.txt",
    "quality/final.html",
    "test.ttf",
  ]) {
    const r = await run("curl", [
      "-sS",
      "--max-time",
      "30",
      "-o",
      "/dev/null",
      "-w",
      "%{http_code} %{content_type}",
      base + name,
    ]);
    report.headers[name || "/"] = r.stdout;
    assert.ok(
      r.stdout.startsWith(
        ["quality/final.html", "test.ttf"].includes(name) ? "404 " : "200 ",
      ),
      r.stdout,
    );
  }
  assert.match(report.headers["sw.js"], /javascript/);
  assert.match(report.headers["studio.webmanifest"], /json/);
}
const results =
  process.env.EVIDENCE || (prod ? "evidence/v1.0.0" : "evidence/phase9/pages");
fs.mkdirSync(results, { recursive: true });
fs.writeFileSync(
  results + "/files.json",
  JSON.stringify(report, null, 2) + "\n",
);
