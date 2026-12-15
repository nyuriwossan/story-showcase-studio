import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
  });
  const cd = await p.context().newCDPSession(p),
    sys = await b.newBrowserCDPSession();
  await p.goto(
    process.env.BASE || "http://127.0.0.1:4173/story-showcase-studio/",
  );
  const canvas = p.locator("canvas"),
    label = (t) => p.getByText(t, { exact: true });
  await canvas.waitFor();
  const pause = (n) => p.waitForTimeout(n);
  await pause(300);
  const touch = (type, x, y) =>
    cd.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x, y }],
    });
  const settings = p.locator(".settings");
  const originalBox = await canvas.boundingBox();
  for (const isCanvas of [true, false]) {
    const box = await (isCanvas ? canvas : settings).boundingBox();
    const x = box.x + (isCanvas ? box.width / 2 : 8),
      start = box.y + box.height - 26;
    await touch("touchStart", x, start);
    for (let step = 1; step <= 8; step++) {
      await touch("touchMove", x, start - 18 * step);
      await pause(25);
    }
    await touch("touchEnd");
    await pause(600);
    const scroll = await settings.evaluate((e) => e.scrollTop);
    console.log(isCanvas ? "image" : "settings", "panel scroll", scroll);
    assert.equal(scroll === 0, isCanvas);
    assert.deepEqual(await canvas.boundingBox(), originalBox);
  }
  await p.reload();
  await canvas.waitFor();
  await pause(200);
  const snap = () => canvas.evaluate((c) => c.toDataURL());
  const orig = await snap();
  for (const t of ["画像表示", "画像表示", "縦書き", "縦書き", "再配置 #77"]) {
    await label(t).click();
    await pause(100);
    console.log(t, "same as initial", orig === (await snap()));
  }
  await p.locator("select").first().selectOption("斜め");
  await label("背景透過").click();
  await pause(120);
  console.log(
    "diagonal alpha y=60,150,250,320,400,500",
    await canvas.evaluate((c) =>
      [60, 150, 250, 320, 400, 500].map(
        (y) => c.getContext("2d").getImageData(330, y * 2, 1, 1).data[3],
      ),
    ),
  );
  const input = p.getByLabel("本文");
  await input.focus();
  const ime = (text) =>
    cd.send("Input.imeSetComposition", {
      text,
      selectionStart: text.length,
      selectionEnd: text.length,
    });
  const prev = await snap();
  await ime("しおん");
  await pause(100);
  console.log("during composition unchanged", prev === (await snap()));
  await cd.send("Input.insertText", { text: "紫苑" });
  await input.blur();
  await pause(150);
  console.log("commit", await input.inputValue(), prev !== (await snap()));
  await p.reload();
  await canvas.waitFor();
  await pause(300);
  async function rss() {
    const { processInfo } = await sys.send("SystemInfo.getProcessInfo");
    return processInfo
      .filter((i) => i.type === "renderer")
      .reduce((n, i) => {
        try {
          return (
            n +
            Number(
              fs
                .readFileSync("/proc/" + i.id + "/status", "utf8")
                .match(/VmRSS:\s+(\d+)/)[1],
            )
          );
        } catch {
          return n;
        }
      }, 0);
  }
  for (const d of [
    "1080×1920",
    "1440×2560",
    "2160×3840",
    "1080×6000",
    "1080×1920",
  ]) {
    await p.locator("select").last().selectOption(d);
    const start = await rss();
    let peak = start,
      n = 0;
    await label("PNG").click();
    do {
      peak = Math.max(peak, await rss());
      n++;
      await pause(25);
    } while (!(await label("画像保存").isVisible()) && n < 500);
    await pause(500);
    console.log(
      d,
      "renderer RSS KiB before/sampled max/after",
      start,
      peak,
      await rss(),
      "samples",
      n,
    );
  }
} finally {
  await b.close();
}
