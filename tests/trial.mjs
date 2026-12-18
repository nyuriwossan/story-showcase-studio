import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
const base = process.env.BASE ?? "http://127.0.0.1:4354/phase-6c/";
const out =
  (process.env.EVIDENCE ?? "evidence/phase6c/") +
  (base.startsWith("https") ? "live/" : "trial/");
await fs.mkdir(out, { recursive: true });
for (const engine of (process.env.ENGINE ?? "chromium,webkit,firefox").split(
  ",",
)) {
  const browser = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    locale: "ja-JP",
    isMobile: engine !== "firefox",
  });
  const errors = [],
    log = { engine, base, version: browser.version(), errors };
  page.setDefaultTimeout(17000);
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (
      r.method() !== "GET" ||
      (r.url().startsWith("http") &&
        !r.url().startsWith(new URL("../", base).href))
    )
      errors.push("external request");
  });
  const button = (name) =>
    page.getByRole("button", { name, exact: true }).first();
  const click = (name) => button(name).click();
  const input = (name) => page.getByLabel(name, { exact: true });
  const save = async () => {
    await page.waitForTimeout(760);
    await page.waitForFunction(() =>
      document.querySelector(".saveState")?.textContent.includes("保存済み"),
    );
  };
  const read = async (v = "6c") =>
    page.evaluate(
      (v) =>
        new Promise((resolve, reject) => {
          const op = indexedDB.open(
            "story-showcase-studio:editor:staging:v" + v,
          );
          op.onsuccess = () => {
            const db = op.result,
              tx = db.transaction(["works", "meta"]),
              key = tx.objectStore("meta").get("last");
            key.onsuccess = () => {
              const w = tx.objectStore("works").get(key.result);
              w.onsuccess = () => {
                db.close();
                resolve(w.result);
              };
            };
          };
          op.onerror = () => reject(op.error);
        }),
      v,
    );
  const proof = async () => {
    await click("完成プレビュー");
    const url = await page
      .locator(".previewBox canvas")
      .evaluate((el) => el.toDataURL());
    await click("編集画面に戻る");
    return createHash("sha256").update(url).digest("hex");
  };
  const shot = async (name) =>
    page.screenshot({ path: out + engine + "-" + name + ".png" });
  const summary = async (name) =>
    page.locator("summary").filter({ hasText: name }).first().click();
  const snap = async () => (await read()).snapshot;
  const layers = async () => (await snap()).pages[0].layers;
  const last = async () => (await layers()).at(-1);
  const tick = () =>
    page.evaluate(
      () =>
        new Promise((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r())),
        ),
    );
  try {
    if (!base.startsWith("https")) {
      await page.goto(new URL("../phase-6b/", base).href);
      await input("文字内容").waitFor();
      await click("追加");
      await summary("図形・装飾を追加");
      await button("アンティークを配置").scrollIntoViewIfNeeded();
      await page.waitForTimeout(450);
      await shot("before");
    }
    await page.goto(base);
    await input("文字内容").waitFor();
    await save();
    const source = await snap(),
      count = (await layers()).length,
      proof1 = await proof();
    await click("追加");
    await summary("図形・装飾を追加");
    const trial = page.locator(".trial");
    const nav = page.locator(".tabbar");
    log.sizes = [];
    for (const [width, height] of [
      [320, 568],
      [430, 932],
      [844, 390],
      [390, 470],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForFunction(
        (h) =>
          Math.abs(
            document.querySelector(".tabbar").getBoundingClientRect().bottom -
              h,
          ) < 4,
        height,
      );
      const bounds = await nav.evaluate((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        const b = [...el.querySelectorAll("button")].map((o) =>
          o.getBoundingClientRect(),
        );
        return {
          x,
          y,
          width,
          height,
          low: Math.min(...b.map((o) => Math.min(o.width, o.height))),
          right: Math.max(...b.map((o) => o.right)),
          left: b[0].left,
          bottom: y + height,
          overflow: document.body.scrollWidth - innerWidth,
        };
      });
      log.sizes.push({ width, height, bounds });
      assert.ok(
        bounds.low >= 44 &&
          bounds.right <= width + 0.5 &&
          bounds.overflow <= 0 &&
          Math.abs(bounds.bottom - height) < 4,
        JSON.stringify(log.sizes),
      );
      await shot(width + "-" + height);
    }
    await click("戻るボタンの左右切替");
    assert.ok((await button("戻る").boundingBox()).x > 290);
    await click("戻るボタンの左右切替");
    await input("装飾カテゴリ").selectOption("飾り枠");
    await click("ゴシックのお気に入り");
    await input("装飾カテゴリ").selectOption("お気に入り");
    await click("ゴシックを配置");
    await click("戻る");
    assert.equal(await input("装飾カテゴリ").inputValue(), "お気に入り");
    assert.equal(
      await button("ゴシックのお気に入り").getAttribute("aria-pressed"),
      "true",
    );
    await input("装飾を検索").fill("飾り枠");
    await input("装飾を検索").blur();
    const pick = (id) =>
      page.locator(".dcGrid button[title]").filter({ hasText: id }).first();
    const times = [];
    for (const name of [
      "バロック",
      "ロココ",
      "ゴシック",
      "アールデコ",
      "薔薇",
      "レース",
    ]) {
      await pick(name).scrollIntoViewIfNeeded();
      const start = Date.now();
      await pick(name).click();
      await trial.getByRole("status").filter({ hasText: name }).waitFor();
      await tick();
      times.push(Date.now() - start);
    }
    log.switchMs = times;
    await page.waitForTimeout(850);
    assert.deepEqual(await snap(), source);
    assert.equal(await proof(), proof1);
    log.clean = true;
    await shot("compare");
    const scroll = () =>
      page
        .locator(".dcGrid")
        .evaluate((el) => [el.scrollTop, el.closest(".panels").scrollTop]);
    const pos = await scroll();
    await click("キャンセル");
    assert.deepEqual(await snap(), source);
    await pick("レース").click();
    const board = async () => {
      await tick();
      const c = page.locator('.sheetPaper canvas[data-pass="proof"]').first();
      return createHash("sha256")
        .update(await c.evaluate((el) => el.toDataURL()))
        .digest("hex");
    };
    const pos2 = await scroll();
    log.preview = await board();
    await click("素材を追加");
    await save();
    assert.equal((await layers()).length, count + 1);
    log.committed = await board();
    assert.equal(log.preview, log.committed);
    const original = await last();
    assert.equal(original.decor.id, "DC007");
    assert.equal(await input("装飾を検索").inputValue(), "飾り枠");
    assert.equal(await input("装飾カテゴリ").inputValue(), "すべて");
    log.positions = [pos, pos2, await scroll()];
    assert.equal(log.positions[2][0], pos2[0]);
    await click("元に戻す");
    await save();
    assert.equal((await layers()).length, count);
    await click("やり直す");
    await save();
    assert.equal((await last()).id, original.id);
    await click("編集");
    await input("連動対象").selectOption("page");
    await click("戻る");
    await pick("バロック").click();
    await click("差し替えて試す");
    await tick();
    await pick("ゴシック").click();
    await click("差し替え");
    await save();
    const swapped = await last();
    assert.equal(swapped.id, original.id);
    assert.equal(swapped.decor.id, "DC002");
    assert.equal(swapped.decor.target, "page");
    assert.equal(swapped.opacity, original.opacity);
    await click("元に戻す");
    await save();
    assert.equal((await last()).decor.id, "DC007");
    await click("やり直す");
    await save();
    assert.equal((await last()).decor.id, "DC002");
    const combo = (name) =>
      page
        .locator(".combos")
        .getByRole("button", { name, exact: true })
        .click();
    await combo("王宮の肖像");
    await combo("古き洋館");
    await click("素材を追加");
    await save();
    assert.equal((await layers()).length, count + 5);
    await combo("花園");
    await click("差し替え");
    await save();
    assert.equal((await layers()).length, count + 4);
    await click("元に戻す");
    await save();
    assert.equal((await layers()).length, count + 5);
    await summary("エフェクトを追加");
    await input("効果を検索").fill("FX00");
    await input("効果を検索").blur();
    const fx = (name) =>
      page
        .locator(".fx.shelf")
        .getByRole("button", { name, exact: true })
        .click();
    await fx("薔薇");
    await fx("藤");
    await click("キャンセル");
    await fx("桜");
    await click("素材を追加");
    await save();
    const first = await last();
    await fx("藤");
    await click("差し替え");
    await save();
    assert.equal((await last()).id, first.id);
    assert.equal((await last()).effect.id, "FX003");
    assert.equal((await last()).effect.placement, first.effect.placement);
    await fx("因習の里");
    await fx("春の訪れ");
    await click("素材を追加");
    await save();
    assert.equal((await layers()).length, count + 8);
    await fx("深海の夢");
    await click("差し替え");
    await save();
    assert.equal((await layers()).length, count + 9);
    await click("元に戻す");
    await save();
    assert.equal((await layers()).length, count + 8);
    await input("選んだ素材をすぐ追加").check();
    await fx("藤");
    await save();
    assert.equal((await layers()).length, count + 9);
    assert.equal(await trial.count(), 0);
    await input("選んだ素材をすぐ追加").uncheck();
    await page.setViewportSize({ width: 1440, height: 960 });
    await fx("桜");
    await tick();
    await shot("pc");
    await click("確定して編集");
    await save();
    assert.equal((await last()).effect.id, "FX001");
    await click("選択レイヤーをリセット");
    await save();
    assert.deepEqual(errors, []);
    log.ok = true;
    console.log(engine, log.switchMs);
  } catch (e) {
    await shot("fail");
    throw e;
  } finally {
    await fs.writeFile(out + engine + ".json", JSON.stringify(log, null, 2));
    await browser.close();
  }
}
