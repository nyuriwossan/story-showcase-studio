import { webkit } from "playwright";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://127.0.0.1:4354/phase-5/";
const browser = await webkit.launch({ executablePath: process.env.WEBKIT });
const report = { base, engine: browser.version(), screens: [] };
try {
  for (const dpr of [1, 3]) {
    const p = await browser.newPage({
      deviceScaleFactor: dpr,
      viewport: { width: 1290, height: 930 },
      locale: "ja-JP",
    });
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const label = (name) => p.getByLabel(name, { exact: true });
    const change = async (k, v) => {
      await label(k).fill(String(v));
      await label(k).blur();
    };
    await p.goto(base);
    await p.waitForFunction(() =>
      document.querySelector(".saveState")?.textContent.includes("保存済み"),
    );
    await click("作品と保存");
    await click("作品を新規作成");
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.locator(".pagePart summary").click();
    await change("ページ幅", 1440);
    await change("ページ高", 1080);
    await label("画像ファイル").setInputFiles("tests/media/detail.png");
    await p.locator(".sourceInfo").waitFor();
    await change("幅", 1440);
    await change("高さ", 1080);
    console.log(
      "original transform",
      await label("X").inputValue(),
      await label("Y").inputValue(),
    );
    await change("X", 720);
    await change("Y", 540);
    await click("原寸で配置");
    const paper = p.locator(".sheetPaper canvas");
    const display = async () => {
      await p.waitForTimeout(650);
      return paper.evaluate((c) => ({
        w: c.width,
        h: c.height,
        pass: c.dataset.pass,
        css: c.clientWidth,
        alpha: c
          .getContext("2d")
          .getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3],
      }));
    };
    const initial = await display();
    await click("拡大");
    await click("拡大");
    const zoom = await display();
    for (let n = 0; n < 6; n++) await click("拡大");
    await label("プレビュー画質").selectOption("高精細");
    const crop = await display();
    console.log("DPR, visible surface", dpr, crop);
    // Board pads both dimensions by 2 pixels to cover the subpixel origin, then rounds to integer pixels.
    assert(
      crop.alpha === 255 &&
        (crop.w - 2.5) * (crop.h - 2.5) <= 6000000 &&
        crop.pass === "proof",
    );
    await label("プレビュー画質").selectOption("軽量");
    const draft = await display();
    assert(draft.w <= 1100 && draft.pass === "draft");
    await click("書き出し");
    await click("PNGを生成");
    await click("完成画像を表示");
    const comparison = await p
      .locator(".finished img")
      .evaluate(async (img) => {
        await img.decode();
        const src = new Image();
        src.src = "quality/detail.png";
        await src.decode();
        const w = img.naturalWidth,
          h = img.naturalHeight;
        const rgba = (im) => {
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          const g = c.getContext("2d");
          g.drawImage(im, 0, 0);
          const result = g.getImageData(0, 0, w, h).data;
          c.width = c.height = 0;
          return result;
        };
        const a = rgba(src),
          b = rgba(img);
        let differences = 0,
          max = 0;
        for (let i = 0; i < a.length; i++) {
          if (a[i] !== b[i]) differences++;
          max = Math.max(max, Math.abs(a[i] - b[i]));
        }
        return { w, h, differences, max, dpr: window.devicePixelRatio };
      });
    const row = { initial, zoom, crop, draft, comparison };
    console.log(row);
    assert.deepEqual(comparison, {
      w: 1440,
      h: 1080,
      differences: 0,
      max: 0,
      dpr,
    });
    report.screens.push(row);
    await p.close();
  }
  assert(report.screens[1].initial.w > report.screens[0].initial.w);
  await fs.writeFile(
    "evidence/phase5/legacy/raster-ui.json",
    JSON.stringify(report, null, 2) + "\n",
  );
} finally {
  await browser.close();
}
