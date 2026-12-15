import { chromium, webkit, firefox } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
const base =
  process.env.BASE || "http://127.0.0.1:3000/story-showcase-studio-staging/";
const sha = (d) => createHash("sha256").update(d).digest("hex");
const dir = process.env.OUTPUT_DIR || "evidence/extra/";
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
for (const engine of [chromium, webkit, firefox]) {
  const name = engine.name();
  if (process.env.ENGINE && name !== process.env.ENGINE) continue;
  const report = { name, errors: [], modes: [] };
  const b = await engine.launch({
    executablePath: process.env[name.toUpperCase()],
  });
  try {
    report.version = b.version();
    const context = await b.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      deviceScaleFactor: 2,
    });
    const p = await context.newPage();
    p.on("pageerror", (e) => report.errors.push(e.message));
    p.setDefaultTimeout(7000);
    const btn = (t) => p.getByRole("button", { name: t, exact: true });
    const click = (t) => btn(t).click();
    const raw = () =>
      p.locator(".frame > canvas").evaluate((el) => el.dataset.pose);
    const pose = async () => JSON.parse(await raw());
    const selected = () => p.locator("[data-selected]").innerText();
    const snap = () =>
      p
        .locator("canvas")
        .first()
        .evaluate((el) => el.toDataURL().split(",")[1]);
    const ready = () =>
      p.waitForSelector('output[data-memory]:not([data-memory="0"])');
    const getPng = async () => {
      const [d] = await Promise.all([
        p.waitForEvent("download"),
        click("比較PNG"),
      ]);
      return fs.readFileSync(await d.path());
    };
    const sys = name === "chromium" ? await b.newBrowserCDPSession() : null;
    const cd = sys ? await context.newCDPSession(p) : null;
    async function rss() {
      if (!sys) return null;
      const list = (await sys.send("SystemInfo.getProcessInfo")).processInfo;
      return list
        .filter((t) => t.type === "renderer")
        .reduce((total, t) => {
          try {
            return (
              total +
              Number(
                fs
                  .readFileSync("/proc/" + t.id + "/status", "utf8")
                  .match(/VmRSS:\s+(\d+)/)[1],
              )
            );
          } catch {
            return total;
          }
        }, 0);
    }
    await p.addInitScript(() => {
      const open = IDBFactory.prototype.open;
      window.seen = [];
      IDBFactory.prototype.open = function (id, ...args) {
        window.seen.push(id);
        return open.call(this, id, ...args);
      };
    });
    await p.goto(base);
    await p.locator("canvas").waitFor();
    await delay(150);
    assert.match(await p.locator(".notice").innerText(), /検証専用/);
    const cover = await snap();
    await p.getByText("血飛沫", { exact: true }).click();
    await delay(150);
    const blood = await snap();
    assert.notEqual(blood, cover);
    fs.writeFileSync(dir + name + "-blood.png", Buffer.from(blood, "base64"));
    await click("再配置 #77");
    await delay(120);
    assert.notEqual(blood, await snap());
    await click("保存");
    await p.waitForFunction(() =>
      document.querySelector("output").innerText.includes("保存完了"),
    );
    report.db = await p.evaluate(() => window.seen);
    assert(
      report.db.every((db) => db === "story-showcase-studio:spike:staging"),
    );
    await p.reload();
    await click("復元");
    await p.waitForFunction(() =>
      document.querySelector("output").innerText.includes("読込完了"),
    );
    assert(await p.getByLabel("血飛沫").isChecked());
    report.blood = "change, seed and reload OK";
    await click("操作比較");
    await ready();
    for (const mode of ["Canvas 2D", "Konva"]) {
      if (mode === "Konva") {
        await click(mode);
        await ready();
      }
      await p.evaluate(() => scrollTo(0, 0));
      await delay(300);
      const r = {
        mode,
        overlayBytes: +(await p
          .locator("[data-memory]")
          .getAttribute("data-memory")),
        rssKiB: [await rss()],
      };
      report.modes.push(r);
      const box = await p.locator(".control").boundingBox();
      const xy = (x, y) => [
        box.x + (box.width * x) / 360,
        box.y + (box.height * y) / 640,
      ];
      const tap = async (x, y) => {
        await p.touchscreen.tap(...xy(x, y));
        await delay(130);
      };
      const drag = async (x, y, dx, dy, touch = false, steps = 5) => {
        if (touch) {
          const pt = (type, x, y) =>
            cd.send("Input.dispatchTouchEvent", {
              type,
              touchPoints: type === "touchEnd" ? [] : [{ x, y }],
            });
          await pt("touchStart", ...xy(x, y));
          for (let j = 1; j <= steps; j++)
            await pt(
              "touchMove",
              ...xy(x + (dx * j) / steps, y + (dy * j) / steps),
            );
          await pt("touchEnd");
        } else {
          await p.mouse.move(...xy(x, y));
          await p.mouse.down();
          await p.mouse.move(...xy(x + dx, y + dy), { steps });
          await p.mouse.up();
        }
        await delay(130);
      };
      await tap(158, 272);
      r.tap = await selected();
      assert.match(r.tap, /画像/);
      await drag(158, 272, 21, 17);
      r.moved = await pose();
      assert(Math.abs(r.moved[0].x - 179) < 3);
      await click("位置を戻す");
      await delay(150);
      await drag(275.6, 389.6, 18, 18);
      r.scaled = await pose();
      assert(r.scaled[0].size > 0.74);
      await click("位置を戻す");
      await delay(150);
      await drag(158, 121.4, 48, 12);
      r.rotated = await pose();
      assert(Math.abs(r.rotated[0].turn) > 5);
      await click("位置を戻す");
      await delay(150);
      if (cd) {
        await drag(158, 272, 21, 21, true);
        r.touchDrag = await pose();
        assert(r.touchDrag[0].x > 166);
        await click("位置を戻す");
        await delay(100);
      }
      await p.getByLabel("複数", { exact: true }).check();
      await tap(180, 514);
      r.multi = await selected();
      assert.match(r.multi, /画像・名前/);
      await drag(180, 514, 17, -9);
      r.multiMove = await pose();
      const [a, h] = r.multiMove;
      assert(a.x > 168 && Math.abs(a.x - h.x + 22) < 1);
      await click("位置を戻す");
      await delay(150);
      await drag(275.6, 546, -16, -33);
      r.multiScale = await pose();
      assert(r.multiScale.every((v, i) => v.size < [0.69, 0.99][i]));
      await click("位置を戻す");
      await delay(150);
      await drag(158, 121.4, 38, 10);
      r.multiRotate = await pose();
      assert(r.multiRotate.every((v) => Math.abs(v.turn) > 4));
      r.rssKiB.push(await rss());
      await p.screenshot({
        path: dir + name + "-" + mode.split(" ")[0] + ".png",
      });
      const view = Buffer.from(await snap(), "base64");
      const png = await getPng();
      const key = dir + name + "-" + mode.split(" ")[0];
      fs.writeFileSync(key + "-view.png", view);
      fs.writeFileSync(key + "-out.png", png);
      r.png = { view: sha(view), out: sha(png) };
      const before = await raw();
      await click(mode === "Konva" ? "Canvas 2D" : "Konva");
      await ready();
      await delay(300);
      assert.equal(await raw(), before);
      const same = Buffer.from(await snap(), "base64");
      assert.equal(sha(same), sha(view));
      r.switch = "identical";
      await click("位置を戻す");
      await p.getByLabel("複数", { exact: true }).uncheck();
      if (mode === "Canvas 2D") {
        // Discard the first Konva instance and mount again for the second trial.
        await click("Canvas 2D");
        await ready();
      }
      console.log(name, mode, "OK");
    }
    await click("試作に戻る");
    await p.locator("canvas").waitFor();
    // Flat opaque source of known RGB, no external files or user content.
    const rgb = [190, 74, 33];
    const src = await p.evaluate((rgb) => {
      const c = document.createElement("canvas");
      c.width = c.height = 64;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "rgb(" + rgb.join(",") + ")";
      ctx.fillRect(0, 0, 64, 64);
      return c.toDataURL().split(",")[1];
    }, rgb);
    await p.route("**/dusk.png", (route) =>
      route.fulfill({
        body: Buffer.from(src, "base64"),
        contentType: "image/png",
      }),
    );
    await p.reload();
    await p.locator("canvas").waitFor();
    await p.getByText("前面", { exact: true }).click();
    await p.getByText("画像表示", { exact: true }).click();
    const pixel = async () => {
      await delay(140);
      return p
        .locator("canvas")
        .evaluate((c) =>
          Array.from(c.getContext("2d").getImageData(330, 570, 1, 1).data),
        );
    };
    const bg = await pixel();
    await p.getByText("画像表示", { exact: true }).click();
    report.blend = { bg, rgb, alpha: 0.94, rows: [] };
    for (const [mode, formula] of Object.entries({
      "source-over": (b, s) => s,
      multiply: (b, s) => b * s,
      screen: (b, s) => 1 - (1 - b) * (1 - s),
      overlay: (b, s) => (b <= 0.5 ? 2 * b * s : 1 - 2 * (1 - b) * (1 - s)),
    })) {
      await p.getByLabel("合成", { exact: true }).selectOption(mode);
      const actual = await pixel();
      const expected = rgb
        .map((v, i) =>
          Math.round(0.06 * bg[i] + 0.94 * 255 * formula(bg[i] / 255, v / 255)),
        )
        .concat(255);
      const error = Math.max(
        ...expected.map((v, i) => Math.abs(v - actual[i])),
      );
      report.blend.rows.push({ mode, actual, expected, error });
    }
    assert(report.blend.rows.every((r) => r.error <= 2));
    assert.equal(report.errors.length, 0);
    report.end = true;
  } catch (e) {
    console.error(name, e);
    report.failure = e.stack;
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(dir + name + ".json", JSON.stringify(report, null, 2));
    await b.close();
  }
}
