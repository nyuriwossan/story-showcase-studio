import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://127.0.0.1:4354/phase-5/";
const out = "evidence/phase5/legacy/";
const browser = await pw.webkit.launch({ executablePath: process.env.WEBKIT });
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } });
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(base + "quality/reference.html");
  await p.waitForFunction(() =>
    document.querySelector("#stats")?.textContent.includes("RGBA全画素一致"),
  );
  const stats = () => p.locator("#stats").innerText(),
    report = { base, identity: await stats() };
  await p.locator("#scene").selectOption({ index: 1 });
  await p.waitForFunction(() =>
    document.querySelector("#stats")?.textContent.includes("RGBA相違"),
  );
  report.down = await stats();
  await p.locator("nav button").last().click();
  await p.locator("#spot").selectOption({ index: 3 });
  await p.screenshot({ path: out + "compare-mobile.png" });
  await p.locator("#scene").selectOption({ index: 2 });
  await p.waitForFunction(() =>
    document.querySelector("#stats")?.textContent.includes("RGBA"),
  );
  report.alpha = await stats();
  for (const [i, path] of [
    "tests/media/detail.png",
    "evidence/phase5/photo/webkit-identity.png",
  ].entries()) {
    await p.locator("input").nth(i).setInputFiles(path);
    await p.waitForFunction(
      () => document.querySelector("#message").textContent === "",
    );
  }
  await p.waitForFunction(() =>
    document.querySelector("#stats")?.textContent.includes("RGBA全画素一致"),
  );
  report.files = await stats();
  assert.deepEqual(errors, []);
  fs.writeFileSync(
    out + "comparison.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(report);
  const charts = await p.evaluate(async () => {
    const images = await Promise.all(
      ["detail", "webkit-identity", "webkit-native", "webkit-area"].map(
        async (name) => {
          const img = new Image();
          img.src = name + ".png";
          await img.decode();
          return img;
        },
      ),
    );
    const out = [];
    for (const zoom of [1, 2, 4]) {
      const c = document.createElement("canvas");
      c.width = 1280;
      c.height = 1040;
      const g = c.getContext("2d");
      g.fillStyle = "#f4f7f7";
      g.fillRect(0, 0, c.width, c.height);
      g.fillStyle = "#0e635c";
      g.font = "bold 29px sans-serif";
      g.fillText("画像品質の比較　｜　" + zoom * 100 + "%", 32, 52);
      g.fillStyle = "#516264";
      g.font = "16px sans-serif";
      g.fillText(
        "WebKit　/　同じ領域を最近傍で表示　/　原本 1440 × 1080 px",
        32,
        84,
      );
      const captions = [
        "取り込み前の原本",
        "等倍で出力した PNG",
        "25%縮小 ・ 標準補間",
        "25%縮小 ・ 面積平均",
      ];
      const rows = [
        ["睫毛", 318, 366],
        ["髪", 116, 389],
        ["衣装", 382, 878],
        ["細線", 1200, 222],
        ["階調", 1200, 979],
      ];
      for (const [i, img] of images.entries()) {
        const left = 90 + i * 296,
          scale = i >= 2 ? 4 : 1;
        g.fillStyle = i % 2 ? "#07594f" : "#2a4057";
        g.font = "bold 18px sans-serif";
        g.fillText(captions[i], left, 131);
        for (const [j, [label, x, y]] of rows.entries()) {
          const top = 150 + j * 174;
          if (!i) {
            g.font = "16px sans-serif";
            g.fillText(label, 25, top + 80);
          }
          const width = 280 / zoom / scale,
            height = 160 / zoom / scale;
          g.imageSmoothingEnabled = false;
          g.drawImage(
            img,
            Math.max(0, Math.round(x / scale - width / 2)),
            Math.round(y / scale - height / 2),
            width,
            height,
            left,
            top,
            280,
            160,
          );
        }
      }
      out.push(c.toDataURL().split(",")[1]);
    }
    return out;
  });
  for (const [i, png] of charts.entries())
    fs.writeFileSync(
      out + "comparison-" + [100, 200, 400][i] + ".png",
      Buffer.from(png, "base64"),
    );
} finally {
  await browser.close();
}
