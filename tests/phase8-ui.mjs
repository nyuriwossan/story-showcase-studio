import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const dir = "evidence/phase8/" + (process.env.BASE ? "live/" : "ui/");
fs.mkdirSync(dir, { recursive: true });
for (const engine of (process.env.ENGINE ?? "chromium,webkit,firefox").split(
  ",",
)) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: engine !== "firefox",
    locale: "ja-JP",
  });
  const errors = [],
    fonts = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("request", (r) => {
    if (r.url().endsWith(".ttf")) fonts.push(r.url());
  });
  p.on("dialog", (d) => d.accept());
  const shot = (k) => p.screenshot({ path: dir + engine + "-" + k + ".png" });
  const button = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  const desk = p.locator(".desk");
  const tab = (k) => desk.locator("nav").getByText(k, { exact: true }).click();
  async function enter() {
    await button("作品と保存");
    await p.getByText(/作品管理 ・ AI/).click();
  }
  const base = process.env.BASE ?? "http://127.0.0.1:4355/phase-8/";
  try {
    p.setDefaultTimeout(35000);
    if (!process.env.BASE) {
      await p.goto(new URL("../phase-7/", base).href);
      await p.getByLabel("文字内容", { exact: true }).waitFor();
      await shot("before");
    }
    await p.goto(base);
    const detail = p.getByText("内部パラメータを表示", { exact: true });
    await detail.waitFor();
    await shot("after");
    assert.equal(fonts.length, 0);
    const proof = async () => {
      await button("完成プレビュー");
      const bytes = await p
        .locator(".previewBox canvas")
        .evaluate((c) => c.toDataURL());
      await button("編集画面に戻る");
      return bytes;
    };
    const pixels = await proof();
    const undo = async () =>
      p.getByLabel("元に戻す", { exact: true }).first().isDisabled();
    const history = await undo();
    await detail.click();
    assert.equal(await undo(), history);
    assert.ok((await proof()) === pixels);
    assert.ok(await p.getByLabel("X", { exact: true }).first().isVisible());
    await shot("detail");
    await p.reload();
    await detail.waitFor();
    assert.equal(await detail.locator("input").isChecked(), true);
    await detail.click();
    await p
      .getByLabel("画像ファイル", { exact: true })
      .setInputFiles("tests/media/alpha.png");
    await button("切り抜き位置");
    await p.getByText("内部画像を操作中").waitFor();
    await shot("crop");
    await button("マスク");
    await button("外枠");
    await enter();
    await tab("ページ");
    await button("複製");
    await shot("pages");
    await tab("掲載順");
    await button("＋ Markdown");
    await desk.locator("textarea").fill("# 風の手紙\n**第一章**");
    await desk.locator("article").last().getByText("↑").click();
    await tab("掲載先");
    await button("複製");
    await desk.locator("summary").click();
    await desk
      .locator("input[type=file]")
      .setInputFiles("tests/media/detail.png");
    const canvas = desk.locator("canvas");
    await p.waitForFunction(
      () => document.querySelector(".desk canvas").width === 1440,
    );
    await canvas.click({ position: { x: 30, y: 40 } });
    await desk.getByText(/保存・プロファイル登録/).click();
    await shot("picker");
    await tab("プレビュー");
    await button("320");
    await p.waitForFunction(
      () => !document.querySelector(".desk").innerText.includes("距離 …"),
    );
    await shot("preview");
    await tab("出力");
    await button("画像生成");
    await desk.getByText(/処理終了/).waitFor();
    assert.equal(await desk.getByText(/png ·/).count(), 2);
    await shot("export");
    await desk.locator("select").first().selectOption("変更");
    await button("画像生成");
    await desk.getByText(/処理終了/).waitFor();
    assert.equal(await desk.getByText(/png ·/).count(), 0);
    await tab("素材");
    await button("素材登録");
    await desk.getByText("過去版プレビュー").first().waitFor();
    await tab("ホーム");
    await button("名前付き保存版を作成");
    await desk
      .getByText(/手動 ·/)
      .first()
      .waitFor();
    await shot("home");
    await tab("バックアップ");
    const pending = p.waitForEvent("download");
    await button("全データZIP");
    const file = await (await pending).path();
    await desk.locator("input[type=file]").setInputFiles(file);
    await desk.getByText(/検査済み/).waitFor();
    await shot("backup");
    await button("キャンセル");
    for (const [width, height] of [
      [320, 568],
      [430, 932],
      [844, 390],
      [390, 470],
      [1280, 860],
    ]) {
      await p.setViewportSize({ width, height });
      await tab("プレビュー");
      assert.ok(
        await desk.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
      );
      await shot(width + "x" + height);
    }
    if (engine === "chromium" && !process.env.BASE) {
      await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
      await p.context().setOffline(true);
      await p.reload();
      await detail.waitFor();
      await shot("offline");
    }
    assert.deepEqual(errors, []);
    console.log(engine, "OK");
  } catch (e) {
    console.log(
      (await desk.innerText({ timeout: 1000 }).catch(() => "")).slice(-420),
      errors,
    );
    await shot("error");
    throw e;
  } finally {
    await b.close();
  }
}
