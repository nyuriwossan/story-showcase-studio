import * as pw from "playwright";
import fs from "node:fs";
import http from "node:http";
import assert from "node:assert/strict";
const prod = process.env.PRODUCTION === "1";
const dest = prod ? "evidence/v1.0.0/" : "evidence/final/";
fs.mkdirSync(dest, { recursive: true });
const live = prod
  ? "https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/"
  : process.env.BASE;
const release = "https://nyuriwossan.github.io/story-showcase-studio/";
const server = http.createServer((req, res) => {
  const p = new URL(req.url, "http://localhost").pathname;
  const root = p.startsWith("/phase-9/")
    ? "staging-dist"
    : p.startsWith("/studio/")
      ? "release-dist"
      : null;
  const path = p.split("/").slice(2).join("/") || "index.html";
  if (
    !root ||
    !fs.existsSync(root + "/" + path) ||
    !fs.statSync(root + "/" + path).isFile()
  ) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    "Content-Type",
    {
      js: "text/javascript",
      html: "text/html;charset=utf-8",
      png: "image/png",
      webmanifest: "application/manifest+json",
      css: "text/css",
      webp: "image/webp",
    }[path.split(".").pop()] || "application/octet-stream",
  );
  fs.createReadStream(root + "/" + path).pipe(res);
});
if (!live) await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = live || "http://127.0.0.1:" + server.address().port + "/phase-9/";
try {
  for (const engine of (process.env.ENGINE || "chromium,webkit,firefox").split(
    ",",
  )) {
    const opts = {
      executablePath: process.env[engine.toUpperCase()],
      viewport: { width: 390, height: 844 },
      locale: "ja-JP",
      acceptDownloads: true,
    };
    const profile = fs.mkdtempSync("../accept-" + engine + "-");
    if (engine === "firefox" && live && process.env.FIREFOX_CA_DB)
      fs.copyFileSync(process.env.FIREFOX_CA_DB, profile + "/cert9.db");
    const c = await pw[engine].launchPersistentContext(profile, opts);
    const page = await c.newPage(),
      errors = [];
    const prefix = dest + (live ? "live-" : "") + engine;
    if (prod)
      c.on("request", (r) => {
        if (
          /^https?:/.test(r.url()) &&
          (r.method() !== "GET" ||
            !(r.url().startsWith(live) || r.url().startsWith(release)))
        )
          errors.push(r.method() + " " + r.url());
      });
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("dialog", (d) => d.accept());
    page.setDefaultTimeout(35000);
    const log = { engine, version: c.browser().version(), live: !!live };
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    const image = (key) =>
      page.screenshot({ path: prefix + "-" + key + ".png", fullPage: true });
    const download = async (act) => {
      const [d] = await Promise.all([page.waitForEvent("download"), act()]);
      return {
        buffer: fs.readFileSync(await d.path()),
        name: d.suggestedFilename(),
        mimeType: d.suggestedFilename().endsWith(".png")
          ? "image/png"
          : "application/zip",
      };
    };
    try {
      await page.goto(base + "quality/final.html");
      await page.waitForFunction(
        () => !document.querySelector("#files").disabled,
      );
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
      );
      const files = [];
      for (const n of [150, 200])
        files.push(await download(() => page.locator("#d" + n).click()));
      const pick = (f) => page.locator("#files").setInputFiles(f);
      await pick([files[1], files[0]]);
      await page.waitForFunction(
        () => document.querySelector("#notice").innerText === "照合しました。",
      );
      log.pixels = await page.locator("#stats").innerText();
      assert.ok(
        log.pixels.includes("2件とも基準内") &&
          (log.pixels.match(/SHA-256 一致/g) || []).length === 2,
        log.pixels,
      );
      await image("auto");
      await click("結果をコピー");
      await page.waitForFunction(
        () => document.querySelector("#message").textContent.length,
      );
      if (await page.locator("#plain").isVisible())
        assert.equal(await page.locator("#plain").inputValue(), log.pixels);
      await pick([files[0], files[0]]);
      await page.getByText(/同じ倍率/).waitFor();
      assert.ok(await page.locator("#copy").isDisabled());
      await pick("tests/media/alpha.png");
      await page.getByText(/寸法が異なります/).waitFor();
      const changed = await page.evaluate(() => {
        const c = document.createElement("canvas");
        c.width = c.height = 768;
        c.getContext("2d").fillRect(0, 0, 768, 768);
        return c.toDataURL().split(",")[1];
      });
      await pick({ ...files[0], buffer: Buffer.from(changed, "base64") });
      await page.waitForFunction(() =>
        document.querySelector("#stats").innerText.includes("基準超過"),
      );
      await pick(files[0]);
      await page.waitForFunction(() =>
        document.querySelector("#stats").innerText.includes("SHA-256 一致"),
      );
      await pick(files[1]);
      await page.waitForFunction(() =>
        document.querySelector("#stats").innerText.includes("2件とも基準内"),
      );
      log.invalidAndRetry = true;
      console.log(engine, "quality OK");
      await page.goto(base);
      await page.locator(".welcomeMenu").waitFor();
      await page.locator(".welcomeLogo img").evaluate((i) => i.decode());
      await image("start");
      await click("保存した作品を開く");
      await click("操作見本を開く");
      const field = () => page.getByLabel("文字内容", { exact: true }).first();
      async function selectTitle() {
        await page.locator(".app").waitFor();
        if (await field().isVisible()) return;
        await click("レイヤー");
        await page
          .locator('.layerRow button[title="タイトル"]:visible')
          .first()
          .click();
        if (!(await field().isVisible())) await click("編集");
      }
      const saved = async () => {
        await page.waitForTimeout(1600);
        await page.waitForFunction(() =>
          document
            .querySelector(".saveState")
            ?.textContent.includes("保存済み"),
        );
      };
      await field().fill("移行前の作品");
      await field().blur();
      await saved();
      await click("作品と保存");
      const zip = await download(() => click("作品ファイルを出力"));
      log.zip = zip.buffer.length;
      if (!live || prod) {
        const open = await page.goto(
          prod ? release : new URL("../studio/", base).href,
        );
        assert.equal(open.status(), 200);
        await page.locator(".welcomeLogo img").evaluate((i) => i.decode());
        if (prod) await image("production");
        await page.locator(".welcomeMenu").waitFor();
        await click("保存した作品を開く");
        assert.equal(await page.getByText("操作見本を開く").count(), 0);
        await page.locator("input[type=file]").first().setInputFiles(zip);
        await selectTitle();
        assert.equal(await field().inputValue(), "移行前の作品");
        await click("作品と保存");
        assert.doesNotMatch(
          await page.locator("body").innerText(),
          /Phase|検証版|試験|画質比較/i,
        );
        await click("閉じる");
        log.releaseImport = true;
      }
      if (prod) {
        log.url = page.url();
        assert.equal(log.url, release);
        await field().fill("本番の保存確認");
        await field().blur();
        await saved();
        await page.reload();
        await selectTitle();
        assert.equal(await field().inputValue(), "本番の保存確認");
        log.restore = true;
        await click("作品と保存");
        await page.getByText(/作品管理 ・ AI/).click();
        await page
          .locator(".desk nav")
          .getByText("出力", { exact: true })
          .click();
        await click("画像生成");
        await page.getByText(/処理終了 1 枚/).waitFor();
        const png = await download(() =>
          page
            .locator(".desk button")
            .filter({ hasText: /\.png .*↓/i })
            .first()
            .click(),
        );
        assert.equal(
          png.buffer.subarray(0, 8).toString("hex"),
          "89504e470d0a1a0a",
        );
        log.png = {
          bytes: png.buffer.length,
          width: png.buffer.readUInt32BE(16),
          height: png.buffer.readUInt32BE(20),
        };
        assert.ok(log.png.width > 0 && log.png.height > 0);
        const decoded = await page.evaluate(async (b64) => {
          const i = new Image();
          i.src = "data:image/png;base64," + b64;
          await i.decode();
          return [i.naturalWidth, i.naturalHeight];
        }, png.buffer.toString("base64"));
        assert.deepEqual(decoded, [log.png.width, log.png.height]);
        console.log(engine, "production PNG", log.png);
        await page.reload();
        await selectTitle();
      }
      if (engine === "chromium") {
        log.scope = await page.evaluate(
          async () => (await navigator.serviceWorker.ready).scope,
        );
        assert.equal(
          log.scope,
          prod ? release : live ? base : new URL("../studio/", base).href,
        );
        await c.setOffline(true);
        await page.reload();
        await selectTitle();
        await field().fill("機内モードの試験");
        await field().blur();
        await saved();
        await page.reload();
        await selectTitle();
        assert.equal(await field().inputValue(), "機内モードの試験");
        await click("作品と保存");
        await page.getByText(/作品管理 ・ AI/).click();
        await page
          .locator(".desk nav")
          .getByText("出力", { exact: true })
          .click();
        await click("画像生成");
        await page.getByText(/処理終了 1 枚/).waitFor();
        log.offline = true;
        log.caches = await page.evaluate(() => caches.keys());
        log.db = await page.evaluate(async () =>
          (await indexedDB.databases()).map((x) => x.name),
        );
        if (!live || prod) {
          assert.ok(log.db.includes("story-showcase-studio:editor:release:v9"));
          assert.ok(log.db.includes("story-showcase-studio:editor:staging:v9"));
          assert.ok(
            log.caches.some((k) => k.startsWith("studio-release-v9:")) &&
              log.caches.some((k) => k.startsWith("studio-v9:")),
          );
          await c.setOffline(false);
          await page.goto(base);
          await selectTitle();
          assert.equal(await field().inputValue(), "移行前の作品");
          log.isolation = true;
        }
      }
      assert.deepEqual(errors, []);
      fs.writeFileSync(prefix + ".json", JSON.stringify(log, null, 2) + "\n");
      console.log(engine, log);
    } catch (e) {
      console.log(
        engine,
        errors,
        (await page.locator("body").innerText()).slice(-470),
      );
      await image("fail");
      throw e;
    } finally {
      await c.close();
    }
  }
} finally {
  server.close();
}
