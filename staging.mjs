import fs from "node:fs";
import assert from "node:assert/strict";
const root = "staging-dist/";
const licenses = [
  "react",
  "react-dom",
  "scheduler",
  "fflate",
  "konva",
  "zod",
  "lucide-react",
]
  .map(
    (n) => n + "\n" + fs.readFileSync("node_modules/" + n + "/LICENSE", "utf8"),
  )
  .join("\n");
fs.writeFileSync(root + "LICENSES.txt", licenses);
fs.writeFileSync(root + ".nojekyll", "");
const files = fs.readdirSync(root, { recursive: true });
for (const f of files) {
  assert(
    /^(assets(\/[a-zA-Z0-9_-]+\.(js|css))?|index\.html|test\.ttf|lake\.webp|dusk\.png|OFL\.txt|LICENSES\.txt|\.nojekyll)$/.test(
      f,
    ),
    f,
  );
  if (f.endsWith(".js") || f.endsWith(".html")) {
    const content = fs.readFileSync(root + f, "utf8");
    assert(
      !/(github_pat_|gh[pousr]_[a-zA-Z0-9]{25}|BEGIN (RSA )?PRIVATE KEY|\/workspace\/|\/tmp\/codex-)/.test(
        content,
      ),
    );
  }
}
for (const f of ["lake.webp", "dusk.png", "test.ttf", "OFL.txt"])
  assert(fs.readFileSync(root + f).equals(fs.readFileSync("public/" + f)));
console.log(files);
