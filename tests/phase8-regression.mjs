// Run previous acceptance assertions without changing Phase 7 fixtures or logs.
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
const out = "evidence/phase8/regression/";
mkdirSync(out + "photo", { recursive: true });
const suite = [
  "phase7-data",
  "phase7-gallery",
  "phase7-quality",
  "type",
  "effects",
  "decor",
  "font-links",
  "photo",
  "phase7-ui",
  "panel",
  "trial",
  "ime",
  "masks",
  "decor-ui",
  "effects-ui",
];
for (const name of process.argv.length > 2 ? process.argv.slice(2) : suite) {
  if (!suite.includes(name)) throw Error("Unknown test");
  let script = readFileSync("tests/" + name + ".mjs", "utf8")
    .replaceAll("evidence/phase7/", out)
    .replaceAll("4356/", "4353/")
    .replaceAll("phase-7/", "phase-8/")
    .replaceAll("staging:v7", "staging:v8")
    .replaceAll('v = "7"', 'v = "8"');
  const precision =
    'await page.getByLabel("内部パラメータを表示",{exact:true}).first().check();';
  if (name === "effects-ui")
    script = script.replaceAll(
      "await page.goto(base);",
      "await page.goto(base);" + precision,
    );
  if (name === "decor-ui")
    script = script.replace(
      'await change("Y", 740);',
      precision + 'await change("Y", 740);',
    );
  console.log("Phase 8", name);
  execFileSync(process.execPath, ["--input-type=module", "-"], {
    input: script,
    stdio: ["pipe", "inherit", "inherit"],
    env: {
      ...process.env,
      EVIDENCE: out + (["type", "photo"].includes(name) ? "photo/" : ""),
    },
  });
  if (name === "phase7-quality")
    execFileSync("python3", ["-"], {
      input: readFileSync("tests/phase7-compare.py", "utf8").replaceAll(
        "evidence/phase7/",
        out,
      ),
      stdio: ["pipe", "inherit", "inherit"],
    });
}
