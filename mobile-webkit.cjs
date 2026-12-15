const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { webkit } = require(path.resolve("node_modules/playwright"));
const url = new URL(
  process.argv[2] || "http://127.0.0.1:4173/story-showcase-studio-staging/",
);
const dir = process.argv[3] || "evidence/extra/mobile-webkit";
fs.mkdirSync(dir, { recursive: true });
const log = { url: String(url), viewports: [], requests: [], errors: [] };
async function run() {
  const b = await webkit.launch({ executablePath: process.env.WEBKIT });
  try {
    log.version = b.version();
    const p = await b.newPage({
      viewport: { width: 390, height: 844 },
      locale: "ja-JP",
      hasTouch: true,
      isMobile: true,
      deviceScaleFactor: 3,
    });
    p.setDefaultTimeout(13000);
    p.on(
      "response",
      (res) =>
        res.url().startsWith("http") &&
        log.requests.push([res.status(), new URL(res.url()).pathname]),
    );
    p.on("pageerror", (err) => log.errors.push(err.message));
    const tap = (label) =>
      p.getByRole("button", { name: label, exact: true }).tap();
    const wait = (message) =>
      p.waitForFunction(
        (t) => document.querySelector("output")?.innerText.includes(t),
        message,
      );
    await p.addInitScript(() => {
      const open = IDBFactory.prototype.open;
      window.requestedDBs = [];
      IDBFactory.prototype.open = function (name, ...args) {
        window.requestedDBs.push(name);
        return open.call(this, name, ...args);
      };
    });
    const start = await p.goto(url.href);
    log.status = start.status();
    assert.equal(log.status, 200);
    await p.locator(".notice").waitFor();
    assert.match(
      await p.locator(".notice").innerText(),
      /Phase 0 実機検証専用/,
    );
    await p.screenshot({ path: path.join(dir, "initial.png") });
    await tap("欧文試験書体");
    await wait("読込完了");
    await p.getByText("血飛沫", { exact: true }).tap();
    await tap("再配置 #77");
    await tap("保存");
    await wait("保存完了");
    log.save = await p.locator("output").innerText();
    const before = await p.locator("canvas").evaluate((el) => el.toDataURL());
    log.writeDBs = await p.evaluate(() => window.requestedDBs);
    await p.reload();
    await tap("復元");
    await wait("読込完了");
    await p.waitForTimeout(220);
    log.readDBs = await p.evaluate(() => window.requestedDBs);
    for (const names of [log.writeDBs, log.readDBs])
      assert(
        names.length &&
          names.every((n) => n === "story-showcase-studio:spike:staging"),
      );
    log.restored =
      (await p.locator("canvas").evaluate((el) => el.toDataURL())) === before;
    assert(log.restored);
    await tap("PNG");
    await p.getByRole("button", { name: "画像保存", exact: true }).waitFor();
    const [dl] = await Promise.all([
      p.waitForEvent("download"),
      tap("画像保存"),
    ]);
    const data = fs.readFileSync(await dl.path());
    log.size = [data.readUInt32BE(16), data.readUInt32BE(20)];
    assert.deepEqual(log.size, [1080, 1920]);
    await tap("操作比較");
    for (const mode of ["Canvas 2D", "Konva"]) {
      await tap(mode);
      await p.waitForSelector('output[data-memory]:not([data-memory="0"])');
      for (const [width, height] of [
        [320, 568],
        [844, 390],
        [390, 844],
      ]) {
        await p.setViewportSize({ width, height });
        await p.evaluate(() => scrollTo(0, 0));
        await p.waitForTimeout(250);
        const old = await p.locator(".control").boundingBox();
        if (old.y < 0 || old.y + old.height > height) {
          await p
            .locator(".control")
            .evaluate((el) => el.scrollIntoView({ block: "center" }));
          await p.waitForTimeout(220);
        }
        const box = await p.locator(".control").boundingBox();
        if (width === 844)
          await p.screenshot({
            path: path.join(dir, "landscape" + mode.split(" ")[0] + ".png"),
          });
        const select = async (x, y) => {
          await p.touchscreen.tap(
            box.x + (x * box.width) / 360,
            box.y + (y * box.height) / 640,
          );
          return p.locator("[data-selected]").innerText();
        };
        const image = await select(158, 272),
          text = await select(180, 514);
        const sw = await p.evaluate(() => document.documentElement.scrollWidth);
        log.viewports.push({ mode, width, height, sw, image, text, old, box });
        assert.equal(sw, width);
      }
    }
    assert(
      log.requests.every(
        ([status, name]) => status < 400 && name.startsWith(url.pathname),
      ),
    );
    assert(
      log.viewports.every(
        (t) => t.image.includes("画像") && t.text.includes("名前"),
      ),
    );
    assert(!log.errors.length);
    log.done = true;
  } finally {
    await b.close();
  }
}
run()
  .catch((e) => {
    log.errors.push(e.message);
    process.exitCode = 1;
  })
  .finally(() => {
    fs.writeFileSync(path.join(dir, "test.json"), JSON.stringify(log, null, 2));
    console.log(JSON.stringify(log));
  });
