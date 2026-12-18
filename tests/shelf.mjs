import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const base = "http://127.0.0.1:4354/";
for (const engine of ["chromium", "webkit", "firefox"]) {
  const browser = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  const out = "evidence/phase6c/trial/" + engine + "-";
  try {
    const p = await browser.newPage({
      viewport: { width: 1440, height: 960 },
      locale: "ja-JP",
      hasTouch: true,
    });
    const btn = (name) => p.getByRole("button", { name, exact: true }).first();
    const gallery = () =>
      p
        .locator("summary")
        .filter({ hasText: "図形・装飾を追加" })
        .first()
        .click();
    const shot = async (name) => {
      await p.waitForTimeout(480);
      await p.screenshot({ path: out + name + ".png" });
    };
    for (const version of ["6b", "6c"]) {
      await p.goto(base + "phase-" + version + "/");
      await p.getByLabel("文字内容", { exact: true }).waitFor();
      await gallery();
      await btn("アンティークを配置").click();
      await shot(version + "-desk");
    }
    await btn("キャンセル").click();
    await p.setViewportSize({ width: 320, height: 568 });
    await btn("追加").tap();
    const height = p.getByLabel("パネル高さ");
    await height.selectOption("0");
    assert.ok(await btn("戻る").isVisible());
    await btn("パネルを開く").tap();
    await height.selectOption("2");
    await p.getByLabel("装飾カテゴリ").selectOption("背景模様");
    const grid = p.locator(".dcGrid");
    const pos = () =>
      grid.evaluate((el) => [el.scrollTop, el.closest(".panels").scrollTop]);
    await btn("アラベスクを配置").tap();
    const before = await pos();
    assert.ok(before[0] > 0);
    await shot("scrolled");
    await btn("素材を追加").tap();
    await p.waitForTimeout(350);
    const added = await pos();
    assert.equal(added[0], before[0]);
    await btn("編集").tap();
    await btn("戻る").tap();
    const back = await pos();
    assert.equal(back[0], before[0]);
    assert.equal(await p.getByLabel("装飾カテゴリ").inputValue(), "背景模様");
    await btn("アラベスクを配置").tap();
    await btn("差し替えて試す").tap();
    await shot("swap");
    await btn("キャンセル").tap();
    const cancelled = await pos();
    assert.equal(cancelled[0], before[0]);
    await fs.writeFile(
      out + "scroll.json",
      JSON.stringify({ before, added, back, cancelled }, null, 2),
    );
    console.log(engine, before, added, back, cancelled);
  } finally {
    await browser.close();
  }
}
