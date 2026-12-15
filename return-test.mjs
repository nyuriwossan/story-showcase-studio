import { chromium, webkit, firefox } from "playwright";
import assert from "node:assert/strict";
for (const engine of [webkit, chromium, firefox]) {
  const name = engine.name();
  const b = await engine.launch({
    executablePath: process.env[name.toUpperCase()],
  });
  try {
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: name !== "firefox",
    });
    p.setDefaultTimeout(10000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const tap = (t) => p.getByRole("button", { name: t, exact: true }).tap();
    await p.goto(process.env.BASE);
    await tap("パネル展開");
    const num = p.getByLabel("回転 数値");
    await num.fill("21");
    await num.blur();
    await p.waitForTimeout(250);
    const snap = () =>
      p.locator(".paper canvas").evaluate((c) => c.toDataURL());
    const before = await snap();
    const scroll = await p.locator(".settings").evaluate((el) => {
      el.scrollTop = 145;
      return el.scrollTop;
    });
    for (let i = 0; i < 4; i++) {
      await tap("操作比較");
      if (i % 2) await tap("Konva");
      await p.waitForSelector('output[data-memory]:not([data-memory="0"])');
      await p.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      const pos = await p
        .getByRole("button", { name: "編集画面に戻る" })
        .boundingBox();
      assert(pos.y >= 0 && pos.y + pos.height < 844);
      await tap("編集画面に戻る");
      await p.waitForTimeout(180);
      assert.equal(await num.inputValue(), "21");
      assert((await snap()) === before);
      assert.equal(await p.locator("canvas").count(), 1);
      assert.equal(
        await p.locator(".settings").evaluate((el) => el.scrollTop),
        scroll,
      );
    }
    await tap("保存・出力テスト");
    await tap("通常PNGを生成");
    await tap("完成画像を表示");
    await tap("‹ 試験に戻る");
    await tap("‹ 編集に戻る");
    await tap("全画面");
    await tap("元に戻す");
    assert((await snap()) === before);
    assert.deepEqual(errors, []);
    console.log(
      name,
      b.version(),
      "4 lab returns & scroll, PNG, test, full, editor OK",
    );
  } finally {
    await b.close();
  }
}
