import { webkit } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await webkit.launch({ executablePath: process.env.WEBKIT });
try {
  const page = await b.newPage();
  await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
  await page.locator(".welcomeMenu").waitFor();
  const cases = await page.evaluate(async () => {
    const [M, S, R, P] = await Promise.all(
      ["model", "storage", "render", "photo/settings"].map(
        (x) => import(location.pathname + "src/editor/" + x + ".ts"),
      ),
    );
    const m = await S.prepare(
      await (await fetch("tests/media/alpha.png")).blob(),
      "alpha.png",
    );
    const { width: w, height: h, id } = m.asset,
      lib = new Map([[id, m]]),
      p = M.blank(),
      q = M.blankPage("透過", w, h);
    const l = M.makeLayer("image", "無加工", { w, h, x: w / 2, y: h / 2 }, id);
    l.photo = P.defaults();
    q.layers = [l];
    q.order = [l.id];
    p.assets = [m.asset];
    p.pages = [q];
    p.publication.pages = [q.id];
    const rows = [];
    for (const scale of [1.5, 2]) {
      const width = w * scale,
        height = h * scale;
      // Never intercept toBlob or read pixels on the export surface.
      const file = await R.exportPNG(p, q, lib, width, height, true, "伸縮");
      const image = new Image();
      image.src = URL.createObjectURL(file);
      await image.decode();
      const read = (frequent, pass) => {
        const c = document.createElement("canvas");
        c.width = width;
        c.height = height;
        const g = frequent
          ? c.getContext("2d", { willReadFrequently: true })
          : c.getContext("2d");
        if (pass) R.paint(c, p, q, lib, width, height, true, "伸縮", pass);
        else g.drawImage(image, 0, 0);
        const pixels = g.getImageData(0, 0, width, height).data;
        c.width = c.height = 0;
        return pixels;
      };
      const decoded = read(false);
      function delta(other) {
        let alpha = 0,
          pre = 0,
          beyond = 0;
        for (let i = 0; i < other.length; i += 4) {
          const a = decoded[i + 3],
            b = other[i + 3];
          alpha = Math.max(alpha, Math.abs(a - b));
          let d = 0;
          for (let j = i; j < i + 3; j++)
            d = Math.max(d, Math.abs(decoded[j] * a - other[j] * b) / 255);
          pre = Math.max(pre, d);
          if (a !== b || d > 2) beyond++;
        }
        return { alpha, pre, beyond };
      }
      rows.push({
        scale,
        width,
        height,
        bytes: file.size,
        decodedFrequent: delta(read(true)),
        proof: delta(read(false, "proof")),
        output: delta(read(false, "output")),
        diagnostic: delta(read(true, "output")),
      });
      URL.revokeObjectURL(image.src);
    }
    return rows;
  });
  console.log(cases);
  fs.writeFileSync(
    "evidence/rc/webkit-direct.json",
    JSON.stringify(cases, null, 2),
  );
  for (const x of cases)
    for (const s of ["output", "proof"]) assert.equal(x[s].beyond, 0);
} finally {
  await b.close();
}
