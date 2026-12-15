import fs from "node:fs";
const read = (p) => fs.readFileSync(p, "utf8");
const asset = (ext) =>
  read(
    "dist/assets/" + fs.readdirSync("dist/assets").find((f) => f.endsWith(ext)),
  );
let code = asset(".js");
for (const [file, mime] of [
  ["test.ttf", "font/ttf"],
  ["dusk.png", "image/png"],
]) {
  const url =
    "data:" +
    mime +
    ";base64," +
    fs.readFileSync("public/" + file).toString("base64");
  if (!code.includes("./" + file)) throw Error(file);
  code = code.replaceAll("./" + file, url);
}
const notices =
  ["react", "react-dom", "scheduler", "fflate", "konva"]
    .map((n) => n + "\n" + read("node_modules/" + n + "/LICENSE"))
    .join("\n") + read("public/OFL.txt");
fs.writeFileSync(
  "preview.html",
  '<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>作品紹介画像工房 — Phase 0</title><style>' +
    asset(".css") +
    '</style><div id="root"></div><script type="module">' +
    code.replace(/<\/script/gi, "<\\/script") +
    "</script><!--" +
    notices.replaceAll("--", "—") +
    "-->",
);
