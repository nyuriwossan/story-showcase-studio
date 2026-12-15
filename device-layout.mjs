import { webkit, chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const base =
  process.env.BASE || "http://127.0.0.1:3000/story-showcase-studio-staging/";
const dir = process.env.EVIDENCE || "evidence/device";
fs.mkdirSync(dir, { recursive: true });
const log = { base, layout: [], errors: [] };
async function trial() {
  const b = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 3,
    });
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => log.errors.push(String(e)));
    const tap = (t) => p.getByRole("button", { name: t, exact: true }).tap();
    await p.goto(base);
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [430, 932],
      [844, 390],
      [390, 536],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(250);
      for (const state of ["最小", "展開", "標準"]) {
        await tap("パネル" + state);
        await p.waitForTimeout(120);
        const settings = p.locator(".settings");
        const box = await p.locator("canvas").boundingBox();
        if (state !== "最小") {
          await settings.evaluate((e) => (e.scrollTop = e.scrollHeight));
          await p.waitForTimeout(100);
          assert.deepEqual(await p.locator("canvas").boundingBox(), box);
          assert((await settings.boundingBox()).height > 65);
        }
        const sw = await p.evaluate(() => document.documentElement.scrollWidth);
        log.layout.push({ width, height, state, canvas: box, sw });
        assert(
          box.y >= 0 &&
            box.y + box.height <= height &&
            box.width > 0 &&
            width === sw,
        );
      }
    }
    await p.goto(base + "#test-A");
    await p.reload();
    await p.locator(".device").waitFor();
    for (const i of [0, 1, 2, 3]) {
      await p.locator("nav button").nth(i).tap();
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth),
        390,
      );
    }
    await p.goto(base + "#test-A");
    await p.reload();
    await p.evaluate(() => {
      Object.defineProperty(navigator, "canShare", { value: () => true });
      Object.defineProperty(navigator, "share", {
        value: async ({ files }) => {
          window.received = files[0].type;
          throw new DOMException("cancel", "AbortError");
        },
      });
      Object.defineProperty(navigator, "clipboard", { value: undefined });
    });
    await tap("通常PNGを生成");
    await tap("共有");
    await p.getByText("共有をキャンセルしました。").waitFor();
    assert.equal(await p.evaluate(() => window.received), "image/png");
    assert.match(await p.locator(".manual").innerText(), /未確認/);
    log.shareMockCancel = "OK";
    await tap("試験結果をコピー");
    await p.locator("textarea").waitFor();
    assert.match(await p.locator("textarea").inputValue(), /本人確認　未確認/);
    log.clipboardFallback = "OK";
  } finally {
    await b.close();
  }
  const profile = fs.mkdtempSync("/tmp/phase0-browser-");
  for (const phase of ["save", "restore"]) {
    const c = await chromium.launchPersistentContext(profile, {
      executablePath: process.env.CHROMIUM,
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
    });
    try {
      const p = c.pages()[0] || (await c.newPage());
      p.setDefaultTimeout(12000);
      await p.goto(base + "#test-C-restart");
      const tap = (t) => p.getByRole("button", { name: t, exact: true }).tap();
      if (phase === "save") {
        await tap("試験用に変更");
        await tap("編集状態を保存");
        await p.waitForFunction(() =>
          document.querySelector(".answer").innerText.includes("書き込み完了"),
        );
        log.profileWrite = await p.locator(".answer").innerText();
      } else {
        await tap("保存状態を復元");
        await p.waitForFunction(() =>
          document.querySelector(".answer").innerText.includes("復元完了"),
        );
        log.profileRead = await p.locator(".answer").innerText();
        assert.match(await p.locator(".manual").innerText(), /未確認/);
      }
    } finally {
      await c.close();
    }
  }
  assert.equal(log.errors.length, 0);
  log.done = true;
}
try {
  await trial();
} catch (e) {
  log.failure = e.stack;
  process.exitCode = 1;
} finally {
  fs.writeFileSync(dir + "/layout.json", JSON.stringify(log, null, 2));
  console.log(log);
}
