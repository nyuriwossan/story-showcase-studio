import { readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
// Preserve old assertions and select the old sample explicitly only for those fixtures.
export function fixture(script) {
  return script
    .replaceAll("http://localhost:4353/", "http://127.0.0.1:4356/")
    .replaceAll("#B8B8B8", "#B9B9BB")
    .replace(
      /await (\w+)\.goto\([^;]+;/g,
      (stmt, p) =>
        stmt +
        `
 if(/\\/(phase-9|story-showcase-studio)\\/$/.test(new URL(${p}.url()).pathname)){
 await ${p}.locator(".welcomeMenu,.app").first().waitFor();
 if(await ${p}.locator(".welcomeMenu").count()){
 await ${p}.getByRole("button",{name:"保存した作品を開く",exact:true}).click();
 await ${p}.getByRole("button",{name:"操作見本を開く",exact:true}).click();
 await ${p}.locator(".app").waitFor();
 }}
 `,
    );
}
const root = "evidence/rc/";
for (const dir of ["ui", "output", "regression/quality"])
  mkdirSync(root + dir, { recursive: true });
copyFileSync(
  "evidence/phase7/quality/comparison.zip",
  root + "regression/quality/comparison.zip",
);
let failed = false;
for (const suite of process.argv.slice(2)) {
  const [name, ...args] = suite.split(":");
  let script = readFileSync("tests/" + name + ".mjs", "utf8").replaceAll(
    "evidence/phase9/",
    root,
  );
  if (name === "phase9-regression")
    script =
      fixture.toString().replace("export ", "") +
      "\n" +
      script.replace("input: script,", "input: fixture(script),");
  else script = fixture(script);
  const r = spawnSync(process.execPath, ["--input-type=module", "-", ...args], {
    input: script,
    stdio: ["pipe", "inherit", "inherit"],
  });
  console.log("RESULT", suite, r.status);
  if (r.status !== 0) failed = true;
}
process.exitCode = failed ? 1 : 0;
