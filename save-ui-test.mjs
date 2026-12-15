import assert from "node:assert/strict";
import fs from "node:fs";
import { chromium, webkit, firefox } from "playwright";
const base =
  process.env.BASE || "http://127.0.0.1:3000/story-showcase-studio-staging/";
const dir = process.env.EVIDENCE || "evidence/save-ui";
fs.mkdirSync(dir, { recursive: true });
async function run(engine) {
  const name = engine.name(),
    b = await engine.launch({
      executablePath: process.env[name.toUpperCase()],
    });
  const report = {
    name,
    version: b.version(),
    url: base,
    errors: [],
    networkWrites: [],
    viewer: [],
  };
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    deviceScaleFactor: 2,
    locale: "ja-JP",
    isMobile: name !== "firefox",
    acceptDownloads: true,
  });
  p.setDefaultTimeout(18000);
  p.on("pageerror", (e) => report.errors.push(e.message));
  p.on("request", (r) => {
    if (
      r.method() !== "GET" ||
      (r.url().startsWith("https:") &&
        new URL(r.url()).origin !== new URL(base).origin)
    )
      report.networkWrites.push(r.method() + " " + r.url());
  });
  await p.addInitScript(() => {
    window.activeURLs = new Map();
    const create = URL.createObjectURL.bind(URL),
      revoke = URL.revokeObjectURL.bind(URL);
    URL.createObjectURL = (f) => {
      const u = create(f);
      window.activeURLs.set(u, f);
      return u;
    };
    URL.revokeObjectURL = (url) => {
      window.activeURLs.delete(url);
      revoke(url);
    };
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (t) => {
          window.copied = t;
        },
      },
    });
    Object.defineProperty(navigator, "share", {
      value: async ({ files }) => {
        window.shareFile = files[0];
      },
    });
    Object.defineProperty(navigator, "canShare", {
      value: ({ files }) => files?.length === 1,
    });
  });
  const btn = (label, ctx = p) =>
    ctx.getByRole("button", { name: label, exact: true });
  const click = (t, ctx) => btn(t, ctx).click();
  const input = (t) => p.getByLabel(t, { exact: true });
  const value = (t) => input(t).inputValue();
  const fill = async (t, n) => {
    await input(t).fill(String(n));
    await input(t).blur();
  };
  const pause = () =>
    p.evaluate(
      () =>
        new Promise((ok) =>
          requestAnimationFrame(() => requestAnimationFrame(() => ok(true))),
        ),
    );
  const pixels = async () => {
    await pause();
    return p.locator(".paper canvas").evaluate((el) => el.toDataURL());
  };
  const shot = async (id) => {
    if (name === "webkit")
      await p.screenshot({ path: dir + "/" + id + ".png", scale: "css" });
  };
  const wait = (s) =>
    p.waitForFunction(
      (s) => document.querySelector("output")?.innerText.includes(s),
      s,
    );
  const dialog = p.getByRole("dialog"),
    image = dialog.locator("img");
  const readImage = async (title, w, h, alpha) => {
    await dialog
      .locator("figcaption b")
      .getByText(title, { exact: true })
      .waitFor();
    const info = await image.evaluate(async (el) => {
      await el.decode();
      const cs = getComputedStyle(el);
      const c = document.createElement("canvas");
      c.width = c.height = 1;
      const g = c.getContext("2d");
      g.drawImage(el, 0, 0);
      const file = window.activeURLs.get(el.src);
      const e = new MouseEvent("contextmenu", {
        bubbles: true,
        cancelable: true,
      });
      return {
        name: file?.name,
        bytes: file?.size,
        type: file?.type,
        size: [el.naturalWidth, el.naturalHeight],
        cornerAlpha: g.getImageData(0, 0, 1, 1).data[3],
        tag: el.tagName,
        native: el.dispatchEvent(e),
        touch: cs.touchAction,
        callout: cs.webkitTouchCallout || "default",
        clientWidth: el.clientWidth,
        urlActive: !!file,
      };
    });
    assert.equal(info.name, title);
    assert.equal(info.tag, "IMG");
    assert(info.native);
    assert.notEqual(info.callout, "none");
    assert.equal(info.touch, "auto");
    assert.deepEqual(info.size, [w, h]);
    assert.equal(info.cornerAlpha, alpha);
    assert(info.clientWidth < w);
    await dialog.getByText(new RegExp(w + " × " + h + " px")).waitFor();
    assert(
      (await dialog.locator("figcaption").innerText()).includes(
        info.bytes.toLocaleString("ja-JP"),
      ),
    );
    report.viewer.push(info);
  };
  const close = async (label = "編集に戻る") => {
    await click("‹ " + label, dialog);
    await dialog.waitFor({ state: "detached" });
  };
  const live = () => p.evaluate(() => window.activeURLs.size);
  const storage = () =>
    p.evaluate(async () => {
      const db = await new Promise((resolve, reject) => {
        const req = indexedDB.open("story-showcase-studio:spike:staging");
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
      const r = db.transaction("works").objectStore("works").getAll();
      const data = await new Promise((resolve, reject) => {
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => reject(r.error);
      });
      db.close();
      return [
        data.map((t) => [t.scene, t.stamp]),
        localStorage.getItem("story-showcase-studio:spike:staging:phone-v1"),
      ];
    });
  try {
    await p.goto(base);
    await p.locator("canvas[data-drawn]").waitFor();
    const first = await pixels();
    await shot("editor");
    await click("保存・出力テスト");
    await p.locator(".device nav button").nth(2).click();
    await click("編集状態を保存");
    await p.getByText(/書き込み完了/).waitFor();
    await click("‹ 編集に戻る");
    for (const [key, n, defaultValue] of [
      ["回転", 22, 0],
      ["不透明度 %", 57, 94],
      ["上下フェード", 15, 22],
      ["画像内 X", 65, 0],
      ["倍率", 1.25, 1],
      ["範囲", 50, 100],
    ]) {
      await fill(key + " 数値", n);
      assert.equal(await value(key + " 数値"), String(n));
      await click(key + "を初期値に戻す");
      assert.equal(await value(key + " 数値"), String(defaultValue));
      await click("取り消す");
      assert.equal(await value(key + " 数値"), String(n));
      await click("やり直す");
      assert.equal(await value(key + " 数値"), String(defaultValue));
    }
    report.numericReset = 6;
    await fill("回転 数値", 24);
    await fill("上下フェード 数値", 36);
    await input("血飛沫").check();
    await click("再配置");
    assert(!(await input("シード値").isVisible()));
    await p.locator(".seedDetails summary").click();
    assert.equal(await value("シード値"), "78");
    await fill("シード値", 90210);
    await click("シードをコピー");
    assert.equal(await p.evaluate(() => window.copied), "90210");
    const custom = await pixels();
    await click("シードを初期値に戻す");
    assert.equal(await value("シード値"), "77");
    assert.notEqual(await pixels(), custom);
    await click("取り消す");
    assert.equal(await pixels(), custom);
    await click("粒子を一括リセット");
    assert.equal(await value("シード値"), "77");
    assert(!(await input("血飛沫").isChecked()));
    assert.equal(await value("回転 数値"), "24");
    await click("取り消す");
    assert.equal(await pixels(), custom);
    await click("画像と合成を一括リセット");
    assert.equal(await value("回転 数値"), "0");
    assert.equal(await value("上下フェード 数値"), "22");
    assert.equal(await value("シード値"), "90210");
    await click("取り消す");
    assert.equal(await pixels(), custom);
    await click("欧文試験書体");
    await wait("読込完了");
    await fill("本文", "星降る夜の約束");
    const withFont = await pixels();
    await click("日本語組版を一括リセット");
    await wait("日本語組版を初期値");
    assert.equal(await pixels(), custom);
    await click("取り消す");
    await wait("取り消しました");
    assert.equal(await pixels(), withFont);
    await input("出力サイズ").selectOption("720×1280");
    await input("背景透過").check();
    await click("出力試験を一括リセット");
    assert.equal(await value("出力サイズ"), "1080×1920");
    assert(!(await input("背景透過").isChecked()));
    await click("取り消す");
    assert.equal(await value("出力サイズ"), "720×1280");
    const before = await pixels();
    await click("保存");
    await wait("保存完了");
    const saved = await storage();
    assert.equal(saved[0].length, 2);
    assert(saved[1]);
    p.once("dialog", (dialog) => dialog.dismiss());
    await click("全体リセット");
    assert.equal(await pixels(), before);
    p.once("dialog", (dialog) => dialog.accept());
    await click("全体リセット");
    await wait("試験キャンバスを初期値");
    assert.equal(await pixels(), first);
    assert.deepEqual(await storage(), saved);
    await click("取り消す");
    await wait("取り消しました");
    assert.equal(await pixels(), before);
    await click("やり直す");
    await wait("やり直しました");
    assert.equal(await pixels(), first);
    await click("復元");
    await wait("読込完了");
    assert.equal(await pixels(), before);
    assert.equal(await value("シード値"), "90210");
    report.reset =
      "4 categories, cancel, canvas, undo/redo, saved work, trial DB and local log unchanged";
    report.seed = "copied (mock), restored seed 90210, same pixels";
    await p
      .locator(".seedDetails")
      .evaluate((el) => el.scrollIntoView({ block: "center" }));
    await shot("seed");
    await input("出力サイズ").selectOption("720×1280");
    await click("10枚試験");
    await btn("完成画像を表示").waitFor({ timeout: 75000 });
    assert.equal(await live(), 0);
    await click("完成画像を表示");
    for (let page = 1; page <= 10; page++) {
      if (page > 1) await click("次の画像 ›", dialog);
      await readImage("story-" + page + ".png", 720, 1280, 0);
      assert.equal(await live(), 1);
      if (page === 1) {
        assert(await btn("‹ 前の画像", dialog).isDisabled());
        await shot("gallery");
      }
    }
    assert(await btn("次の画像 ›", dialog).isDisabled());
    await click("‹ 前の画像", dialog);
    await readImage("story-9.png", 720, 1280, 0);
    await close();
    assert.equal(await live(), 0);
    assert.equal(await pixels(), before);
    report.gallery = "10 pages, back, one active URL, zero on close";
    await click("保存・出力テスト");
    await click("透過PNGを生成");
    await click("完成画像を表示");
    await readImage("studio-alpha-720x1280.png", 720, 1280, 0);
    assert(
      await p.evaluate(
        () =>
          document.querySelector(".generated img").src ===
          document.querySelector(".finished img").src,
      ),
    );
    await click("共有", dialog);
    assert(
      await image.evaluate(
        (el) => window.shareFile === window.activeURLs.get(el.src),
      ),
    );
    await shot("save");
    await close("試験に戻る");
    assert.equal(await live(), 1);
    await p.locator(".device nav button").nth(1).click();
    await click("1440×2560 px");
    await click("完成画像を表示");
    await readImage("studio-1440x2560.png", 1440, 2560, 255);
    const [download] = await Promise.all([
      p.waitForEvent("download"),
      click("ダウンロード", dialog),
    ]);
    const bytes = fs.readFileSync(await download.path());
    const hash = await image.evaluate(async (el) => {
      const file = window.activeURLs.get(el.src);
      return Array.from(
        new Uint8Array(
          await crypto.subtle.digest("SHA-256", await file.arrayBuffer()),
        ),
      );
    });
    assert.deepEqual(
      [...new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))],
      hash,
    );
    report.download =
      "same SHA-256 as displayed File, Web Share mock same File";
    await close("試験に戻る");
    await click("‹ 編集に戻る");
    assert.equal(await pixels(), before);
    assert.equal(await live(), 1); // download URL has its own timeout
    await p.setViewportSize({ width: 320, height: 568 });
    await p.waitForTimeout(230);
    assert(
      await p
        .locator(".settings")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    );
    assert.deepEqual(report.networkWrites, []);
    assert.deepEqual(report.errors, []);
    report.done = true;
    console.log(name, "OK");
  } catch (e) {
    await p.screenshot({
      path: dir + "/" + name + "-failure.png",
      scale: "css",
    });
    console.error(
      name,
      String(e).slice(0, 600),
      e.stack
        .split("\n")
        .filter((t) => t.includes(".mjs"))
        .join("\n")
        .slice(-400),
    );
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(
      dir + "/" + name + ".json",
      JSON.stringify(report, null, 2) + "\n",
    );
    await b.close();
  }
}
await Promise.all(
  [chromium, webkit, firefox]
    .filter((e) => !process.env.ENGINE || e.name() === process.env.ENGINE)
    .map(run),
);
