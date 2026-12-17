import { chromium, webkit } from "playwright";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
const out = "evidence/phase5/",
  base = "http://127.0.0.1:4354/";
const log = {};
const browser = await webkit.launch({ executablePath: process.env.WEBKIT });
try {
  for (const ver of ["phase-4", "phase-5"]) {
    const p = await browser.newPage({
      locale: "ja-JP",
      viewport: { width: 1290, height: 930 },
    });
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const field = (name) => p.getByLabel(name, { exact: true });
    const change = async (name, n) => {
      await field(name).fill(String(n));
      await field(name).blur();
    };
    await p.goto(base + ver + "/");
    await click("作品と保存");
    await click("作品を新規作成");
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.locator(".pagePart summary").click();
    await change("ページ幅", 1440);
    await change("ページ高", 1080);
    await field("画像ファイル").setInputFiles("tests/media/detail.png");
    await p.locator(".sourceInfo").waitFor();
    await change("幅", 1440);
    await change("高さ", 1080);
    const x = await field("X").inputValue(),
      y = await field("Y").inputValue();
    await click("完成プレビュー");
    const rgba = await p.locator(".previewBox canvas").evaluate((c) => {
      const a = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
      return crypto.subtle.digest("SHA-256", a).then((hash) =>
        Array.from(new Uint8Array(hash))
          .map((n) => n.toString(16).padStart(2, "0"))
          .join(""),
      );
    });
    log[ver] = { x, y, rgba };
    await p.close();
  }
  assert.deepEqual(log["phase-4"], log["phase-5"]);
  console.log(log);
} finally {
  await browser.close();
}
const phone = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const p = await phone.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    locale: "ja-JP",
  });
  await p.goto(base + "phase-5/");
  const tap = (name) =>
    p.getByRole("button", { name, exact: true }).first().tap();
  await tap("追加");
  await p
    .locator("summary")
    .filter({ hasText: "図形・装飾を追加" })
    .first()
    .tap();
  await tap("アンティークを配置");
  const width = p.getByLabel("幅", { exact: true });
  await width.waitFor({ state: "attached" });
  const box = await p.locator(".sheetPaper").boundingBox();
  const old = Number(await width.inputValue());
  const cdp = await p.context().newCDPSession(p);
  const x = box.x + (box.width * (400 + old / 2)) / 800,
    y = box.y + box.height / 2;
  const point = (u) => [{ x: x - u, y, id: 1 }];
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: point(0),
  });
  for (let i = 1; i <= 8; i++)
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: point(i * 5),
    });
  await cdp.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await p.waitForTimeout(600);
  const next = Number(await width.inputValue());
  await tap("元に戻す");
  await p.waitForTimeout(260);
  const undo = Number(await width.inputValue());
  await tap("やり直す");
  await p.waitForTimeout(260);
  const redo = Number(await width.inputValue());
  log.touch = { old, next, undo, redo };
  console.log(log.touch);
  assert.ok(next < old - 70 && undo === old && redo === next);
  await fs.writeFile(
    out + "gestures.json",
    JSON.stringify(log, null, 2) + "\n",
  );
} finally {
  await phone.close();
}
