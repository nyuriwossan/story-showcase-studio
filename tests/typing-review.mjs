import * as pw from "playwright";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
const before = !!process.env.BEFORE;
const out = "evidence/phase3-fix/";
const base =
  process.env.BASE ||
  "http://127.0.0.1:4354/" + (before ? "before3" : "phase-3") + "/";
for (const engine of (process.env.ENGINE || "webkit,chromium,firefox").split(
  ",",
)) {
  const browser = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await browser.newPage({
      locale: "ja-JP",
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: engine !== "firefox",
      deviceScaleFactor: 2,
    });
    page.setDefaultTimeout(50000);
    const errors = [];
    page.on("dialog", (d) => {
      console.log(d.message());
      return d.type() === "confirm" ? d.accept() : d.dismiss();
    });
    page.on("pageerror", (e) => {
      console.log(e.stack);
      errors.push(e.message);
    });
    const btn = (name) =>
        page.getByRole("button", { name, exact: true }).first(),
      field = (name) => page.getByLabel(name, { exact: true }),
      click = (name) => btn(name).click(),
      wait = () => page.waitForTimeout(360);
    const id =
      engine +
      "-" +
      (before ? "before" : base.startsWith("https") ? "pages" : "after");
    const shot = async (label) => {
      await page.locator(".panels").evaluate((n) => (n.scrollTop = 0));
      await wait();
      await page.screenshot({ path: out + id + "-" + label + ".png" });
    };
    await page.goto(base);
    await field("文字内容").waitFor();
    const report = {
      engine,
      base,
      errors,
      version: browser.version(),
      buttons: {},
    };
    for (const name of ["縦書き", "文字サイズ"])
      report.buttons[name] = await (
        name === "文字サイズ" ? field(name) : btn(name)
      ).boundingBox();
    await shot("horizontal");
    await click("縦書き");
    await shot("vertical");
    report.layout = await page.locator(".typography small").first().innerText();
    console.log(id, report);
    if (!before) {
      const value = async (n) => Number(await field(n).inputValue());
      const pose = async () =>
        Promise.all(["幅", "高さ", "文字サイズ", "文字全体の倍率"].map(value));
      assert.deepEqual(await pose(), [112, 631, 96, 100]);
      assert.ok(
        Object.values(report.buttons).every((b) => b.y + b.height < 844),
      );
      const targets = await page
        .locator(".textHandle")
        .evaluateAll((ns) => ns.map((n) => [n.clientWidth, n.clientHeight]));
      assert.equal(targets.length, 8);
      assert.ok(targets.every(([w, h]) => w >= 44 && h >= 44));
      report.handles = targets;
      await field("文字色").fill("#ff00ff");
      await wait();
      async function ink(selector) {
        await wait();
        return page
          .locator(selector)
          .first()
          .evaluate(async (el) => {
            const canvas = document.createElement("canvas");
            if (el.tagName === "IMG") await el.decode();
            const w = (canvas.width = el.naturalWidth || el.width),
              h = (canvas.height = el.naturalHeight || el.height);
            const g = canvas.getContext("2d");
            g.drawImage(el, 0, 0);
            let left = w,
              right = 0,
              top = h,
              bottom = 0,
              n = 0;
            const p = g.getImageData(0, 0, w, h).data;
            for (let i = 0; i < p.length; i += 4)
              if (p[i] > 204 && p[i + 1] < 50 && p[i + 2] > 204) {
                const x = (i / 4) % w,
                  y = Math.floor(i / 4 / w);
                left = Math.min(x, left);
                right = Math.max(x, right);
                top = Math.min(y, top);
                bottom = Math.max(y, bottom);
                n++;
              }
            return { w, h, n, dx: right - left + 1, dy: bottom - top + 1 };
          });
      }
      const proof = async () => {
        await click("完成プレビュー");
        const data = await ink(".previewBox canvas");
        await click("編集画面に戻る");
        return data;
      };
      report.v = await proof();
      console.log("vertical", report.v);
      assert.ok(report.v.dy > 4 * report.v.dx && report.v.n > 100);
      await click("横書き");
      report.h = await proof();
      assert.ok(report.h.dx > 4 * report.h.dy && report.h.n > 100);
      await click("縦書き");
      assert.deepEqual(await proof(), report.v);
      await click("文字サイズを大きく");
      assert.deepEqual(await pose(), [112, 631, 97, 100]);
      await click("文字サイズを小さく");
      await field("文字サイズ").fill("70");
      await field("文字サイズ").blur();
      assert.deepEqual(await pose(), [112, 631, 70, 100]);
      await shot("sizing");
      const cdp =
        engine === "chromium" ? await page.context().newCDPSession(page) : null;
      const touch = (type, points) =>
        cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points });
      const drag = async (name, dx, dy) => {
        const b = await page
          .locator('.textHandle[aria-label="' + name + '"]')
          .boundingBox();
        const x = Math.round(b.x + 22),
          y = Math.round(b.y + 22);
        if (cdp) {
          const at = (f) => [{ x: x + dx * f, y: y + dy * f, id: 0 }];
          await touch("touchStart", at(0));
          for (let i = 1; i <= 5; i++) await touch("touchMove", at(i / 5));
          await touch("touchEnd", []);
        } else {
          await page.mouse.move(x, y);
          await page.mouse.down();
          await page.mouse.move(x + dx, y + dy, { steps: 5 });
          await page.mouse.up();
        }
        await wait();
      };
      await drag("右下隅で文字全体を拡縮", 5, 27);
      report.corner = await pose();
      console.log("corner", report.corner);
      assert.ok(report.corner[3] > 110 && report.corner[2] === 70);
      assert.ok(
        Math.abs(report.corner[0] / 112 - report.corner[1] / 631) < 0.001,
      );
      await click("元に戻す");
      assert.deepEqual(await pose(), [112, 631, 70, 100]);
      await click("やり直す");
      assert.deepEqual(await pose(), report.corner);
      await drag("右辺で文字枠を変更", 26, 0);
      report.edge = await pose();
      assert.ok(report.edge[0] > report.corner[0] + 60);
      assert.deepEqual(report.corner.slice(1), report.edge.slice(1));
      await drag("下辺で文字枠を変更", 0, -24);
      report.bottom = await pose();
      console.log("edges", report.edge, report.bottom);
      assert.ok(
        report.bottom[1] < report.edge[1] - 50 &&
          report.edge[0] === report.bottom[0],
      );
      assert.deepEqual(report.bottom.slice(2), report.edge.slice(2));
      const pinch = async () => {
        const xy = await page.locator(".workplane").boundingBox();
        const points = (d) =>
          [-1, 1].map((a, id) => ({
            x: 195 + a * d,
            y: xy.y + xy.height / 2,
            id,
          }));
        if (cdp) {
          await touch("touchStart", points(42));
          await touch("touchMove", points(46));
          await touch("touchMove", points(53));
          await touch("touchEnd", []);
        } else {
          for (const [type, d] of [
            ["touchstart", 42],
            ["touchmove", 46],
            ["touchmove", 53],
            ["touchend", 0],
          ]) {
            await page.locator(".workplane").evaluate(
              (el, [type, pts]) => {
                const e = new Event(type, { bubbles: true, cancelable: true });
                Object.defineProperty(e, "touches", {
                  value: pts.map((p) => ({ clientX: p.x, clientY: p.y })),
                });
                el.dispatchEvent(e);
              },
              [type, d ? points(d) : []],
            );
          }
        }
        await wait();
      };
      await click("文字ピンチ");
      await pinch();
      report.pinch = {
        input: cdp ? "CDP touch" : "mouse drag + synthetic touch events",
        after: await pose(),
        zoom: await page.locator(".zoomText").innerText(),
      };
      console.log("pinch", report.pinch);
      assert.ok(report.pinch.after[3] > report.bottom[3] * 1.2);
      assert.equal(report.pinch.zoom, "100%");
      await click("元に戻す");
      assert.deepEqual(await pose(), report.bottom);
      await click("文字ピンチを終了");
      await pinch();
      report.camera = await page.locator(".zoomText").innerText();
      assert.ok(parseFloat(report.camera) > 120);
      await click("全体を表示");
      if (!(await field("文字内容").isVisible())) {
        await click("レイヤー");
        await page
          .locator(".stack")
          .getByRole("button", { name: "タイトル", exact: true })
          .click();
        await click("編集");
      }
      assert.deepEqual(await pose(), report.bottom);
      await field("文字内容").fill("12月の約束\n『湖』ーA。");
      await field("文字内容").evaluate((el) => {
        el.focus();
        el.setSelectionRange(4, 6);
        document.dispatchEvent(new Event("selectionchange"));
      });
      await click("部分・ルビ");
      await field("読み").fill("やくそく");
      await click("ルビを適用");
      await click("太字にする");
      await click("横書き");
      await click("縦書き");
      await click("基本");
      report.final = await proof();
      await click("書き出し");
      await click("PNGを生成");
      await click("完成画像を表示");
      report.png = await ink("dialog img");
      assert.deepEqual(report.png, report.final);
      await click("‹ 出力に戻る");
      await click("編集画面に戻る");
      await page.waitForTimeout(1050);
      await page.reload();
      await field("文字内容").waitFor();
      assert.equal(await btn("縦書き").getAttribute("aria-pressed"), "true");
      assert.deepEqual(await proof(), report.final);
      const download = async (name) => {
        const ready = page.waitForEvent("download");
        await click(name);
        return fs.readFile(await (await ready).path());
      };
      report.roundtrip = [];
      for (const ext of ["json", "zip"]) {
        await click("作品と保存");
        const buffer = await download(
          ext === "json" ? "JSON出力" : "作品ZIP出力",
        );
        await field("作品を読み込む").setInputFiles({
          name: "type." + ext,
          mimeType: "application/" + ext,
          buffer,
        });
        await page.locator("dialog").waitFor({ state: "hidden" });
        await wait();
        assert.deepEqual(await proof(), report.final);
        report.roundtrip.push(ext);
      }
    }
    assert.deepEqual(errors, []);
    await fs.writeFile(out + id + ".json", JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
  }
}
