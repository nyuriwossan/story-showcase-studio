import { webkit } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
const dir = process.env.EVIDENCE || "evidence/save-ui";
const url =
  process.env.BASE || "http://127.0.0.1:3000/story-showcase-studio-staging/";
const browser = await webkit.launch({ executablePath: process.env.WEBKIT });
const report = { url, version: browser.version(), errors: [] };
try {
  const p = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    locale: "ja-JP",
    viewport: { width: 390, height: 844 },
  });
  p.on("pageerror", (e) => report.errors.push(e.message));
  const btn = (label, el = p) =>
    el.getByRole("button", { name: label, exact: true });
  const tap = (label, el) => btn(label, el).tap();
  const dialog = p.getByRole("dialog");
  await p.goto(url + "#test-B");
  await tap("2160×3840 px");
  await tap("完成画像を表示");
  const image = dialog.locator("img");
  const meta = () =>
    image.evaluate(async (el) => {
      await el.decode();
      const res = await fetch(el.src);
      const f = await res.blob();
      return [el.naturalWidth, el.naturalHeight, f.type, f.size];
    });
  const before = await meta();
  assert.deepEqual(before.slice(0, 3), [2160, 3840, "image/png"]);
  const source = await image.getAttribute("src");
  const [download] = await Promise.all([
    p.waitForEvent("download"),
    tap("ダウンロード", dialog),
  ]);
  const size = fs.statSync(await download.path()).size;
  assert.equal(size, before[3]);
  await p.waitForTimeout(32000);
  assert.deepEqual(await meta(), before);
  assert.equal(await image.getAttribute("src"), source);
  report.displayAfter32s = before;
  await tap("‹ 試験に戻る", dialog);
  await tap("‹ 編集に戻る");
  await p.waitForFunction(
    async (u) =>
      fetch(u).then(
        () => false,
        () => true,
      ),
    source,
  );
  report.released = true;
  await tap("操作比較");
  await p.waitForSelector('output[data-memory]:not([data-memory="0"])');
  const [png] = await Promise.all([p.waitForEvent("download"), tap("比較PNG")]);
  await tap("完成画像を表示");
  report.comparison = await meta();
  assert.deepEqual(report.comparison, [
    720,
    1280,
    "image/png",
    fs.statSync(await png.path()).size,
  ]);
  await tap("‹ 比較に戻る", dialog);
  await tap("編集画面に戻る");
  await p.locator("canvas[data-drawn]").waitFor();
  assert.deepEqual(report.errors, []);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    dir + "/lifetime.json",
    JSON.stringify(report, null, 2) + "\n",
  );
  console.log(report);
} finally {
  await browser.close();
}
