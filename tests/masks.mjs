import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
const base = process.env.BASE ?? "http://127.0.0.1:4354/phase-6b/";
const out =
  (process.env.EVIDENCE ?? "evidence/phase6b/") +
  (base.startsWith("https") ? "pages-masks/" : "masks/");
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
  page.setDefaultTimeout(40000);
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
  const read = async (v = "6b") =>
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
    page.on("dialog", (d) => d.accept("空と花"));
    const summary = (text) =>
      page.locator("summary").filter({ hasText: text }).first().click();
    const change = async (name, n) => {
      await input(name).fill(String(n));
      await input(name).blur();
    };
    const load = async (buffer, ext) => {
      await click("作品と保存");
      await input("作品を読み込む").setInputFiles({
        name: "studio." + ext,
        mimeType: "application/" + ext,
        buffer,
      });
      await page.locator("dialog").waitFor({ state: "hidden" });
      await save();
    };
    await page.goto(base);
    await save();
    await click("追加");
    await summary("エフェクトを追加");
    await input("効果を検索").fill("ローズ");
    await input("効果を検索").blur();
    await button("薔薇のお気に入り").click();
    await input("効果カテゴリ").selectOption("お気に入り");
    await button("薔薇").tap();
    await click("確定して編集");
    await input("素材を差し替え").selectOption("FX004");
    await save();
    const last = async () =>
      (await read()).snapshot.pages[0].layers.at(-1).effect;
    assert.equal((await last()).id, "FX004");
    await input("配置パターン").selectOption("全面");
    await change("密度", 45);
    await summary("手描き・複数範囲");
    const draw = async (name, x, y, w, h, shot = false) => {
      await click(name);
      const paper = await page.locator(".sheetPaper").boundingBox();
      const move = (u, v) =>
        page.mouse.move(paper.x + u * paper.width, paper.y + v * paper.height, {
          steps: 6,
        });
      await move(x, y);
      await page.mouse.down();
      if (name !== "矩形で追加") {
        await move(x + w, y + 0.03);
        await move(x + w - 0.02, y + h);
        await move(x + 0.04, y + h);
      } else await move(x + w, y + h);
      if (shot) {
        const frame = await page.locator(".fxOverlay svg").boundingBox();
        assert.ok(
          Math.abs(frame.width - paper.width) < 3 &&
            Math.abs(frame.height - paper.height) < 3,
        );
        log.frame = frame;
      }
      if (shot) await page.screenshot({ path: out + engine + "-trace.png" });
      await page.mouse.up();
      await save();
    };
    await draw("手描きで追加", 0.05, 0.07, 0.4, 0.6);
    await draw("矩形で追加", 0.53, 0.06, 0.4, 0.59);
    await input("範囲の種類").selectOption("両方");
    await draw("手描きで追加", 0.1, 0.17, 0.24, 0.28, true);
    await draw("矩形で追加", 0.6, 0.18, 0.21, 0.3);
    await change("範囲フェード %", 3);
    await save();
    log.masks = (await last()).masks;
    assert.equal(log.masks.length, 4);
    await draw("描き直す", 0.06, 0.06, 0.36, 0.6);
    assert.notDeepEqual((await last()).masks, log.masks);
    await page
      .locator(".fx.tuning details[open]")
      .getByRole("button", { name: "削除", exact: true })
      .first()
      .click();
    await save();
    assert.equal((await last()).masks.length, 3);
    for (const label of ["元に戻す", "やり直す", "元に戻す", "元に戻す"])
      await click(label);
    await save();
    assert.deepEqual((await last()).masks, log.masks);
    await page.reload();
    await save();
    assert.deepEqual((await last()).masks, log.masks);
    for (const ext of ["json", "zip"]) {
      await click("作品と保存");
      const data = await download(ext === "zip" ? "作品ZIP出力" : "JSON出力");
      await click("閉じる");
      await load(data, ext);
      assert.deepEqual((await last()).masks, log.masks);
    }
    await click("追加");
    if (!(await input("効果カテゴリ").isVisible()))
      await summary("エフェクトを追加");
    await input("効果カテゴリ").selectOption("使用履歴");
    await button("彼岸花").waitFor();
    const start = Date.now();
    await click("深海の夢");
    await click("確定して編集");
    await input("素材を差し替え").waitFor();
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    log.setMs = Date.now() - start;
    await save();
    assert.equal((await last()).id, "FX051");
    await page.screenshot({ path: out + engine + "-set.png" });
    await page.setViewportSize({ width: 1440, height: 960 });
    if (!(await input("効果カテゴリ").isVisible()))
      await summary("エフェクトを追加");
    await input("効果カテゴリ").selectOption("花・植物");
    await input("効果カテゴリ").scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.screenshot({ path: out + engine + "-pc.png" });
    assert.deepEqual(errors, []);
    log.ok = true;
    console.log(engine, log.setMs);
  } catch (e) {
    await page.screenshot({ path: "/workspace/" + engine + "-mask-fail.png" });
    throw e;
  } finally {
    await fs.writeFile(out + engine + ".json", JSON.stringify(log, null, 2));
    await browser.close();
  }
}
