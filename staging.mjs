import { offline, icons } from "./offline.mjs";
import { build } from "vite";
import fs from "node:fs";
import assert from "node:assert/strict";
const release = process.argv.includes("--release");
const root = release ? "release-dist/" : "staging-dist/";
const licenses = [
  "@swc/helpers",
  "base64-js",
  "clone",
  "fast-deep-equal",
  "pako",
  "restructure",
  "tiny-inflate",
  "unicode-properties",
  "unicode-trie",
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
fs.writeFileSync(
  root + "LICENSES.txt",
  licenses +
    "\nfontkit, dfa, brotli.js (Devon Govett, MIT)\n" +
    fs.readFileSync("licenses/fontkit.txt", "utf8") +
    "\n" +
    fs.readFileSync("licenses/brotli.txt", "utf8"),
);
fs.writeFileSync(root + ".nojekyll", "");
if (!release)
  for (const entry of ["lab", "final"]) {
    await build({
      configFile: false,
      mode: "staging",
      publicDir: false,
      build: {
        emptyOutDir: false,
        outDir: root + "quality",
        rolldownOptions: { output: { codeSplitting: false } },
        lib: {
          entry: "quality/" + entry + ".ts",
          formats: ["es"],
          fileName: () => entry + ".js",
        },
      },
    });
  }
const qualityFiles = {
  "comparison.zip": "evidence/phase7/quality/comparison.zip",
  "zeta.png": "tests/media/zeta.png",
  "final.html": "quality/final.html",
  "reference.html": "quality/reference.html",
  "index.html": "quality/index.html",
  "check.js": "quality/check.js",
  "detail.png": "tests/media/detail.png",
  "alpha.png": "tests/media/alpha.png",
  ...Object.fromEntries(
    ["identity", "alpha", "native", "area"].map((n) => [
      "webkit-" + n + ".png",
      "evidence/phase2/webkit-" + n + ".png",
    ]),
  ),
};
if (!release) {
  fs.mkdirSync(root + "quality", { recursive: true });
  for (const [name, path] of Object.entries(qualityFiles))
    fs.copyFileSync(path, root + "quality/" + name);
}
const { default: manifest } = await import("./src/editor/type/faces.ts");
const fontFiles = new Set(
  manifest.flatMap((f) =>
    f.id === "PretendardJP"
      ? [
          "fonts/PretendardJP.txt",
          ...Array.from(
            { length: 7 },
            (_, i) => "fonts/PretendardJP.part0" + i,
          ),
        ]
      : ["fonts/" + f.id + ".txt", "fonts/" + f.id + ".ttf"],
  ),
);
assert.equal(fontFiles.size, 128);
if (release) {
  fs.mkdirSync(root + "fonts", { recursive: true });
  for (const f of [...fontFiles, ...icons])
    fs.copyFileSync("public/" + f, root + f);
}
for (const path of fontFiles)
  assert(
    fs.readFileSync(root + path).equals(fs.readFileSync("public/" + path)),
  );
offline(root, release);
const files = fs.readdirSync(root, { recursive: true });
for (const f of files) {
  const allowed =
    icons.includes(f) ||
    [
      "studio.webmanifest",
      "sw.js",
      "assets",
      "fonts",
      "index.html",
      "LICENSES.txt",
      ".nojekyll",
    ].includes(f) ||
    fontFiles.has(f) ||
    /^assets\/(index|browser-module)-[a-zA-Z0-9_-]+\.(js|css)$/.test(f);
  const devOnly =
    [
      "test.ttf",
      "lake.webp",
      "dusk.png",
      "OFL.txt",
      "quality",
      "quality/lab.js",
      "quality/final.js",
    ].includes(f) ||
    Object.keys(qualityFiles).some((n) => f === "quality/" + n);
  assert(allowed || (!release && devOnly), f);
  if (f.endsWith(".js") || f.endsWith(".html")) {
    const content = fs.readFileSync(root + f, "utf8");
    if (release) {
      const leak = content.match(
        /phase[- ]?\d|検証版|掲載・検証|studio-staging-|\.\/quality\/|test\.ttf|dusk\.png|lake\.webp|操作見本を開く/i,
      );
      assert(!leak, f + " " + leak?.[0]);
    }
    assert(
      !/(github_pat_|gh[pousr]_[a-zA-Z0-9]{25}|BEGIN (RSA )?PRIVATE KEY|\/workspace\/|\/tmp\/codex-)/.test(
        content,
      ),
    );
  }
}
if (!release)
  for (const f of ["lake.webp", "dusk.png", "test.ttf", "OFL.txt"])
    assert(fs.readFileSync(root + f).equals(fs.readFileSync("public/" + f)));
console.log(files);
