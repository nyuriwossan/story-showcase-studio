import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
const base = process.env.BASE ?? "http://127.0.0.1:4354/phase-3/";
const out =
  (process.env.EVIDENCE ?? "evidence/phase3-fix/") +
  (base.startsWith("https") ? "pages/" : "mobile/");
await fs.mkdir(out, { recursive: true });
for (const engine of (process.env.ENGINE ?? "webkit,chromium,firefox").split(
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
  page.setDefaultTimeout(15000);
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
  const read = async (v = 3) =>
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
  const download = async (name) => {
    const d = page.waitForEvent("download");
    await click(name);
    return fs.readFile(await (await d).path());
  };
  try {
    if (!base.startsWith("https")) {
      await page.goto(new URL("../phase-2/", base).href);
      await save();
      const old = await read(2),
        prev = await proof();
      await click("作品と保存");
      const buffer = await download("作品ZIP出力");
      await page.goto(base);
      await save();
      await click("作品と保存");
      await input("作品を読み込む").setInputFiles({
        name: "v2.zip",
        mimeType: "application/zip",
        buffer,
      });
      await page.locator("dialog").waitFor({ state: "hidden" });
      await save();
      const migrated = await proof();
      assert.equal(migrated, prev);
      assert.deepEqual(await read(2), old);
      assert.equal((await read()).snapshot.schemaVersion, 3);
      log.migration = { prev, migrated, oldRevision: old.revision };
      await click("レイヤー");
      await page
        .locator(".stack")
        .getByRole("button", { name: "タイトル", exact: true })
        .click();
      await click("編集");
    } else {
      await page.goto(base);
      await save();
    }
    const content = input("文字内容");
    await content.fill("冬の約束");
    await click("縦書き");
    await input("高さ").fill("400");
    await input("高さ").blur();
    await input("文字サイズ").fill("52");
    await input("文字サイズ").blur();
    await content.focus();
    await content.evaluate((el) => {
      el.setSelectionRange(2, 4);
      document.dispatchEvent(new Event("selectionchange"));
    });
    await click("部分・ルビ");
    await input("読み").fill("やくそく");
    await click("ルビを適用");
    await click("太字にする");
    await save();
    const layer = async () =>
      (await read()).snapshot.pages[0].layers.find(
        (l) => l.name === "タイトル",
      );
    assert.equal((await layer()).rich.rubies[0].start, 2);
    await content.focus();
    await content.evaluate((el) => {
      el.setSelectionRange(0, 0);
      el.dispatchEvent(
        new CompositionEvent("compositionstart", { bubbles: true }),
      );
      Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      ).set.call(el, "あ冬の約束");
      el.dispatchEvent(
        new InputEvent("input", {
          bubbles: true,
          isComposing: true,
          inputType: "insertCompositionText",
          data: "あ",
        }),
      );
    });
    await save();
    assert.equal((await layer()).text, "冬の約束");
    await content.evaluate((el) => {
      Object.getOwnPropertyDescriptor(
        HTMLTextAreaElement.prototype,
        "value",
      ).set.call(el, "初冬の約束");
      el.setSelectionRange(1, 1);
      el.dispatchEvent(
        new CompositionEvent("compositionend", { bubbles: true, data: "初" }),
      );
    });
    assert.equal(await content.evaluate((el) => el.selectionStart), 1);
    await save();
    assert.equal((await layer()).rich.rubies[0].start, 3);
    assert.equal((await layer()).rich.runs[0].start, 3);
    assert.equal((await layer()).rich.vertical, true);
    await click("元に戻す");
    assert.equal(await content.inputValue(), "冬の約束");
    await click("やり直す");
    assert.equal(await content.inputValue(), "初冬の約束");
    log.simulatedIME = { caret: 1, rubyStart: 3, undoRedo: true };
    await click("スタイル");
    await click("王宮の金文字");
    await page.waitForFunction(
      () =>
        Array.from(document.fonts).some(
          (f) => f.family.includes("ShipporiMincho") && f.status === "loaded",
        ),
      null,
      { timeout: 60000 },
    );
    await input("スタイル名").fill("自作の金");
    await click("この作品に保存");
    await click("自作の金");
    await save();
    assert.equal((await layer()).rich.vertical, true);
    await page.locator(".panels").evaluate((p) => (p.scrollTop = 0));
    await page.screenshot({ path: out + engine + ".png" });
    const first = await proof();
    await page.reload();
    await save();
    await page.waitForFunction(() => document.fonts.size > 0);
    assert.equal(await proof(), first);
    log.restore = first;
    const sizes = {};
    for (const t of [
      "基本",
      "文字枠・変形",
      "組版・枠",
      "部分・ルビ",
      "文字装飾",
      "背面",
      "特殊配置",
      "スタイル",
      "Markdown",
      "フォント",
    ]) {
      await click(t);
      sizes[t] = await page.locator(".typography").evaluate((n) => {
        const controls = [...n.querySelectorAll("button,select,summary,input")]
          .map((c) => c.getBoundingClientRect())
          .filter((b) => b.width > 0);
        return {
          count: controls.length,
          min: Math.min(...controls.map((b) => Math.min(b.width, b.height))),
          overflow: n.scrollWidth - n.clientWidth,
          preview: document.querySelector(".sheetPaper").getBoundingClientRect()
            .top,
        };
      });
    }
    log.sizes = sizes;
    assert.ok(
      Object.values(sizes).every((v) => v.min >= 43.9 && v.overflow <= 1),
    );
    if (!base.startsWith("https")) {
      log.formats = [];
      for (const file of [
        "public/test.ttf",
        process.env.TEST_OTF ??
          "/usr/share/fonts/opentype/urw-base35/C059-Roman.otf",
        process.env.TEST_WOFF ?? "/tmp/test.woff",
        process.env.TEST_WOFF2 ??
          "/usr/share/blender/datafiles/fonts/Inter.woff2",
      ]) {
        const n = await page.evaluate(() => document.fonts.size);
        await input("フォント追加").setInputFiles(file);
        await page.waitForFunction((n) => document.fonts.size > n, n);
        log.formats.push(file.split(".").at(-1));
      }
      await click("欧文に適用");
      await save();
      const id = (await layer()).rich.latin;
      assert.ok(id.startsWith("local_"));
      await page.reload();
      await save();
      await click("フォント");
      await page.waitForFunction(() =>
        document
          .querySelector('[aria-label="欧文書体"]')
          ?.value.startsWith("local_"),
      );
      assert.equal(await input("欧文書体").inputValue(), id);
    }
    assert.deepEqual(errors, []);
    console.log(engine, "UI OK");
  } catch (e) {
    console.error(
      await page
        .locator("body")
        .innerText()
        .then((x) => x.slice(-900)),
    );
    await page.screenshot({ path: "/tmp/" + engine + "-error.png" });
    throw e;
  } finally {
    await fs.writeFile(out + engine + ".json", JSON.stringify(log, null, 2));
    await browser.close();
  }
}
