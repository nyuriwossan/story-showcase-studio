import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const base = process.env.BASE || "http://127.0.0.1:4354/phase-7/";
const dir = "evidence/phase7/" + (base.startsWith("https") ? "live7/" : "ui/");
fs.mkdirSync(dir, { recursive: true });
for (const engine of (process.env.ENGINE || "chromium,webkit,firefox").split(
  ",",
)) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  const page = await b.newPage({
    locale: "ja-JP",
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: engine !== "firefox",
  });
  const errors = [],
    fonts = [],
    sizes = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (r.url().endsWith(".ttf")) fonts.push(r.url());
  });
  page.setDefaultTimeout(10000);
  const click = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  const labels = (name) => page.getByLabel(name, { exact: true }).first();
  const shot = (name) =>
    page.screenshot({ path: dir + engine + "-" + name + ".png" });
  const dialog = page.locator("dialog");
  const select = (name, id) =>
    dialog
      .getByRole("combobox", { name, exact: true })
      .selectOption(String(id));
  const snapshot = () =>
    page.evaluate(
      async () =>
        new Promise((resolve, reject) => {
          const op = indexedDB.open("story-showcase-studio:editor:staging:v7");
          op.onsuccess = () => {
            const db = op.result,
              tx = db.transaction(["works", "meta"]),
              id = tx.objectStore("meta").get("last");
            id.onsuccess = () => {
              const q = tx.objectStore("works").get(id.result);
              q.onsuccess = () => {
                db.close();
                resolve(q.result.snapshot);
              };
            };
          };
          op.onerror = reject;
        }),
    );
  const saved = async () => {
    await page.waitForTimeout(800);
    await page.waitForFunction(() =>
      document.querySelector(".saveState").textContent.includes("保存済み"),
    );
    return snapshot();
  };
  try {
    if (!base.startsWith("https")) {
      await page.goto(new URL("../phase-6c/", base).href);
      await labels("文字内容").waitFor();
      await shot("before");
      await page.setViewportSize({ width: 1280, height: 860 });
      await shot("before-pc");
      await page.setViewportSize({ width: 390, height: 844 });
    }
    const start = Date.now();
    await page.goto(base);
    await labels("文字内容").waitFor();
    const startup = Date.now() - start;
    const init = await saved(),
      initial = fonts.length;
    assert.equal(initial, 0);
    await shot("after");
    for (const [width, height] of [
      [320, 568],
      [430, 932],
      [844, 390],
      [390, 470],
      [1280, 860],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      if (width === 1280) await shot("after-pc");
      await click("新規作品作成");
      await click("テンプレートから作成");
      await page.waitForTimeout(450);
      const box = await page.evaluate(() => {
        const d = document.querySelector("dialog"),
          top = document.querySelector(".top"),
          btn = document.querySelector(".startWork"),
          f = d.querySelector("footer");
        return {
          head: top.scrollWidth - top.clientWidth,
          dialog: d.scrollWidth - d.clientWidth,
          options:
            d.querySelector(".options").scrollWidth -
            d.querySelector(".options").clientWidth,
          footer: f.getBoundingClientRect().bottom,
          tap: [btn.offsetWidth, btn.offsetHeight],
        };
      });
      sizes.push({ width, height, ...box });
      console.log(engine, width, box);
      await shot("new" + width + "x" + height);
      await click("キャンセル");
    }
    assert.deepEqual(await snapshot(), init);
    await click("新規作品作成");
    await click("16:9");
    await select("背景", 6);
    await labels("背景HEX").fill("#123456");
    await click("テンプレートから作成");
    await select("テーマ", 27);
    await select("作品構成", 0);
    await labels("表題").fill("夜明けの庭");
    await dialog.locator("textarea").first().fill("大切な本文");
    await dialog
      .locator("input[type=file]")
      .first()
      .setInputFiles(["public/lake.webp", "public/dusk.png"]);
    await page.waitForTimeout(650);
    await shot("input");
    await click("作成して編集");
    await dialog.waitFor({ state: "hidden" });
    const created = await saved();
    assert.equal(created.pages.length, 3);
    assert.equal(created.assets.length, 2);
    assert(
      created.pages.every(
        (p) =>
          p.width === 1920 && p.height === 1080 && p.background === "#123456",
      ),
    );
    assert(created.pages[0].layers.some((l) => l.text === "夜明けの庭"));
    await click("テーマ・レイアウト");
    await select("テーマ", 12);
    await select("レイアウト", 88);
    await click("変更前を見る");
    await click("変更後を見る");
    await click("変更を確定");
    const changed = await saved();
    assert(
      changed.pages[0].layers.find((l) => l.text === "夜明けの庭").mark.parked,
    );
    assert.equal(changed.assets.length, 2);
    assert.deepEqual(changed.pages[1], created.pages[1]);
    await click("元に戻す");
    assert.deepEqual(await saved(), created);
    await click("やり直す");
    assert.deepEqual(await saved(), changed);
    await page.reload();
    await page.locator(".startWork").waitFor();
    assert.deepEqual(await saved(), changed);
    await click("テーマ・レイアウト");
    await select("適用範囲", 1);
    await dialog.locator("input[type=checkbox]").nth(1).check();
    await select("背景", 5);
    await click("変更を確定");
    const subset = await saved();
    assert.deepEqual(
      subset.pages.map((q) => q.background),
      ["#151516", "#151516", "#123456"],
    );
    await click("テーマ・レイアウト");
    await select("適用範囲", 2);
    await select("背景", 3);
    await click("変更を確定");
    assert((await saved()).pages.every((q) => q.background === "#000000"));
    await click("新規作品作成");
    await select("背景", 4);
    await dialog.locator("input[type=number]").first().fill("640");
    await dialog.locator("input[type=number]").last().fill("640");
    await click("作成して編集");
    const blank = await saved();
    assert(blank.pages[0].transparent && blank.pages[0].width === 640);
    await click("新規作品作成");
    await click("画像と同じサイズで作成");
    await dialog
      .locator("input[type=file]")
      .first()
      .setInputFiles("public/dusk.png");
    await click("作成して編集");
    const original = await saved();
    assert.equal(original.assets[0].width, original.pages[0].width);
    assert.equal(original.assets[0].height, original.pages[0].height);
    assert.deepEqual(errors, []);
    fs.writeFileSync(
      dir + engine + ".json",
      JSON.stringify(
        { engine, startup, initial, sizes, errors, base, version: b.version() },
        null,
        2,
      ),
    );
    assert(
      sizes.every(
        (s) =>
          s.head <= 1 &&
          s.dialog <= 1 &&
          s.options <= 1 &&
          s.footer <= s.height + 1,
      ),
    );
  } catch (e) {
    console.log(
      errors,
      await dialog.textContent({ timeout: 500 }).catch(() => ""),
    );
    await shot("failure");
    throw e;
  } finally {
    await b.close();
  }
}
