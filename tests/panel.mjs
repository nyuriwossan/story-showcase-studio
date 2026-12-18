import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
const base = process.env.BASE ?? "http://127.0.0.1:4354/phase-6c/";
const out =
  (process.env.EVIDENCE ?? "evidence/phase6c/") +
  (base.startsWith("https") ? "live-panel/" : "panel/");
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
    await page.goto(base);
    await input("文字内容").waitFor();
    await save();
    const source = await snap(),
      initial = await proof(),
      text = await input("文字内容").inputValue();
    const current = async () => (await layers()).find((l) => l.text === text);
    await shot("open");
    log.sizes = [];
    const fold = () => button("パネルを折りたたむ").tap();
    const expand = () => button("パネルを開く").tap();
    const zoom = () => page.locator(".zoomText").textContent();
    const plane = () => page.locator(".workplane").boundingBox();
    for (const [width, height] of [
      [320, 568],
      [430, 932],
      [844, 390],
      [390, 470],
      [390, 844],
    ]) {
      await page.setViewportSize({ width, height });
      await tick();
      const open = await plane();
      await fold();
      await tick();
      const closed = await plane();
      const boxes = await page
        .locator(".viewbar :is(button,select):visible")
        .evaluateAll((els) =>
          els.map((e) => {
            const { x, y, width, height } = e.getBoundingClientRect();
            return { name: e.getAttribute("aria-label"), x, y, width, height };
          }),
        );
      log.sizes.push({ width, height, open, closed, boxes });
      assert.ok(
        closed.width * closed.height > open.width * open.height,
        JSON.stringify(log.sizes.at(-1)),
      );
      for (const n of [
        "パネルを開く",
        "手のひらツール",
        "縮小",
        "拡大",
        "全体を表示",
        "プレビュー画質",
        "完成プレビュー",
      ]) {
        const b = boxes.find((b) => b.name === n);
        assert.ok(
          b &&
            b.width >= 44 &&
            b.height >= 44 &&
            b.x >= -0.5 &&
            b.x + b.width <= width + 0.5 &&
            b.y > closed.y + closed.height - 1 &&
            b.y + b.height < height - 42,
          JSON.stringify(log.sizes.at(-1)),
        );
      }
      await shot("folded-" + width + "-" + height);
      await click("手のひらツール");
      await click("手のひらツール");
      await click("拡大");
      const z = await zoom();
      assert.notEqual(z, "100%");
      await input("プレビュー画質").selectOption("軽量");
      await expand();
      assert.equal(await zoom(), z);
      await click("全体を表示");
      assert.equal(await zoom(), "100%");
    }
    await input("パネル高さ").selectOption("2");
    await click("フォント");
    await input("見本文字").fill("月夜の散歩 Moon");
    const search = input("書体を検索");
    const ready = page.locator(".typeTrial .primary:enabled");
    log.ms = [];
    async function pick(name) {
      const b = page
        .locator(".fontList button")
        .filter({ hasText: name })
        .first();
      await b.scrollIntoViewIfNeeded();
      const start = Date.now();
      await b.tap();
      await ready.waitFor({ timeout: 45000 });
      await tick();
      log.ms.push([name, Date.now() - start]);
      assert.ok((await page.locator(".typeTrial").innerText()).includes(name));
    }
    await search.fill("Mincho");
    await pick("Hina Mincho");
    await pick("Zen Old Mincho");
    await pick("Hina Mincho");
    await click("☆ お気に入り");
    const position = () => page.locator(".panels").evaluate((e) => e.scrollTop);
    const pos = await position();
    assert.ok(pos > 0);
    await shot("font");
    await fold();
    await click("編集");
    await ready.waitFor();
    assert.equal(await input("パネル高さ").inputValue(), "2");
    assert.equal(await search.inputValue(), "Mincho");
    assert.equal(await input("見本文字").inputValue(), "月夜の散歩 Moon");
    log.scroll = [pos, await position()];
    assert.ok(
      Math.abs(log.scroll[0] - log.scroll[1]) <= 1,
      JSON.stringify(log.scroll),
    );
    assert.equal(await proof(), initial);
    assert.deepEqual(await snap(), source);
    await click("キャンセル");
    assert.deepEqual(await snap(), source);
    await search.fill("");
    if (!base.startsWith("https")) {
      const bad = "**/fonts/Yomogi.ttf";
      await page.route(bad, (r) => r.fulfill({ body: "corrupt" }));
      await search.fill("Yomogi");
      await page.locator(".fontList button").first().click();
      await button("再取得").waitFor();
      assert.equal(await ready.count(), 0);
      await shot("failed");
      await page.unroute(bad);
      await click("再取得");
      await ready.waitFor();
      await click("キャンセル");
      log.retry = true;
      await search.fill("");
    }
    await pick("Klee One");
    await click("確定");
    await save();
    assert.equal((await current()).rich.ja, "KleeOne");
    const changed = await proof();
    assert.notEqual(initial, changed);
    await click("元に戻す");
    await save();
    assert.deepEqual(await snap(), source);
    await click("やり直す");
    await save();
    assert.equal(await proof(), changed);
    await click("スタイル");
    const style = async (name) => {
      await page
        .locator(".styleChoices button")
        .filter({ hasText: name })
        .click();
      await ready.waitFor({ timeout: 45000 });
    };
    await style("手紙風");
    await style("墨書");
    await shot("style");
    assert.equal(await proof(), changed);
    await click("確定");
    await save();
    assert.equal((await current()).rich.ja, "YujiBoku");
    await input("スタイル名").fill("旅路");
    await click("この作品に保存");
    await save();
    await style("旅路");
    await click("キャンセル");
    const styleProof = await proof(),
      saved = await snap();
    await click("追加");
    await summary("図形・装飾を追加");
    await input("装飾カテゴリ").selectOption("飾り枠");
    await click("ゴシックを配置");
    const name = await page.locator(".trial [role=status]").textContent();
    await fold();
    await expand();
    assert.equal(
      await page.locator(".trial [role=status]").textContent(),
      name,
    );
    await click("キャンセル");
    assert.deepEqual(await snap(), saved);
    await page.route("**/fonts/*.ttf", (r) => r.abort());
    await page.reload();
    await input("文字内容").waitFor();
    await page.waitForFunction(() => document.fonts.size > 0);
    assert.equal(await proof(), styleProof);
    assert.deepEqual(errors, []);
    Object.assign(log, { initial, changed, styleProof, cache: true, ok: true });
    console.log(engine, log.ms);
  } catch (e) {
    await shot("error");
    throw e;
  } finally {
    await fs.writeFile(out + engine + ".json", JSON.stringify(log, null, 2));
    await browser.close();
  }
}
