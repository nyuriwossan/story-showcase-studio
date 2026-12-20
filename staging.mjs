import { offline } from "./offline.mjs";
import { build } from "vite";
import fs from "node:fs";
import assert from "node:assert/strict";
const root = "staging-dist/";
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
await build({
  configFile: false,
  mode: "staging",
  publicDir: false,
  build: {
    emptyOutDir: false,
    outDir: root + "quality",
    rolldownOptions: { output: { codeSplitting: false } },
    lib: { entry: "quality/lab.ts", formats: ["es"], fileName: () => "lab.js" },
  },
});
const qualityFiles = {
  "comparison.zip": "evidence/phase7/quality/comparison.zip",
  "zeta.png": "tests/media/zeta.png",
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
fs.mkdirSync(root + "quality", { recursive: true });
for (const [name, path] of Object.entries(qualityFiles))
  fs.copyFileSync(path, root + "quality/" + name);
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
for (const path of fontFiles)
  assert(
    fs.readFileSync(root + path).equals(fs.readFileSync("public/" + path)),
  );
offline(root);
const files = fs.readdirSync(root, { recursive: true });
for (const f of files) {
  assert(
    [
      "apple-touch-icon.png",
      "favicon.png",
      "icon-192.png",
      "icon-512.png",
      "studio.svg",
      "studio.webmanifest",
      "sw.js",
    ].includes(f) ||
      f === "fonts" ||
      fontFiles.has(f) ||
      f === "quality" ||
      f === "quality/lab.js" ||
      Object.keys(qualityFiles).some((n) => f === "quality/" + n) ||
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
