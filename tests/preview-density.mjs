import { webkit } from "playwright";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
const root = process.env.ROOT || "http://127.0.0.1:4354/";
const b = await webkit.launch({ executablePath: process.env.WEBKIT });
const report = {};
try {
  for (const ver of ["phase-2", "phase-5"]) {
    const p = await b.newPage({
      deviceScaleFactor: 3,
      hasTouch: true,
      viewport: { width: 390, height: 844 },
    });
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const input = (name) => p.getByLabel(name, { exact: true });
    await p.goto(root + ver + "/");
    await p.waitForFunction(() =>
      document.querySelector(".saveState")?.textContent.includes("保存済み"),
    );
    await click("作品と保存");
    await click("作品を新規作成");
    await p.locator("dialog").waitFor({ state: "hidden" });
    await p.evaluate(() => {
      const canvas = document.querySelector(".sheetPaper canvas");
      window.trace = [];
      new MutationObserver(() =>
        window.trace.push([
          performance.now(),
          canvas.width,
          canvas.height,
          canvas.dataset.pass,
        ]),
      ).observe(canvas, { attributes: true, attributeFilter: ["data-pass"] });
    });
    await input("画像ファイル").setInputFiles("tests/media/detail.png");
    await p.locator(".sourceInfo").waitFor();
    await p.waitForTimeout(600);
    const state = async () =>
      p.evaluate(() => {
        const el = document.querySelector(".sheetPaper canvas");
        const values = window.trace;
        window.trace = [];
        return {
          dpr: devicePixelRatio,
          css: el.getBoundingClientRect().width,
          width: el.width,
          height: el.height,
          pass: el.dataset.pass,
          values,
        };
      });
    const start = await state();
    const box = [
      await input("幅").inputValue(),
      await input("高さ").inputValue(),
    ];
    await p.screenshot({ path: "evidence/phase5/legacy/" + ver + "-insert.png" });
    await click("色調");
    await input("明るさ スライダー").evaluate(async (el) => {
      for (const n of [5, 10, 21, 8]) {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value",
        ).set.call(el, n);
        el.dispatchEvent(new Event("input", { bubbles: true }));
        await new Promise((ok) => requestAnimationFrame(ok));
      }
    });
    await p.waitForTimeout(650);
    const after = await state();
    assert.equal(after.pass, "proof");
    await input("プレビュー画質").selectOption("軽量");
    await p.waitForTimeout(410);
    const draft = await state();
    assert.equal(draft.pass, "draft");
    await input("プレビュー画質").selectOption("高精細");
    await p.waitForTimeout(600);
    const proof = await state();
    assert.equal(proof.pass, "proof");
    report[ver] = { box, start, after, draft, proof };
    await p.close();
  }
  await fs.writeFile(
    "evidence/phase5/legacy/density.json",
    JSON.stringify(report, null, 2),
  );
  console.log(report);
} finally {
  await b.close();
}
