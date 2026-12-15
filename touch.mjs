import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
const records = [];
try {
  for (const width of [320, 390, 430]) {
    const p = await b.newPage({
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 3,
      viewport: { width, height: width === 320 ? 568 : 844 },
    });
    const cd = await p.context().newCDPSession(p);
    const click = (t) =>
      p.getByRole("button", { name: t, exact: true }).click();
    const pause = (ms) => p.waitForTimeout(ms);
    const pose = async () =>
      JSON.parse(await p.locator("[data-pose]").getAttribute("data-pose"))[0];
    await p.goto(
      process.env.BASE ||
        "http://127.0.0.1:3000/story-showcase-studio-staging/",
    );
    await click("操作比較");
    for (const mode of ["Canvas 2D", "Konva"]) {
      await click(mode);
      await p.waitForSelector('output[data-memory]:not([data-memory="0"])');
      await p.evaluate(() => scrollTo(0, 0));
      await pause(300);
      const box = await p.locator(".control").boundingBox();
      const pt = (x, y) => ({
        x: box.x + (x * box.width) / 360,
        y: box.y + (y * box.height) / 640,
      });
      const r = {
        width,
        mode,
        scrollWidth: await p.evaluate(
          () => document.documentElement.scrollWidth,
        ),
      };
      records.push(r);
      assert.equal(r.scrollWidth, width);
      const start = pt(158, 272);
      await p.touchscreen.tap(start.x, start.y);
      await pause(100);
      for (const [kind, x, y, dx, dy] of [
        ["size", 275.6, 389.6, 24, 24],
        ["turn", 158, 121.4, 50, 12],
      ]) {
        await cd.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [pt(x, y)],
        });
        for (let j = 1; j <= 5; j++)
          await cd.send("Input.dispatchTouchEvent", {
            type: "touchMove",
            touchPoints: [pt(x + (dx * j) / 5, y + (dy * j) / 5)],
          });
        await cd.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await pause(150);
        r[kind] = (await pose())[kind];
        await click("位置を戻す");
        r[kind + "Scroll"] = await p.evaluate(() => window.scrollY);
        await p.evaluate(() => scrollTo(0, 0));
        await pause(100);
      }
      console.log(r);
      assert(r.size > 0.76 && Math.abs(r.turn) > 5);
    }
    await p.close();
  }
} finally {
  fs.writeFileSync(
    "evidence/extra/touch.json",
    JSON.stringify(records, null, 2),
  );
  await b.close();
}
