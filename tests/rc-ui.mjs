import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://127.0.0.1:4355/phase-9/",
  dir = "evidence/rc/" + (process.env.BASE ? "live" : "screens") + "/";
fs.mkdirSync(dir, { recursive: true });
for (const engine of (process.env.ENGINE || "chromium,webkit,firefox").split(
  ",",
)) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  const context = await b.newContext({
    hasTouch: true,
    isMobile: engine !== "firefox",
    viewport: { width: 390, height: 844 },
    locale: "ja-JP",
  });
  const p = await context.newPage(),
    btn = (name) => p.getByRole("button", { name, exact: true }).first(),
    click = (name) => btn(name).click(),
    label = (name) => p.getByLabel(name, { exact: true }).first(),
    shot = (key) => p.screenshot({ path: dir + engine + "-" + key + ".png" });
  const results = { engine, version: b.version(), base },
    requests = [],
    errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("dialog", (d) => d.accept());
  p.on("request", (r) => {
    if (r.url().includes("PretendardJP.")) requests.push(r.url());
  });
  p.setDefaultTimeout(45000);
  const read = async () => {
    await p.waitForFunction(() =>
      document.querySelector(".saveState")?.textContent.includes("保存済み"),
    );
    return p.evaluate(
      () =>
        new Promise((ok, no) => {
          const r = indexedDB.open("story-showcase-studio:editor:staging:v9");
          r.onsuccess = () => {
            const db = r.result,
              t = db.transaction("works").objectStore("works").getAll();
            t.onsuccess = () => {
              db.close();
              ok(t.result.map((v) => v.snapshot));
            };
            t.onerror = no;
          };
        }),
    );
  };
  try {
    if (engine === "chromium" && !process.env.BASE) {
      await p.goto(new URL("../previous/", base).href);
      await label("文字内容").waitFor();
      await read();
      await shot("before");
      await click("新規作品作成");
      await click("掲載先向け制作");
      await click("制作背景色のスポイト");
      await p
        .locator(".sample9 input[type=file]")
        .setInputFiles("tests/media/zeta.png");
      await p.waitForFunction(
        () => document.querySelector(".sample9 canvas").width === 1080,
      );
      await p.locator(".sample9 canvas").click({ position: { x: 30, y: 40 } });
      await shot("before-color");
      await p.goto(base);
      await label("文字内容").waitFor();
      assert.equal((await read())[0].name, "星降る湖の夜");
      results.previousRestored = true;
      await context.close();
    }
  } finally {
    if (!p.isClosed()) await context.close();
  }
  const opts = {
    hasTouch: true,
    isMobile: engine !== "firefox",
    viewport: { width: 390, height: 844 },
    locale: "ja-JP",
  };
  async function newContext() {
    if (engine !== "firefox" || !process.env.FIREFOX_CA_DB)
      return b.newContext(opts);
    const profile = fs.mkdtempSync("../rc-firefox-");
    fs.copyFileSync(process.env.FIREFOX_CA_DB, profile + "/cert9.db");
    return pw.firefox.launchPersistentContext(profile, {
      ...opts,
      executablePath: process.env.FIREFOX,
    });
  }
  const c = await newContext(),
    page = await c.newPage();
  try {
    const button = (name) =>
        page.getByRole("button", { name, exact: true }).first(),
      press = (name) => button(name).click(),
      pic = (key) =>
        page.screenshot({ path: dir + engine + "-" + key + ".png" });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("dialog", (d) => d.accept());
    page.on("request", (r) => {
      if (r.url().includes("PretendardJP.")) requests.push(r.url());
    });
    page.setDefaultTimeout(50000);
    await page.goto(base);
    await page.locator(".welcomeMenu").waitFor();
    await pic("start");
    assert.equal(requests.length, 0);
    const works = async () =>
      page.evaluate(
        () =>
          new Promise((ok, no) => {
            const r = indexedDB.open("story-showcase-studio:editor:staging:v9");
            r.onsuccess = () => {
              const db = r.result,
                t = db.transaction("works").objectStore("works").getAll();
              t.onsuccess = () => {
                db.close();
                ok(t.result.map((v) => v.snapshot));
              };
              t.onerror = no;
            };
          }),
      );
    const saved = async () => {
      await page.waitForTimeout(950);
      await page.waitForFunction(() =>
        document.querySelector(".saveState")?.textContent.includes("保存済み"),
      );
      return (await works())[0].pages[0].layers;
    };
    await press("新規作成");
    await page.locator(".workshop").waitFor();
    await press("キャンセル");
    assert.equal((await works()).length, 0);
    results.empty = true;
    await page.locator(".welcomeMenu button").nth(1).click();
    await press("制作背景色のスポイト");
    const apply = button("この色を適用");
    assert.ok(await apply.isDisabled());
    await page
      .locator(".sample9 input[type=file]")
      .setInputFiles("tests/media/zeta.png");
    await page.waitForFunction(
      () => document.querySelector(".sample9 canvas").width === 1080,
    );
    await page.locator(".sample9 canvas").tap({ position: { x: 20, y: 30 } });
    await page.waitForFunction(() =>
      document.querySelector(".pickCommit").textContent.includes("#151516"),
    );
    const bounds = await apply.boundingBox();
    assert.ok(bounds.height >= 44 && bounds.y + bounds.height <= 844);
    results.apply = bounds;
    await page.waitForTimeout(250);
    await pic("color");
    await apply.tap();
    await page.getByLabel("表題", { exact: true }).fill("雪月花  ABC");
    await page.locator(".options textarea").first().fill("春の朝  Morning");
    await page.waitForFunction(
      () =>
        document.fonts.check('400 32px "sss_PretendardJP"') &&
        [...document.fonts].some(
          (f) => f.family === "sss_PretendardJP" && f.status === "loaded",
        ),
    );
    await page.waitForTimeout(400);
    await pic("zeta");
    await press("作成して編集");
    await page.locator(".app").waitFor();
    const original = await saved();
    assert.ok(
      original.some(
        (l) =>
          l.rich?.ja === "PretendardJP" &&
          l.rich.latin === "PretendardJP" &&
          l.fill === "#B9B9BB",
      ),
    );
    results.fontParts = requests.length;
    assert.equal(requests.length, 7);
    results.weights = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 520;
      canvas.height = 110;
      const g = canvas.getContext("2d");
      return ["雪月花", "Morning"].map((t) =>
        [300, 700].map((w) => {
          g.clearRect(0, 0, 520, 110);
          g.font = w + ' 72px "sss_PretendardJP"';
          g.fillText(t, 10, 80);
          return g
            .getImageData(0, 0, 520, 110)
            .data.reduce((s, v, i) => s + (i % 4 === 3 ? v : 0), 0);
        }),
      );
    });
    for (const [a, b] of results.weights) assert.ok(a > 0 && b > a);
    await press("追加");
    await page
      .locator("summary")
      .filter({ hasText: "エフェクトを追加" })
      .first()
      .click();
    await page
      .getByLabel("効果カテゴリ", { exact: true })
      .selectOption("花・植物");
    await button("桜").tap();
    await press("確定して編集");
    const initial = await saved(),
      fx = initial.at(-1);
    await press("効果全体を移動・拡縮");
    const box = page.locator(".fxOverlay");
    await box.waitFor();
    await pic("effect");
    const touch = engine === "chromium" ? await c.newCDPSession(page) : null;
    async function drag(locator, dx, dy, cancel = false) {
      const rect = await locator.boundingBox(),
        x = rect.x + rect.width / 2,
        y = rect.y + rect.height / 2;
      if (touch) {
        const send = (type, x, y) =>
          touch.send("Input.dispatchTouchEvent", {
            type,
            touchPoints: x ? [{ x, y, id: 1 }] : [],
          });
        await send("touchStart", x, y);
        for (let i = 1; i <= 5; i++)
          await send("touchMove", x + (dx * i) / 5, y + (dy * i) / 5);
        await send(cancel ? "touchCancel" : "touchEnd");
      } else {
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x + dx, y + dy, { steps: 5 });
        await page.mouse.up();
      }
    }
    const handle = (s) => box.locator("span[data-action=" + s + "]");
    if (touch) {
      await drag(handle("move"), 20, -10, true);
      assert.deepEqual((await saved()).at(-1), fx);
      results.cancel = true;
    }
    await drag(handle("move"), 13, 6);
    const moved = await saved();
    assert.deepEqual(moved.slice(0, -1), initial.slice(0, -1));
    assert.equal(moved.at(-1).effect.target, "free");
    assert.equal(moved.at(-1).effect.seed, fx.effect.seed);
    assert.ok(moved.at(-1).x > fx.x);
    await press("元に戻す");
    assert.deepEqual((await saved()).at(-1), fx);
    await press("やり直す");
    assert.deepEqual((await saved()).at(-1), moved.at(-1));
    await drag(handle("resize"), -12, -14);
    const smaller = (await saved()).at(-1);
    assert.ok(smaller.w < fx.w);
    await press("効果全体 · 終了");
    await page
      .getByLabel("配置パターン", { exact: true })
      .selectOption("自由範囲");
    await press("配置枠をプレビューで指定");
    await drag(handle("move"), 8, 5);
    const placed = (await saved()).at(-1);
    assert.ok(placed.effect.region.x > fx.effect.region.x);
    await drag(handle("resize"), -8, -10);
    const resized = (await saved()).at(-1);
    assert.ok(resized.effect.region.w < placed.effect.region.w);
    results.gesture = {
      input: touch ? "CDP touch" : "mouse",
      seed: fx.effect.seed,
      x: [fx.x, moved.at(-1).x],
      w: [fx.w, smaller.w],
      region: resized.effect.region,
    };
    await pic("region");
    await page.setViewportSize({ width: 844, height: 390 });
    await page.waitForTimeout(400);
    await press("拡大");
    await page.waitForTimeout(300);
    await drag(handle("move"), -6, 0);
    assert.ok((await saved()).at(-1).effect.region.x < resized.effect.region.x);
    results.orientation = true;
    if (touch) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForTimeout(400);
      const unchanged = await saved();
      const send = (type, ...xs) =>
        touch.send("Input.dispatchTouchEvent", {
          type,
          touchPoints: xs.map((x, i) => ({ x, y: 231, id: i + 1 })),
        });
      await send("touchStart", 150);
      await send("touchMove", 156);
      await send("touchStart", 156, 242);
      await send("touchMove", 143, 260);
      await send("touchEnd");
      await page.waitForTimeout(400);
      assert.deepEqual(await saved(), unchanged);
      await press("手のひらツール");
      await box.waitFor({ state: "detached" });
      await drag(page.locator(".workplane"), 20, 10);
      assert.deepEqual(await saved(), unchanged);
      await press("レイヤー");
      await press(fx.name + "をロック");
      await press("編集");
      const locked = await saved();
      assert.ok(locked.at(-1).locked);
      assert.equal(await button("効果全体を移動・拡縮").count(), 0);
      await drag(page.locator(".workplane"), 20, 10);
      assert.deepEqual(await saved(), locked);
      results.pinchPanLock = true;
    }
    if (engine === "chromium") {
      await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await c.setOffline(true);
      await page.reload();
      await page.waitForFunction(() =>
        [...document.fonts].some(
          (f) => f.family === "sss_PretendardJP" && f.status === "loaded",
        ),
      );
      await press("作品と保存");
      await page.getByText(/作品管理 ・ AI/).click();
      await page
        .locator(".desk nav")
        .getByText("出力", { exact: true })
        .click();
      await press("画像生成");
      await page.getByText(/処理終了 1 枚/).waitFor();
      results.offline = true;
    }
    assert.deepEqual(errors, []);
    console.log(results);
    fs.writeFileSync(dir + engine + ".json", JSON.stringify(results, null, 2));
  } catch (e) {
    console.log(
      engine,
      errors,
      requests.length,
      (await page.locator("body").innerText()).slice(-240),
    );
    await page.screenshot({ path: dir + engine + "-error.png" });
    throw e;
  } finally {
    await c.close();
    await b.close();
  }
}
