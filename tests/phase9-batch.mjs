import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import { unzipSync } from "fflate";

for (const engine of ["chromium", "webkit", "firefox"]) {
  const browser = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 430, height: 932 },
    });
    page.setDefaultTimeout(90000);
    await page.goto("http://127.0.0.1:4355/phase-9/");
    const button = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    const desk = page.locator(".desk");
    const tab = (name) =>
      desk.locator("nav").getByText(name, { exact: true }).click();
    await page
      .getByLabel("画像ファイル", { exact: true })
      .setInputFiles("tests/media/detail.png");
    await page.getByText("切り抜き位置", { exact: true }).first().waitFor();
    await button("作品と保存");
    await page.getByText(/作品管理 ・ AI/).click();
    await tab("ページ");
    for (let n = 1; n < 10; n++) await button("複製");
    assert.equal(await desk.locator("article").count(), 10);
    await tab("出力");
    const start = performance.now();
    await button("画像生成");
    await desk.getByText(/処理終了/).waitFor();
    const ms = Math.round(performance.now() - start);
    assert.equal(await desk.getByText(/png ·/).count(), 10);
    const pending = page.waitForEvent("download");
    await button("画像ZIP");
    const zip = fs.readFileSync(await (await pending).path());
    const files = unzipSync(zip);
    assert.ok(files["guide.md"].length);
    const entries = Object.entries(files)
      .filter(([name]) => name.endsWith(".png"))
      .map(([name, data]) => {
        const bytes = Buffer.from(data);
        assert.equal(bytes.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
        assert.equal(bytes.subarray(-8, -4).toString(), "IEND");
        return {
          name,
          bytes: bytes.length,
          width: bytes.readUInt32BE(16),
          height: bytes.readUInt32BE(20),
        };
      });
    assert.equal(entries.length, 10);
    fs.writeFileSync(
      "evidence/phase9/" + engine + "-batch.json",
      JSON.stringify(
        {
          engine,
          ms,
          zip: zip.length,
          guide: files["guide.md"].length,
          entries,
        },
        null,
        2,
      ),
    );
    console.log(engine, ms, zip.length, entries[0]);
  } finally {
    await browser.close();
  }
}
