import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const out = "evidence/phase7/quality/";
fs.mkdirSync(out, { recursive: true });
const zip = out + "comparison.zip";
const sha = (b) => createHash("sha256").update(b).digest("hex");
const result = {};
for (const engine of ["chromium", "webkit", "firefox"]) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage();
    await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await page.getByLabel("文字内容", { exact: true }).waitFor();
    await page.evaluate(async () => {
      const load = (n) => import(location.pathname + "src/editor/" + n + ".ts");
      const [M, S, R, P] = await Promise.all(
        ["model", "storage", "render", "photo/settings"].map(load),
      );
      window.modules = { M, S, R, P };
      window.read = async (blob) =>
        new Promise((r) => {
          const fr = new FileReader();
          fr.onload = () => r(fr.result.split(",")[1]);
          fr.readAsDataURL(blob);
        });
    });
    if (!fs.existsSync(zip)) {
      const data = await page.evaluate(async () => {
        const { M, S, P } = window.modules;
        const m = await S.prepare(
          await (await fetch("tests/media/detail.png")).blob(),
          "detail.png",
        );
        const p = M.blank("細線と拡大の比較");
        p.assets = [m.asset];
        p.pages = [0, 17].map((brightness) => {
          const q = M.blankPage(
            brightness ? "明るさ +17" : "無加工",
            2160,
            1620,
          );
          const l = M.makeLayer(
            "image",
            "拡大 150%",
            { x: 1080, y: 810, w: 2160, h: 1620 },
            m.asset.id,
          );
          l.photo = P.defaults();
          l.photo.fx.brightness = brightness;
          q.layers.push(l);
          q.order.push(l.id);
          return q;
        });
        p.publication.pages = p.pages.map((q) => q.id);
        return window.read(await S.archive(p, new Map([[m.asset.id, m]])));
      });
      fs.writeFileSync(zip, Buffer.from(data, "base64"));
    }
    await page.evaluate(() => {
      const input = document.createElement("input");
      input.type = "file";
      input.id = "testzip";
      document.body.append(input);
    });
    await page.locator("#testzip").setInputFiles(zip);
    result[engine] = await page.evaluate(async () => {
      const { S } = window.modules;
      const article = (window.article = await S.importWork(
        document.querySelector("#testzip").files[0],
      ));
      const a = article.session.project.assets[0];
      return { width: a.width, height: a.height, sha: a.hash, outputs: [] };
    });
    assert.equal(
      result[engine].sha,
      sha(fs.readFileSync("tests/media/detail.png")),
    );
    for (let i = 0; i < 2; i++) {
      const data = await page.evaluate(async (i) => {
        const { R } = window.modules,
          p = window.article.session.project;
        return window.read(
          await R.exportPNG(
            p,
            p.pages[i],
            window.article.lib,
            2160,
            1620,
            false,
          ),
        );
      }, i);
      const bytes = Buffer.from(data, "base64");
      assert.equal(bytes.readUInt32BE(16), 2160);
      assert.equal(bytes.readUInt32BE(20), 1620);
      fs.writeFileSync("/tmp/p7-" + engine + i + ".png", bytes);
      result[engine].outputs.push({
        brightness: [0, 17][i],
        width: 2160,
        height: 1620,
        sha: sha(bytes),
      });
    }
    console.log(engine, result[engine].outputs.length);
  } finally {
    await b.close();
  }
}
fs.writeFileSync(
  out + "hashes.json",
  JSON.stringify({ zip: sha(fs.readFileSync(zip)), result }, null, 2),
);
