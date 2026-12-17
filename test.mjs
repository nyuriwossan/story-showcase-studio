import { chromium, webkit, firefox } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
async function test(engine) {
  const name = engine.name(),
    base = (process.env.EVIDENCE || "dist/phase-0-") + name;
  const log = (...args) => {
    console.log(name, ...args);
    fs.appendFileSync(base + ".txt", args.join(" ") + "\n");
  };
  fs.writeFileSync(base + ".txt", "");
  let b;
  try {
    b = await engine.launch({
      executablePath: process.env[name.toUpperCase()],
      timeout: 12000,
    });
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => log("ERROR", e.message));
    await p.goto(
      process.env.BASE ||
        "http://127.0.0.1:4173/story-showcase-studio/phase-0.html",
    );
    const canvas = p.locator("canvas"),
      btn = (t) => p.getByRole("button", { name: t, exact: true }),
      click = (t) => btn(t).click(),
      out = p.locator("output"),
      wait = (t) =>
        p.waitForFunction(
          (t) => document.querySelector("output").innerText.includes(t),
          t,
        );
    await canvas.waitFor();
    await p.waitForTimeout(300);
    log(
      b.version(),
      await p.evaluate(() =>
        [
          "filter" in document.createElement("canvas").getContext("2d"),
          document.documentElement.scrollWidth,
        ].join(" "),
      ),
    );
    await p.screenshot({ path: base + ".png" });
    const dl = async (t) => {
      const [d] = await Promise.all([p.waitForEvent("download"), click(t)]);
      return fs.readFileSync(await d.path());
    };
    const pixels = () => canvas.evaluate((c) => c.toDataURL().split(",")[1]);
    const dim = p.locator("select").last();
    async function png(label) {
      await click("PNG");
      await btn("画像保存").waitFor();
      const data = await dl("画像保存");
      const actual = data.readUInt32BE(16) + "×" + data.readUInt32BE(20);
      log(actual, await out.innerText(), data.length);
      assert.equal(actual, await dim.inputValue());
      if (label) {
        fs.writeFileSync(base + label + ".png", data);
        fs.writeFileSync(
          base + label + "-preview.png",
          Buffer.from(await pixels(), "base64"),
        );
        const diff = await canvas.evaluate(async (c, str) => {
          const im = new Image();
          im.src = "data:image/png;base64," + str;
          await im.decode();
          const d = document.createElement("canvas");
          d.width = c.width;
          d.height = c.height;
          const ctx = d.getContext("2d");
          ctx.drawImage(im, 0, 0);
          const read = (x) => x.getImageData(0, 0, c.width, c.height).data,
            a = read(c.getContext("2d")),
            b = read(ctx);
          let max = 0,
            n = 0,
            alpha = 0,
            alphaMax = 0,
            preMax = 0;
          for (let i = 0; i < a.length; i++) {
            const v = Math.abs(a[i] - b[i]);
            if (v) n++;
            max = Math.max(max, v);
            if (i % 4 === 3) {
              if (a[i] > 0 && a[i] < 255) alpha++;
              alphaMax = Math.max(alphaMax, v);
              for (let j = 1; j <= 3; j++)
                preMax = Math.max(
                  preMax,
                  Math.abs(a[i - j] * a[i] - b[i - j] * b[i]) / 255,
                );
            }
          }
          return { max, n, alpha, alphaMax, preMax };
        }, data.toString("base64"));
        log(label, JSON.stringify(diff));
      }
    }
    await dim.selectOption("720×1280");
    await p.getByText("ガイド", { exact: true }).tap();
    await png("-cover");
    await p.getByText("背景透過", { exact: true }).click();
    await p.locator("select").first().selectOption("複合");
    await png("-alpha");
    await p.getByText("背景透過", { exact: true }).click();
    for (const mode of ["multiply", "screen", "overlay"]) {
      await p.locator("select").nth(1).selectOption(mode);
      log(mode, (await pixels()).length);
    }
    for (const t of ["ぼかし", "縮小方式", "血飛沫", "前面"]) {
      await p.getByText(t, { exact: true }).click();
      await p.waitForTimeout(100);
      log(t, (await pixels()).length);
    }
    await p.reload();
    await canvas.waitFor();
    for (const d of ["1080×1920", "1440×2560", "2160×3840", "1080×6000"]) {
      await dim.selectOption(d);
      await png();
    }
    await dim.selectOption("1080×1920");
    for (const t of ["JPEG", "WEBP"]) {
      await click(t);
      await btn("画像保存").waitFor();
      log(t, await out.innerText());
    }
    await click("10枚試験");
    await btn("取消").waitFor({ state: "visible" });
    await click("取消");
    await wait("取消");
    log(await out.innerText());
    await click("10枚試験");
    await btn("画像保存").waitFor({ timeout: 60000 });
    log(await out.innerText());
    await p.evaluate(() => {
      const orig = HTMLCanvasElement.prototype.toBlob;
      let n = 0;
      HTMLCanvasElement.prototype.toBlob = function (cb, ...args) {
        if (++n === 3) cb(null);
        else orig.call(this, cb, ...args);
      };
    });
    await click("10枚試験");
    await wait("失敗");
    log(await out.innerText());
    await click("容量・永続化");
    await p.waitForTimeout(1200);
    log(await out.innerText());
    await click("欧文試験書体");
    await wait("読込完了");
    await p.getByLabel("本文").fill("冬の夜に君と『約束』ー🌙12月、A。");
    await p.getByLabel("本文").blur();
    await click("保存");
    await wait("保存完了");
    log(await out.innerText());
    const before = await pixels(),
      json = await dl("JSON"),
      zip = await dl("作品ZIP");
    log("JSON", json.toString(), "ZIP", zip.length);
    await p.reload();
    await click("復元");
    await wait("読込完了");
    await p.waitForTimeout(250);
    log("restore pixels", before === (await pixels()));
    await click("標準");
    for (const [ext, buffer] of [
      ["zip", zip],
      ["json", json],
    ]) {
      await p.reload();
      await p.getByLabel("復元ファイル").setInputFiles({
        name: "test." + ext,
        mimeType: "application/" + ext,
        buffer,
      });
      await wait("読込完了");
      log(
        ext,
        "missing blocked",
        await btn("PNG").isDisabled(),
        json.equals(await dl("JSON")),
      );
    }
    await p.evaluate(() => {
      IDBObjectStore.prototype.put = () => {
        throw new DOMException("test", "QuotaExceededError");
      };
    });
    await click("保存");
    await wait("失敗");
    log(await out.innerText());
    await p.reload();
    await canvas.waitFor();
    await p.waitForTimeout(250);
    await p.evaluate(() => scrollTo(0, 0));
    await p.waitForTimeout(150);
    const box = await canvas.boundingBox();
    await p.mouse.move(box.x + 90, box.y + 150);
    await p.mouse.down();
    await p.mouse.move(box.x + 110, box.y + 160);
    await p.mouse.up();
    if (name === "chromium") {
      const cd = await p.context().newCDPSession(p);
      for (const [type, xs] of [
        ["touchStart", [160, 220]],
        ["touchMove", [140, 240]],
        ["touchEnd", []],
      ])
        await cd.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: xs.map((x, id) => ({ x, y: 250, id })),
        });
    }
    log("gesture", String(await dl("JSON")), await p.evaluate(() => scrollY));
    log("END");
  } catch (e) {
    log("FAIL", e.stack.slice(0, 900));
    process.exitCode = 1;
  } finally {
    await b?.close();
  }
}
await Promise.all(
  [chromium, webkit, firefox]
    .filter((e) => !process.env.ENGINE || process.env.ENGINE === e.name())
    .map(test),
);
