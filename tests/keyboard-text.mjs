import * as pw from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
for (const engine of ["chromium", "webkit", "firefox"]) {
  const browser = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await browser.newPage({
      locale: "ja-JP",
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: engine !== "firefox",
    });
    await page.goto(process.env.BASE ?? "http://127.0.0.1:4354/phase-3/");
    const field = page.getByLabel("文字内容", { exact: true });
    await field.waitFor();
    const report = await page.evaluate(async () => {
      const area = document.querySelector("textarea[aria-label=文字内容]");
      const sleep = () => new Promise((r) => setTimeout(r, 240));
      const click = (name) =>
        Array.from(document.querySelectorAll("button"))
          .find((n) => n.textContent.trim() === name)
          .click();
      const panels = document.querySelector(".panels");
      const point = () =>
        document.querySelector(".sheetPaper").getBoundingClientRect().top;
      click("縦書き");
      await sleep();
      document.documentElement.style.setProperty("--visible", "485px");
      area.focus();
      await sleep();
      area.scrollIntoView({ block: "nearest" });
      await sleep();
      const r = area.getBoundingClientRect(),
        deck = panels.getBoundingClientRect();
      const top = point();
      area.setSelectionRange(0, 0);
      const set = (v) =>
        Object.getOwnPropertyDescriptor(
          HTMLTextAreaElement.prototype,
          "value",
        ).set.call(area, v);
      area.dispatchEvent(
        new CompositionEvent("compositionstart", { bubbles: true }),
      );
      set("ほし");
      area.dispatchEvent(
        new InputEvent("input", {
          inputType: "insertCompositionText",
          bubbles: true,
          isComposing: true,
          data: "ほし",
        }),
      );
      await sleep();
      set("星の海\n12月");
      area.setSelectionRange(4, 4);
      area.dispatchEvent(
        new CompositionEvent("compositionend", {
          bubbles: true,
          data: "星の海\n12月",
        }),
      );
      await sleep();
      const caret = area.selectionStart;
      const text = area.value;
      const active = () =>
        document.querySelector(".direction [aria-pressed=true]").textContent;
      const direction = active();
      panels.scrollTop = 300;
      await sleep();
      const scroll = panels.scrollTop,
        after = point();
      area.blur();
      document.documentElement.style.removeProperty("--visible");
      await sleep();
      area.focus();
      area.setSelectionRange(0, 3);
      document.dispatchEvent(new Event("selectionchange"));
      await sleep();
      click("横書き");
      await sleep();
      click("縦書き");
      await sleep();
      click("部分・ルビ");
      await sleep();
      const selection = document.querySelector(
        ".typography p.typeTarget",
      )?.textContent;
      return {
        visibleHeight: 485,
        field: [r.top, r.bottom],
        panel: [deck.top, deck.bottom],
        top,
        after,
        scroll,
        direction,
        text,
        caret,
        selection,
      };
    });
    console.log(engine, report);
    assert.equal(report.direction, "縦書き");
    assert.equal(report.text, "星の海\n12月");
    assert.equal(report.caret, 4);
    assert.ok(report.selection?.endsWith("星の海"));
    assert.ok(
      report.field[0] >= report.panel[0] - 1 &&
        report.field[1] <= report.panel[1] + 1 &&
        report.panel[1] <= 486,
    );
    assert.ok(report.scroll > 0 && report.top === report.after);
    await fs.writeFile(
      "evidence/phase3-fix/" + engine + "-keyboard.json",
      JSON.stringify(report, null, 2),
    );
  } finally {
    await browser.close();
  }
}
