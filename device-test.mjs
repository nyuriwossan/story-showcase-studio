import { chromium, webkit, firefox } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const base =
  process.env.BASE || "http://127.0.0.1:3000/story-showcase-studio-staging/";
const dir = process.env.EVIDENCE || "evidence/device";
fs.mkdirSync(dir, { recursive: true });
const delay = (ms) => new Promise((ok) => setTimeout(ok, ms));
async function trial(engine) {
  const name = engine.name(),
    stem = dir + "/" + name;
  const b = await engine.launch({
    executablePath: process.env[name.toUpperCase()],
  });
  const log = {
    url: base,
    engine: name,
    version: b.version(),
    errors: [],
    sizes: [],
  };
  try {
    const ctx = await b.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      locale: "ja-JP",
      hasTouch: true,
      isMobile: name !== "firefox",
      acceptDownloads: true,
    });
    let p;
    async function open(url = base) {
      p = await ctx.newPage();
      p.setDefaultTimeout(18000);
      p.on("pageerror", (e) => log.errors.push(e.message));
      await p.goto(url, { waitUntil: "domcontentloaded" });
    }
    await open();
    const btn = (t) => p.getByRole("button", { name: t, exact: true }),
      tap = (t) => btn(t).click();
    const tab = (i) => p.locator("nav button").nth(i).click();
    const read = () => p.locator(".answer").innerText();
    const wait = (s) =>
      p.waitForFunction(
        (t) => document.querySelector(".answer")?.innerText.includes(t),
        s,
      );
    const shot = async (id) => {
      if (name === "webkit")
        await p.screenshot({ path: stem + "-" + id + ".png", scale: "css" });
    };
    const dl = async (t) => {
      const [d] = await Promise.all([p.waitForEvent("download"), tap(t)]);
      return {
        name: d.suggestedFilename(),
        buffer: fs.readFileSync(await d.path()),
      };
    };
    await p.locator("canvas[data-drawn]").waitFor();
    const snap = () => p.locator("canvas").evaluate((c) => c.toDataURL());
    const initial = await snap();
    const paper = () => p.locator("canvas").boundingBox();
    const start = await paper();
    const setting = p.locator(".settings");
    await setting.evaluate((e) => (e.scrollTop = e.scrollHeight));
    await delay(120);
    assert.deepEqual(start, await paper());
    assert(await setting.evaluate((e) => e.scrollTop > 0));
    log.previewFixed = start;
    await setting.evaluate((e) => (e.scrollTop = 150));
    await shot("editor");
    for (const [label, last] of [
      ["回転", 21],
      ["不透明度 %", 65],
      ["上下フェード", 27],
    ]) {
      const slider = p.getByRole("slider", { name: label, exact: true });
      await slider.evaluate((el, last) => {
        const set = Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value",
        ).set;
        for (let i = 0; i <= last; i++) {
          set.call(el, String(i));
          el.dispatchEvent(new Event("input", { bubbles: true }));
        }
        el.dispatchEvent(new Event("change", { bubbles: true }));
      }, last);
      await delay(150);
      assert.equal(
        await p.getByLabel(label + " 数値", { exact: true }).inputValue(),
        String(last),
      );
    }
    assert.notEqual(initial, await snap());
    const angle = p.getByLabel("回転 数値");
    await angle.fill("17");
    await angle.blur();
    await delay(180);
    assert.equal(
      await p.getByRole("slider", { name: "回転" }).inputValue(),
      "17",
    );
    await tap("パネル最小");
    assert(!(await setting.isVisible()));
    await tap("パネル展開");
    assert(await setting.isVisible());
    await tap("パネル標準");
    await tap("全画面");
    assert(!(await setting.isVisible()));
    await tap("元に戻す");
    await tap("保存");
    await p.waitForFunction(() =>
      document.querySelector("output").innerText.includes("保存完了"),
    );
    const original = await snap();
    await tap("保存・出力テスト");
    assert.match(await read(), /未実施/);
    await shot("start");
    for (const t of [
      "通常PNG",
      "透過PNG",
      "1080×1920",
      "1440×2560",
      "2160×3840",
      "1080×6000",
    ]) {
      if (t === "1080×1920") await tab(1);
      const normal = t.includes("PNG");
      await tap(t + (normal ? "を生成" : " px"));
      await wait("生成成功");
      const message = await read();
      const img = p.getByAltText("生成したPNG");
      const dims = await img.evaluate(async (i) => {
        await i.decode();
        return [i.naturalWidth, i.naturalHeight];
      });
      assert.equal(dims.join("×"), normal ? "720×1280" : t);
      if (normal) {
        const { name: filename, buffer } = await dl("ダウンロード");
        assert(message.includes(filename));
        assert.deepEqual(
          [buffer.readUInt32BE(16), buffer.readUInt32BE(20)],
          dims,
        );
        const a = await img.evaluate((el) => {
          const c = document.createElement("canvas");
          c.width = c.height = 1;
          const g = c.getContext("2d");
          g.drawImage(el, 0, 0);
          return g.getImageData(0, 0, 1, 1).data[3];
        });
        assert.equal(a, t === "透過PNG" ? 0 : 255);
        await shot(t === "通常PNG" ? "normal" : "alpha");
      }
      assert.match(await p.locator(".manual").innerText(), /本人確認　未確認/);
      log.sizes.push(message);
    }
    console.log(name, "PNG OK");
    await tab(2);
    await tap("試験用に変更");
    await tap("編集状態を保存");
    await wait("書き込み完了");
    await shot("storage");
    await Promise.all([
      p.waitForEvent("domcontentloaded"),
      tap("このページを再読み込み"),
    ]);
    await tap("保存状態を復元");
    await wait("復元完了");
    log.reload = await read();
    assert.match(await p.locator(".manual").innerText(), /未確認/);
    await tap("C2　Safari再起動");
    assert.match(await read(), /未実施/);
    await tap("試験用に変更");
    await tap("編集状態を保存");
    await wait("書き込み完了");
    const url = p.url();
    await p.close();
    await open(url);
    await tap("保存状態を復元");
    await wait("復元完了");
    log.newTab = await read();
    assert(log.newTab.includes("Safari再起動"));
    assert.match(await p.locator(".manual").innerText(), /未確認/);
    console.log(name, "IDB OK");
    await tab(3);
    for (const fmt of ["JSON", "ZIP"]) {
      await tap(fmt + "試験");
      const file = await dl(fmt + "出力");
      await tap("試験用に変更");
      await p.locator(".picker input:enabled").waitFor({ state: "attached" });
      const picker = p.locator(".picker input");
      const mimeType = fmt === "JSON" ? "application/json" : "application/zip";
      if (fmt === "JSON") {
        const bad = JSON.parse(file.buffer.toString());
        bad.refs = ["missing"];
        await picker.setInputFiles({
          ...file,
          mimeType,
          buffer: Buffer.from(JSON.stringify(bad)),
        });
        await wait("失敗");
        log.invalidRef = await read();
        assert(await btn("復元を確認").isDisabled());
      }
      await picker.setInputFiles({ ...file, mimeType });
      await delay(400);
      console.log(name, fmt, file.name, file.buffer.length, await read());
      await wait("出力時と一致");
      log[fmt] = await read();
      assert.match(log[fmt], /2\/2/);
      assert.match(await p.locator(".manual").innerText(), /未確認/);
    }
    await shot("roundtrip");
    await tap("結果一覧");
    const report = await p.getByLabel("試験結果").inputValue();
    assert.equal(report.match(/本人確認　未確認/g)?.length, 10);
    await tap("試験結果をコピー");
    await p.getByRole("status").last().waitFor();
    log.copy = await p.locator(".tools p").innerText();
    await tap("復元を確認");
    assert(
      (await p.getByLabel("試験結果").inputValue()).includes(
        "本人確認　復元を確認",
      ),
    );
    await tap("未確認");
    await tab(1);
    await p.evaluate(() => {
      HTMLCanvasElement.prototype.toBlob = function (cb) {
        cb(null);
      };
    });
    await tap("1080×1920 px");
    await wait("生成失敗");
    log.encodeError = await read();
    assert(await btn("保存を確認").isDisabled());
    await tab(2);
    p.once("dialog", (d) => d.accept());
    await tap("試験データを初期化");
    await p.getByText("試験データを初期化しました。").waitFor();
    assert.match(await read(), /未実施/);
    await tap("保存状態を復元");
    await wait("失敗");
    log.afterReset = await read();
    await tap("‹ 編集に戻る");
    await tap("復元");
    await p.waitForFunction(() =>
      document.querySelector("output").innerText.includes("読込完了"),
    );
    await delay(250);
    assert.equal(await snap(), original);
    log.regularSlotIntact = true;
    assert.equal(log.errors.length, 0);
    log.completed = true;
    console.log(name, "END");
  } catch (e) {
    log.failure = e.stack;
    console.error(name, e);
    process.exitCode = 1;
  } finally {
    fs.writeFileSync(stem + ".json", JSON.stringify(log, null, 2));
    await b.close();
  }
}
await Promise.all(
  [chromium, webkit, firefox]
    .filter((e) => !process.env.ENGINE || process.env.ENGINE === e.name())
    .map(trial),
);
