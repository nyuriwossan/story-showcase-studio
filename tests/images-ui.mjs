import * as pw from "playwright";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const base = process.env.ROOT || "http://127.0.0.1:4354/";
const out = process.env.EVIDENCE || "evidence/phase2/ui";
await fs.mkdir(out, { recursive: true });
for (const eng of (process.env.ENGINE || "chromium,webkit,firefox").split(
  ",",
)) {
  const browser = await pw[eng].launch({
    executablePath: process.env[eng.toUpperCase()],
  });
  const p = await browser.newPage({
    locale: "ja-JP",
    viewport: { width: 1370, height: 940 },
    hasTouch: true,
    deviceScaleFactor: 1,
    acceptDownloads: true,
  });
  const result = {
    base,
    eng,
    version: browser.version(),
    test: [],
    exceptions: [],
  };
  p.on("pageerror", (e) => result.exceptions.push(e.message));
  p.on("request", (r) => {
    if (
      r.method() !== "GET" ||
      (r.url().startsWith("http") && !r.url().startsWith(base))
    )
      result.exceptions.push("network " + r.url());
  });
  const log = (title) => {
    result.test.push(title);
    console.log(eng, title);
  };
  p.setDefaultTimeout(10000);
  const btn = (name) => p.getByRole("button", { name, exact: true }).first(),
    click = (name) => btn(name).click(),
    field = (name) => p.getByLabel(name, { exact: true }),
    val = (name) => field(name).inputValue();
  const save = () =>
    p.waitForFunction(() =>
      document.querySelector(".saveState")?.textContent.includes("保存済み"),
    );
  const change = async (name, v) => {
    await field(name).fill(String(v));
    await field(name).blur();
  };
  const file = async (name) => {
    const ready = p.waitForEvent("download");
    await click(name);
    return fs.readFile(await (await ready).path());
  };
  const data = (ver) =>
    p.evaluate(
      (ver) =>
        new Promise((ok, no) => {
          const q = indexedDB.open(
            "story-showcase-studio:editor:staging:v" + ver,
          );
          q.onerror = () => no(q.error);
          q.onsuccess = () => {
            const d = q.result,
              t = d.transaction(["works", "images", "meta"]);
            const latest = t.objectStore("meta").get("last"),
              works = t.objectStore("works").getAll(),
              assets = t.objectStore("images").getAllKeys();
            t.oncomplete = () => {
              d.close();
              ok({
                work: works.result.find((r) => r.projectId === latest.result),
                images: assets.result,
              });
            };
          };
        }),
      ver,
    );
  const hash = (el) =>
    p
      .locator(el)
      .evaluate((c) => c.toDataURL())
      .then((str) => createHash("sha256").update(str).digest("hex"));
  const proof = async () => {
    await click("完成プレビュー");
    const h = await hash(".previewBox canvas");
    await click("編集画面に戻る");
    return h;
  };
  const drag = async (x, y, u, v) => {
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + u, y + v, { steps: 6 });
    await p.mouse.up();
    await p.waitForTimeout(240);
  };
  try {
    await p.addInitScript(() => {
      Object.defineProperty(navigator, "canShare", {
        value: () => true,
        configurable: true,
      });
      Object.defineProperty(navigator, "share", {
        value: async ({ files }) => {
          window.shared = files[0];
        },
        configurable: true,
      });
    });
    await p.goto(base + "phase-1/");
    await save();
    await click("作品と保存");
    await click("作品を新規作成");
    await p.locator("dialog").waitFor({ state: "hidden" });
    await save();
    await p.locator(".pagePart summary").click();
    await change("ページ幅", 360);
    await change("ページ高", 270);
    await field("画像ファイル").setInputFiles("tests/media/detail.png");
    await p.locator(".layerRow").first().waitFor();
    await change("幅", 360);
    await change("高さ", 270);
    await save();
    const snapshot = await data(1),
      oldProof = await proof();
    await click("作品と保存");
    const zip = await file("作品ZIP出力");
    await p.goto(base + "phase-4/");
    await save();
    await click("作品と保存");
    await field("作品を読み込む").setInputFiles({
      buffer: zip,
      name: "approved.zip",
      mimeType: "application/zip",
    });
    await p.locator("dialog").waitFor({ state: "hidden" });
    await save();
    assert.deepEqual(await data(1), snapshot);
    const imported = await data(4);
    assert.equal(imported.work.snapshot.schemaVersion, 4);
    assert.equal(oldProof, await proof());
    result.migration = {
      v1: oldProof,
      version3: await proof(),
      bytes: zip.length,
    };
    log("I1");
    await p.locator(".layerRow .name").first().click();
    await click("内部");
    await click("旧版の補間から面積平均に変更");
    await save();
    const canonical = (await data(4)).work.snapshot;
    const preview = p.locator(".sheetPaper canvas");
    const size = async () => {
      await p.waitForTimeout(480);
      return preview.evaluate((c) => [c.width, c.height, c.dataset.pass]);
    };
    const original = await size();
    await click("拡大");
    await click("拡大");
    await click("拡大");
    await field("プレビュー画質").selectOption("軽量");
    const draft = await size();
    await field("プレビュー画質").selectOption("高精細");
    const fine = await size();
    assert.ok(fine[0] > draft[0] && fine[0] > original[0]);
    await save();
    assert.deepEqual((await data(4)).work.snapshot, canonical);
    result.display = { original, draft, fine };
    await click("全体を表示");
    await field("プレビュー画質").selectOption("自動");
    log("I2");
    const capture = async (mode) => {
      await field("プレビュー画質").selectOption(mode);
      await click("書き出し");
      await click("PNGを生成");
      const downloaded = await file("ダウンロード");
      const id = createHash("sha256").update(downloaded).digest("hex");
      await click("完成画像を表示");
      await p.locator(".finished img").evaluate((el) => el.decode());
      await p
        .locator(".finished")
        .getByRole("button", { name: "共有", exact: true })
        .click();
      const report = await p.locator(".finished img").evaluate(async (img) => {
        const hex = async (blob) =>
          Array.from(
            new Uint8Array(
              await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()),
            ),
          )
            .map((x) => x.toString(16).padStart(2, "0"))
            .join("");
        return {
          img: await hex(await (await fetch(img.src)).blob()),
          shareInput: await hex(window.shared),
          width: img.naturalWidth,
          height: img.naturalHeight,
          callout:
            getComputedStyle(img).webkitTouchCallout || "API not exposed",
        };
      });
      assert.equal(report.img, id);
      assert.equal(report.shareInput, id);
      assert.equal(report.width, 360);
      assert.equal(report.height, 270);
      await click("‹ 出力に戻る");
      await click("編集画面に戻る");
      return { ...report, download: id };
    };
    result.paths = await capture("軽量");
    result.hq = await capture("高精細");
    assert.equal(result.paths.download, result.hq.download);
    log("I3");
    await field("プレビュー画質").selectOption("自動");
    await click("内部画像を直接操作");
    const box = await p.locator(".sheetPaper").boundingBox(),
      x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await drag(x, y, 26, 11);
    assert.ok(+(await val("内部X")) > 1);
    assert.equal(await val("X"), "180");
    await click("元に戻す");
    assert.equal(await val("内部X"), "0");
    await change("内部倍率", 135);
    await click("マスク");
    await field("マスク形状").selectOption("角丸");
    await change("マスク幅", 72);
    await click("マスクを直接操作");
    await drag(x, y, -35, 0);
    assert.ok(+(await val("マスクX")) < 0);
    await click("操作を終了");
    await click("色調");
    await p.locator(".photoFields details summary").filter({ hasText: "色温度" }).click();
    await change("色温度", 28);
    await field("自作設定名").fill("試験色");
    await click("作品に保存");
    await click("標準");
    assert.equal(await val("色温度"), "0");
    await click("試験色");
    assert.equal(await val("色温度"), "28");
    await click("フェード");
    await field("方向").selectOption("上");
    await click("切り抜き");
    await click("消しゴム");
    await drag(x - 60, y, 70, 0);
    await save();
    const get = async () => (await data(4)).work.snapshot.pages[0].layers[0];
    const l = await get();
    assert.equal(l.photo.cut.strokes.length, 1);
    await click("操作を終了");
    p.once("dialog", (d) => d.accept());
    await field("差し替え画像").setInputFiles("tests/media/alpha.png");
    await p.getByText("PNG　512 × 512 px", { exact: true }).waitFor();
    await save();
    const swapped = await get();
    assert.notEqual(l.assetId, swapped.assetId);
    assert.deepEqual(l.photo, swapped.photo);
    await click("元に戻す");
    await save();
    assert.equal((await get()).assetId, l.assetId);
    await click("切り抜き");
    await click("マスク");
    await click("カテゴリをリセット");
    assert.equal(await val("マスク形状"), "長方形");
    await click("元に戻す");
    assert.equal(await val("マスク形状"), "角丸");
    await click("選択レイヤーをリセット");
    assert.equal(await val("マスク形状"), "長方形");
    await click("元に戻す");
    await save();
    await p.reload();
    await save();
    assert.deepEqual((await get()).photo, l.photo);
    log("I4");
    await field("画像ファイル").setInputFiles([
      "tests/media/alpha.png",
      "tests/media/vertical.jpg",
    ]);
    await p.locator(".layerRow").nth(2).waitFor();
    await p.evaluate(async () => {
      const blob = await (await fetch("./lake.webp")).blob();
      const d = new DataTransfer();
      d.items.add(new File([blob], "drop.webp", { type: "image/webp" }));
      document
        .querySelector(".board")
        .dispatchEvent(
          new DragEvent("drop", { bubbles: true, dataTransfer: d }),
        );
    });
    await p.locator(".layerRow").nth(3).waitFor();
    await p.evaluate(async () => {
      const d = new DataTransfer();
      d.items.add(
        new File([await (await fetch("./dusk.png")).blob()], "paste.png", {
          type: "image/png",
        }),
      );
      const e = new Event("paste", { bubbles: true, cancelable: true });
      Object.defineProperty(e, "clipboardData", { value: d });
      document.body.dispatchEvent(e);
    });
    await p.locator(".layerRow").nth(4).waitFor();
    await p.locator(".assetPanel summary").click();
    await field("画像レイアウト").selectOption({ label: "斜め三分割" });
    await click("レイアウトを追加");
    assert.equal(await p.locator(".layerRow").count(), 8);
    await click("元に戻す");
    assert.equal(await p.locator(".layerRow").count(), 5);
    log("I5");
    await click("作品と保存");
    await click("作品を新規作成");
    await p.locator("dialog").waitFor({ state: "hidden" });
    await field("画像ファイル").setInputFiles("tests/media/detail.png");
    await p.locator(".sourceInfo").waitFor();
    await click("内部");
    await field("収め方").selectOption("切り抜き");
    await click("マスク");
    await field("マスク形状").selectOption("アーチ");
    await p.waitForTimeout(440);
    await p.screenshot({ path: out + "/" + eng + "-pc.png" });
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(700);
    const fixed = await p.locator(".sheetPaper").boundingBox();
    await field("マスク形状").scrollIntoViewIfNeeded();
    await p.screenshot({ path: out + "/" + eng + "-mobile.png" });
    await field("輪郭ぼかし").scrollIntoViewIfNeeded();
    await change("輪郭ぼかし", 12);
    await p.waitForTimeout(340);
    assert.deepEqual(await p.locator(".sheetPaper").boundingBox(), fixed);
    result.panel = await p
      .locator(".panels")
      .evaluate((el) => [
        el.scrollTop,
        el.scrollWidth,
        el.clientWidth,
        window.scrollY,
      ]);
    assert.ok(
      result.panel[0] > 0 &&
        result.panel[1] <= result.panel[2] + 2 &&
        result.panel[3] === 0,
      JSON.stringify(result.panel),
    );
    await p.setViewportSize({ width: 320, height: 568 });
    await p.waitForTimeout(300);
    assert.ok(
      await p
        .locator(".viewbar")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 2),
    );
    assert.deepEqual(result.exceptions, []);
    log("I6");
    await fs.writeFile(
      out + "/" + eng + ".json",
      JSON.stringify(result, null, 2) + "\n",
    );
  } catch (e) {
    console.error(eng, e, (await p.locator("body").innerText()).slice(-440));
    await p.screenshot({ path: "/tmp/I-" + eng + ".png" });
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
}
