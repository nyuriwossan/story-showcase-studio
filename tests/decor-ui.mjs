import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
const base = process.env.BASE ?? "http://127.0.0.1:4354/phase-6c/";
const out =
  (process.env.EVIDENCE ?? "evidence/phase6c/") +
  (base.startsWith("https") ? "pages/" : "decor-ui/");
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
  page.setDefaultTimeout(25000);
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
      await page.goto(new URL("../phase-6b/", base).href);
      await click("追加");
      await summary("エフェクトを追加");
      await button("彼岸花").tap();
      await click("確定して編集");
      await change("密度", 73);
      await save();
      const old = await read("6b"),
        before = await proof();
      await click("作品と保存");
      const v6b = await download("作品ZIP出力");
      await page.goto(base);
      await save();
      await load(v6b, "zip");
      assert.deepEqual(await read("6b"), old);
      assert.equal((await read()).snapshot.schemaVersion, 6);
      const after = await proof();
      assert.equal(before, after);
      log.v6b = { before, after, zip: v6b.length };
    } else {
      await page.goto(base);
      await save();
    }
    const latest = async () => (await read()).snapshot.pages[0].layers.at(-1);
    const open = async () => {
      if (await button("追加").isVisible()) await click("追加");
      if (!(await input("装飾カテゴリ").isVisible()))
        await summary("図形・装飾を追加");
    };
    await open();
    await input("装飾を検索").fill("唐草");
    await input("装飾を検索").blur();
    await page.waitForTimeout(400);
    await button("アンティークのお気に入り").click();
    await page
      .locator('.pin[aria-pressed="true"]')
      .first()
      .waitFor({ timeout: 4000 });
    await input("装飾カテゴリ").selectOption("お気に入り");
    log.mobile = await button("アンティークを配置").boundingBox();
    assert.ok(log.mobile.height >= 44 && log.mobile.width >= 44);
    await button("アンティークを配置").tap();
    await click("確定して編集");
    await input("連動対象").selectOption("page");
    await change("コーナーサイズ", 117);
    await change("線幅", 5);
    await save();
    const orig = await latest();
    assert.equal(orig.decor.part, 117);
    assert.equal(orig.decor.width, 5);
    assert.equal(orig.decor.target, "page");
    await click("現在位置で固定・連動解除");
    await save();
    assert.equal((await latest()).decor.target, "");
    for (const k of ["x", "y", "w", "h"])
      assert.equal((await latest())[k], orig[k]);
    await click("元に戻す");
    await save();
    assert.equal((await latest()).decor.target, "page");
    await change("追従余白", -21);
    await page.locator(".panels").evaluate((el) => el.scrollTo(0, 0));
    log.phoneLayout = await page.locator(".dc.edit").evaluate((el) => ({
      overflow: el.scrollWidth - el.clientWidth,
      min: Math.min(
        ...[...el.querySelectorAll("button,select,summary,input")]
          .map((v) => v.getBoundingClientRect().height)
          .filter(Boolean),
      ),
    }));
    assert.ok(
      log.phoneLayout.min >= 44 && log.phoneLayout.overflow <= 1,
      JSON.stringify(log.phoneLayout),
    );
    await page.screenshot({ path: out + engine + "-decor-phone.png" });
    await click("装飾セットに保存");
    await save();
    await open();
    await click("空と花 · 1点");
    await click("確定して編集");
    await save();
    assert.equal((await latest()).decor.part, 117);
    assert.equal((await latest()).decor.target, "");
    await click("元に戻す");
    await open();
    const raw =
      '<svg viewBox="0 0 100 100"><path fill="#fddb90" d="M50 30L60 50L50 70L40 50Z"/></svg>';
    await input("装飾ファイル").setInputFiles({
      name: "gem.svg",
      mimeType: "image/svg+xml",
      buffer: Buffer.from(raw),
    });
    await save();
    const snap = (await read()).snapshot;
    assert.equal(snap.art[0].raw, raw);
    assert.equal((await latest()).decor.id, "USER");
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
      const saved = (await read()).snapshot;
      assert.deepEqual(saved.decorSets, snap.decorSets);
      assert.deepEqual(saved.art, snap.art);
      assert.equal(await proof(), expected);
      log.roundTrip[ext] = bytes.length;
    }
    await page.setViewportSize({ width: 1440, height: 960 });
    await open();
    await input("装飾カテゴリ").selectOption("吹き出し");
    await click("チャット右を配置");
    await click("確定して編集");
    await input("セリフ").fill("次の満月に、\nあの湖で会おう。");
    await change("Y", 740);
    await save();
    assert.equal((await latest()).text, "次の満月に、\nあの湖で会おう。");
    const paper = await page.locator(".sheetPaper").boundingBox();
    const card = await latest();
    const x = paper.x + (paper.width * (card.x + card.w / 2)) / 800;
    const y = paper.y + (paper.height * card.y) / 1120;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 26, y, { steps: 8 });
    await page.mouse.up();
    await save();
    log.resize = [card.w, (await latest()).w];
    assert.ok(log.resize[1] > log.resize[0] + 20, JSON.stringify(log.resize));
    await click("元に戻す");
    await save();
    assert.equal((await latest()).w, card.w);
    await input("装飾カテゴリ").selectOption("飾り枠");
    await page.locator(".right").evaluate((el) => el.scrollTo(0, 0));
    await page.screenshot({ path: out + engine + "-decor-pc.png" });
    for (const ext of ["png", "webp"]) {
      const bytes = await page.evaluate((ext) => {
        const c = document.createElement("canvas");
        c.width = c.height = 96;
        const g = c.getContext("2d");
        g.fillStyle = "#28cdaa";
        g.fillRect(0, 0, 64, 64);
        return c.toDataURL("image/" + ext).split(",")[1];
      }, ext);
      await input("装飾ファイル").setInputFiles({
        name: "tile." + ext,
        mimeType: "image/" + ext,
        buffer: Buffer.from(bytes, "base64"),
      });
      await save();
      assert.equal((await latest()).decor.id, "USER");
    }
    log.art = (await read()).snapshot.art.map((a) => a.name);
    assert.equal(log.art.length, 3);
    await click("作品と保存");
    const full = await download("作品ZIP出力");
    await click("閉じる");
    await load(full, "zip");
    assert.deepEqual(
      (await read()).snapshot.art.map((a) => a.name),
      log.art,
    );
    log.allAssetsZip = full.length;
    assert.deepEqual(errors, []);
    console.log(engine, "OK");
  } catch (e) {
    await page.screenshot({ path: "/tmp/" + engine + "-failed.png" });
    throw e;
  } finally {
    await fs.writeFile(
      out + engine + "-decor.json",
      JSON.stringify(log, null, 2),
    );
    await browser.close();
  }
}
