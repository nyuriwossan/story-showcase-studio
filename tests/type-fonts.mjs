import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const base = "http://127.0.0.1:4354/phase-3/";
for (const engine of ["chromium", "webkit", "firefox"]) {
  const browser = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await browser.newPage({ locale: "ja-JP" });
    page.setDefaultTimeout(30000);
    const events = [],
      errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    let blocked = true;
    await page.route("**/fonts/*.ttf", (route) => {
      events.push([route.request().url().split("/").pop(), blocked]);
      return blocked ? route.abort() : route.continue();
    });
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    await page.goto(base);
    await click("フォント");
    assert.equal(events.length, 0);
    await page
      .getByLabel("日本語書体", { exact: true })
      .selectOption("ShipporiMincho");
    await page
      .locator(".typography [role=alert]")
      .filter({ hasText: "読み込み失敗" })
      .first()
      .waitFor();
    blocked = false;
    await click("再確認");
    const ready = () =>
      page.waitForFunction(() =>
        Array.from(document.fonts).some(
          (f) => f.family.includes("ShipporiMincho") && f.status === "loaded",
        ),
      );
    await ready();
    await click("☆ お気に入り");
    await page.waitForTimeout(1100);
    const requests = events.length;
    blocked = true;
    await page.reload();
    await ready();
    assert.equal(events.length, requests);
    await click("フォント");
    for (const cat of ["最近", "お気に入り"]) {
      await page
        .getByRole("combobox", { name: "分類", exact: true })
        .selectOption(cat);
      assert.match(
        await page.locator(".fontList").innerText(),
        /Shippori Mincho/,
      );
    }
    await page.getByLabel("フォント追加").setInputFiles({
      name: "broken.woff",
      mimeType: "font/woff",
      buffer: Buffer.from("invalid"),
    });
    await page
      .locator(".errorLine")
      .filter({ hasText: "書体の読み込みに失敗" })
      .waitFor();
    await ready();
    assert.deepEqual(errors, []);
    await fs.writeFile(
      (process.env.EVIDENCE ?? "evidence/phase3-fix/") +
        engine +
        "-font-cache.json",
      JSON.stringify(
        {
          engine,
          events,
          reloadedWithoutTTFRequest: true,
          favoritesAndHistory: true,
          invalidFileRejected: true,
          errors,
        },
        null,
        2,
      ),
    );
    console.log(engine, "font recovery OK");
  } finally {
    await browser.close();
  }
}
