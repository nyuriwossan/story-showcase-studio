import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://127.0.0.1:4355/phase-9/";
const dir = "evidence/phase9/" + (process.env.BASE ? "live" : "flows") + "/";
fs.mkdirSync(dir, { recursive: true });
for (const engine of (process.env.ENGINE || "chromium,webkit,firefox").split(
  ",",
)) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  const page = await b.newPage({
    viewport: { width: 390, height: 844 },
    locale: "ja-JP",
  });
  page.setDefaultTimeout(60000);
  const errors = [],
    requests = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("request", (r) => {
    if (
      r.method() !== "GET" ||
      (/^https?:/.test(r.url()) && !r.url().startsWith(base))
    )
      requests.push(r.url().split("?")[0]);
  });
  page.on("dialog", (d) => d.accept());
  const btn = (name) =>
    page.getByRole("button", { name, exact: true }).first().click();
  const shot = (k) =>
    page.screenshot({ path: dir + engine + "-" + k + ".png" });
  const saved = async () => {
    await page.waitForTimeout(1100);
    await page.waitForFunction(() =>
      document.querySelector(".saveState")?.textContent.includes("保存済み"),
    );
    return page.evaluate(
      () =>
        new Promise((resolve, reject) => {
          const request = indexedDB.open(
            "story-showcase-studio:editor:staging:v9",
          );
          request.onsuccess = () => {
            const d = request.result,
              t = d.transaction(["works", "meta"]),
              k = t.objectStore("meta").get("last");
            k.onsuccess = () => {
              const r = t.objectStore("works").get(k.result);
              r.onsuccess = () => {
                d.close();
                resolve(r.result.snapshot);
              };
            };
          };
          request.onerror = () => reject(request.error);
        }),
    );
  };
  try {
    await page.goto(base);
    await btn("作品と保存");
    await shot("files");
    await btn("閉じる");
    await btn("新規作品作成");
    await btn("掲載先向け制作");
    await btn("制作背景色のスポイト");
    const picker = page.getByRole("dialog", { name: "スポイト" });
    await picker
      .locator("input[type=file]")
      .setInputFiles("tests/media/zeta.png");
    await page.waitForFunction(
      () => document.querySelector(".sample9 canvas")?.width === 1080,
    );
    await picker.locator("canvas").click({ position: { x: 30, y: 40 } });
    await picker.getByText(/この色を適用/).waitFor();
    await shot("pick");
    await picker.getByText(/この色を適用/).click();
    await btn("制作本文色のスポイト");
    await picker.getByRole("button", { name: "#151516" }).click();
    await picker.getByText("キャンセル").click();
    await page.getByLabel("表題", { exact: true }).fill("夜明けの庭");
    await page.locator(".options textarea").first().fill("波の音");
    await page.getByLabel("本文サイズ px").fill("42");
    await btn("変更前を見る");
    await btn("変更後を見る");
    await shot("new");
    await btn("作成して編集");
    await page.locator(".workshop").waitFor({ state: "hidden" });
    const p = await saved(),
      q = p.pages[0];
    assert.equal(q.background, "#151516");
    assert.equal(q.layers.find((x) => x.mark?.role === "文").fontSize, 42);
    const s = p.publication.station;
    assert.equal(s.profiles[s.active].ink, "#B8B8B8");
    await btn("テーマ・レイアウト");
    await btn("掲載先向け制作");
    await page.getByLabel("本文サイズ px").fill("50");
    await btn("変更を確定");
    const size = async () =>
      (await saved()).pages[0].layers.find((x) => x.mark?.role === "文")
        .fontSize;
    assert.equal(await size(), 50);
    await btn("元に戻す");
    assert.equal(await size(), 42);
    await btn("やり直す");
    assert.equal(await size(), 50);
    await page.reload();
    await page.getByRole("button", { name: "作品と保存" }).waitFor();
    assert.equal(await size(), 50);
    const results = {
      engine,
      version: b.version(),
      url: base,
      picker: true,
      undoRedo: [50, 42, 50],
      reload: true,
    };
    if (engine === "chromium") {
      const scope = await page.evaluate(
        async () => (await navigator.serviceWorker.ready).scope,
      );
      assert.equal(scope, base);
      results.scope = scope;
      await page.context().setOffline(true);
      await page.reload();
      await btn("作品と保存");
      await btn("作品を保存");
      await page.getByText("手動保存した版を更新しました").waitFor();
      await btn("閉じる");
      await btn("テーマ・レイアウト");
      await btn("掲載先向け制作");
      await page.getByLabel("本文サイズ px").fill("48");
      await btn("変更を確定");
      assert.equal(await size(), 48);
      await btn("作品と保存");
      await page.getByText(/作品管理 ・ AI/).click();
      await page
        .locator(".desk nav")
        .getByText("出力", { exact: true })
        .click();
      await btn("画像生成");
      await page.getByText(/処理終了 1 枚/).waitFor();
      await shot("offline");
      results.offline = true;
      await page.context().setOffline(false);
    }
    await page.goto(base + "quality/");
    await btn("試験画像を使う");
    await page.getByText("比較の準備ができました。").waitFor();
    await btn("前回条件 150%");
    await page.getByText("比較の準備ができました。").waitFor();
    const pending = page.waitForEvent("download");
    await page.locator("#download").click();
    const dl = await pending;
    assert.match(dl.suggestedFilename(), /2160x1620/);
    await page.locator("#route").selectOption({ label: "ダウンロード" });
    await page.locator("#saved").setInputFiles(await dl.path());
    await page
      .locator("#results")
      .filter({ hasText: /全画素一致/ })
      .waitFor();
    results.download = await page.locator("#results").textContent();
    await shot("roundtrip");
    assert.deepEqual(errors, []);
    assert.deepEqual(requests, []);
    fs.writeFileSync(dir + engine + ".json", JSON.stringify(results, null, 2));
    console.log(results);
  } catch (e) {
    await shot("error");
    console.log(
      errors,
      requests,
      (await page.locator("body").innerText()).slice(-500),
    );
    throw e;
  } finally {
    await b.close();
  }
}
