import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
const base = process.env.BASE ?? "http://127.0.0.1:4354/phase-6b/";
const out =
  (process.env.EVIDENCE ?? "evidence/phase6b/") +
  (base.startsWith("https") ? "pages/" : "fx-ui/");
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
    if (!base.startsWith("https")) {
      await page.goto(new URL("../phase-3/", base).href);
      await input("文字内容").fill("星降る湖");
      await click("縦書き");
      await change("文字サイズ", 56);
      await change("X", 640);
      await change("Y", 318);
      await save();
      const old = await read(3),
        before = await proof();
      await click("作品と保存");
      const v3 = await download("作品ZIP出力");
      await page.goto(base);
      await save();
      await load(v3, "zip");
      assert.deepEqual(await read(3), old);
      assert.equal((await read()).snapshot.schemaVersion, 6);
      const after = await proof();
      assert.equal(before, after);
      log.v3 = { before, after, zip: v3.length };
    } else {
      await page.goto(base);
      await save();
    }
    await click("追加");
    await summary("エフェクトを追加");
    await input("効果カテゴリ").selectOption("花・植物");
    await button("桜").tap();
    await click("確定して編集");
    await input("密度").waitFor();
    await change("密度", 73);
    await save();
    const latest = async () => (await read()).snapshot.pages[0].layers.at(-1);
    const initial = await latest();
    assert.equal(initial.effect.count, 73);
    await button("再配置").tap();
    await save();
    const seed = (await latest()).effect.seed;
    assert.notEqual(seed, initial.effect.seed);
    await click("元に戻す");
    await save();
    assert.equal((await latest()).effect.seed, initial.effect.seed);
    await click("やり直す");
    await save();
    assert.equal((await latest()).effect.seed, seed);
    await summary("詳細設定・粒子");
    await change("シード", 1234);
    await click("シードをリセット");
    assert.equal(+(await input("シード").inputValue()), initial.effect.seed);
    await summary("詳細設定・粒子");
    await click("密度をリセット");
    assert.equal(+(await input("密度").inputValue()), 66);
    await input("配置パターン").selectOption("両端");
    await page.locator(".panels").evaluate((el) => el.scrollTo(0, 0));
    await page.screenshot({ path: out + engine + "-phone.png" });
    log.mobile = await page.locator(".tuning").evaluate((el) => {
      const nodes = Array.from(
        el.querySelectorAll("select,button,input,summary"),
      )
        .map((n) => n.getBoundingClientRect())
        .filter((o) => o.height > 0);
      return {
        n: nodes.length,
        min: Math.min(...nodes.map((o) => Math.min(o.width, o.height))),
        overflow: el.scrollWidth - el.clientWidth,
      };
    });
    assert.ok(
      log.mobile.min >= 44 && log.mobile.overflow === 0,
      JSON.stringify(log.mobile),
    );
    await summary("配置・除外");
    await input("除外").selectOption("両方");
    await click("除外枠をプレビューで指定");
    const paper = await page.locator(".sheetPaper").boundingBox();
    await page.mouse.move(
      paper.x + 0.4 * paper.width,
      paper.y + 0.2 * paper.height,
    );
    await page.mouse.down();
    await page.mouse.move(
      paper.x + 0.8 * paper.width,
      paper.y + 0.63 * paper.height,
      { steps: 5 },
    );
    await page.mouse.up();
    log.drag = +(await input("除外幅 %").inputValue());
    assert.ok(Math.abs(log.drag - 40) < 2, JSON.stringify(log));
    await click("元に戻す");
    assert.equal(+(await input("除外幅 %").inputValue()), 30);
    await change("除外幅 %", 55);
    await summary("境界フェード");
    await change("全周 %", 24);
    await click("効果セットを作品に保存");
    await save();
    const snap = (await read()).snapshot;
    assert.equal(snap.sets[0].layers[0].effect.hole.w, 55);
    assert.deepEqual(snap.sets[0].layers[0].effect.fade, [24, 24, 24, 24]);
    const expected = await proof();
    await page.reload();
    await save();
    assert.equal(await proof(), expected);
    log.roundTrip = { expected };
    for (const ext of ["json", "zip"]) {
      await click("作品と保存");
      const bytes = await download(ext === "json" ? "JSON出力" : "作品ZIP出力");
      await click("閉じる");
      await load(bytes, ext);
      assert.deepEqual((await read()).snapshot.sets, snap.sets);
      assert.equal(await proof(), expected);
      log.roundTrip[ext] = bytes.length;
    }
    await page.setViewportSize({ width: 1440, height: 960 });
    if (!(await button("春の訪れ").isVisible()))
      await summary("エフェクトを追加");
    await click("春の訪れ");
    await click("確定して編集");
    await input("適用範囲").selectOption("free");
    await change("幅", 520);
    await change("高さ", 620);
    const r = await page.locator(".sheetPaper").boundingBox();
    const x = r.x + r.width / 2,
      y = r.y + r.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 45, y + 52, { steps: 8 });
    await page.mouse.up();
    await save();
    log.moved = (await latest()).x;
    assert.ok(log.moved > 410, String(log.moved));
    await click("選択レイヤーをリセット");
    await save();
    assert.equal((await latest()).effect.target, "page");
    await click("複製");
    await save();
    const copy = await latest();
    assert.ok(copy.name.includes("コピー"));
    await click(copy.name + "を非表示");
    await click(copy.name + "を表示");
    await click(copy.name + "をロック");
    assert.ok(await button("削除").isDisabled());
    await click("ロックを解除");
    await click("削除");
    await save();
    await click("空と花 · 1枚");
    await click("確定して編集");
    await save();
    assert.deepEqual((await latest()).effect, snap.sets[0].layers[0].effect);
    await page.locator(".left").evaluate((el) => el.scrollTo(0, 0));
    await page.locator(".right").evaluate((el) => el.scrollTo(0, 0));
    await page.screenshot({ path: out + engine + "-pc.png" });
    await input("粒子画像").setInputFiles([
      "staging-dist/quality/alpha.png",
      "staging-dist/quality/detail.png",
    ]);
    await input("シルエット着色").waitFor();
    await input("シルエット着色").check();
    await save();
    assert.equal((await latest()).effect.mix.length, 2);
    log.setAndUpload = true;
    assert.deepEqual(errors, []);
    console.log(engine, log.mobile, log.moved, "OK");
  } finally {
    await fs.writeFile(
      out + engine + "-effects.json",
      JSON.stringify(log, null, 2),
    );
    await browser.close();
  }
}
