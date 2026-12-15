// Linux only. Launch fresh Chromium for each observation to avoid retaining Konva.
import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const url =
  process.env.BASE || "http://127.0.0.1:3000/story-showcase-studio-staging/";
const result = [];
for (const mode of [
  "Canvas 2D",
  "Konva",
  "Konva",
  "Canvas 2D",
  "Canvas 2D",
  "Konva",
]) {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  try {
    const cdp = await b.newBrowserCDPSession();
    async function rss() {
      const list = (await cdp.send("SystemInfo.getProcessInfo")).processInfo;
      return list
        .filter((t) => t.type === "renderer")
        .reduce((n, t) => {
          try {
            return (
              n +
              Number(
                fs
                  .readFileSync("/proc/" + t.id + "/status", "utf8")
                  .match(/VmRSS:\s+(\d+)/)[1],
              )
            );
          } catch {
            return n;
          }
        }, 0);
    }
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    await p.goto(url);
    await p.locator("canvas").waitFor();
    await wait(300);
    const before = await rss();
    await p.getByText("操作比較", { exact: true }).click();
    if (mode === "Konva") await p.getByText(mode, { exact: true }).click();
    await p.waitForSelector('output[data-memory]:not([data-memory="0"])');
    await wait(300);
    const loaded = await rss(),
      samples = [loaded];
    const box = await p.locator(".control").boundingBox();
    const x = box.x + box.width * 0.45,
      y = box.y + box.height * 0.42;
    await p.mouse.move(x, y);
    await p.mouse.down();
    for (let i = 0; i < 30; i++) {
      await p.mouse.move(x + i * 1.2, y + i * 0.6);
      samples.push(await rss());
    }
    await p.mouse.up();
    await wait(300);
    const end = await rss();
    const pose = JSON.parse(
      await p.locator("[data-pose]").getAttribute("data-pose"),
    );
    assert(pose[0].x > 188);
    const peak = Math.max(...samples, end);
    result.push({
      mode,
      before,
      loaded,
      peak,
      end,
      delta: peak - before,
      finalX: pose[0].x,
    });
    console.log(result.at(-1));
    fs.writeFileSync(
      "evidence/extra/memory.json",
      JSON.stringify(result, null, 2),
    );
  } finally {
    await b.close();
  }
}
