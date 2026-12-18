import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
for (const engine of ["chromium", "webkit", "firefox"]) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage({ viewport: { width: 430, height: 932 } });
    page.setDefaultTimeout(35000);
    await page.goto("http://127.0.0.1:4355/phase-8/");
    const button = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    const desk = page.locator(".desk");
    const tab = (name) =>
      desk.locator("nav").getByText(name, { exact: true }).click();
    const shot = (k) =>
      page.screenshot({
        path: "evidence/phase8/ui/" + engine + "-" + k + ".png",
      });
    await button("作品と保存");
    await page.getByText(/作品管理 ・ AI/).click();
    await tab("ページ");
    await button("複製");
    await tab("出力");
    await page.evaluate(() => {
      const original = HTMLCanvasElement.prototype.toBlob;
      let fault = true;
      HTMLCanvasElement.prototype.toBlob = function (done, ...args) {
        if (fault) {
          fault = false;
          done(null);
          return;
        }
        original.call(
          this,
          (blob) => setTimeout(() => done(blob), window.delay ?? 0),
          ...args,
        );
      };
    });
    await button("画像生成");
    await desk.getByText(/処理終了/).waitFor();
    const files = desk.getByText(/png ·/);
    assert.equal(await files.count(), 1);
    await shot("failure");
    await button("失敗分を再試行");
    await desk.getByText(/処理終了/).waitFor();
    assert.equal(await files.count(), 2);
    await page.evaluate(() => (window.delay = 1200));
    await desk.getByLabel("接頭辞").fill("新版");
    await button("画像生成");
    await button("中断");
    await desk.getByRole("status").filter({ hasText: "中断" }).waitFor();
    await page.evaluate(() => (window.delay = 0));
    await desk.locator("select").first().selectOption("変更");
    await button("画像生成");
    await desk.getByText(/処理終了/).waitFor();
    assert.equal(await files.count(), 2);
    await shot("retried");
    await tab("ページ");
    await button("＋ 空白");
    await tab("分割");
    await desk.getByPlaceholder("600,1200").fill("500");
    await shot("split");
    await button("分割版を追加");
    await desk.waitFor({ state: "hidden" });
    await button("作品と保存");
    await page.getByText(/作品管理 ・ AI/).click();
    await tab("ページ");
    assert.equal(await desk.locator("article").count(), 5);
    await tab("掲載順");
    assert.equal(await desk.getByText(/対象外/).count(), 1);
    await tab("ホーム");
    await button("複製");
    await desk.waitFor({ state: "hidden" });
    await button("作品と保存");
    await page.getByText(/作品管理 ・ AI/).click();
    await button("ゴミ箱へ");
    await button("ゴミ箱");
    await button("復元");
    await desk.getByRole("status").filter({ hasText: "完了" }).waitFor();
    await button("作品一覧へ");
    assert.equal(await desk.locator("article").count(), 2);
    fs.writeFileSync(
      "evidence/phase8/" + engine + "-recovery.json",
      JSON.stringify(
        {
          engine,
          encodingFailure: "1 success + 1 failure",
          retry: 2,
          afterCancel: 2,
          splitPages: 5,
          excluded: 1,
          restoredWorks: 2,
        },
        null,
        2,
      ),
    );
    console.log(engine, "ok");
  } finally {
    await b.close();
  }
}
