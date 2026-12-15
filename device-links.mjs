import { webkit } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";

const url =
  process.env.BASE || "http://127.0.0.1:3000/story-showcase-studio-staging/";
const dir = process.env.EVIDENCE || "evidence/device";
const browser = await webkit.launch({ executablePath: process.env.WEBKIT });
const report = { url, version: browser.version(), links: [], errors: [] };
try {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 3,
    locale: "ja-JP",
    viewport: { width: 320, height: 568 },
  });
  for (const target of ["A", "B", "C", "C-restart", "D"]) {
    const page = await context.newPage();
    page.on("pageerror", (err) => report.errors.push(err.message));
    const response = await page.goto(url + "#test-" + target);
    assert.equal(response.status(), 200);
    const title = await page.locator(".device h2").innerText();
    assert.equal(title[0], target[0]);
    const active = await page
      .locator(".device nav [aria-pressed=true]")
      .innerText();
    assert.equal(active[0], target[0]);
    const mode = await page
      .locator(".sheet [aria-pressed=true]")
      .allInnerTexts();
    if (target[0] === "C")
      assert(mode[0].startsWith(target === "C" ? "C1" : "C2"));
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    assert.equal(width, 320);
    report.links.push({ target, title, mode, width });
    await page.close();
  }
  assert.deepEqual(report.errors, []);
  console.log(report);
} finally {
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(dir + "/links.json", JSON.stringify(report, null, 2) + "\n");
  await browser.close();
}
