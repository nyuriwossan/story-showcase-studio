import { webkit, chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { createHash } from "node:crypto";
const base = process.env.BASE || "http://127.0.0.1:4354/phase-2/",
  local = base.includes("127.0.0.1");
const dir = (process.env.EVIDENCE ?? "evidence/review/") + (local ? "ui" : "pages") + "/";
await fs.mkdir(dir, { recursive: true });
const sha = (b) => createHash("sha256").update(b).digest("hex");
for (const [name, browser] of Object.entries(
  process.env.ENGINE === "webkit" ? { webkit } : { webkit, chromium },
)) {
  const b = await browser.launch({
    executablePath: process.env[name.toUpperCase()],
  });
  const log = { base, sizes: [], errors: [] };
  try {
    const p = await b.newPage({
      locale: "ja-JP",
      hasTouch: true,
      viewport: { width: 1290, height: 870 },
    });
    p.setDefaultTimeout(20000);
    p.on("pageerror", (e) => log.errors.push(e.message));
    p.on("request", (r) => {
      if (
        r.method() !== "GET" ||
        (r.url().startsWith("http") &&
          !r.url().startsWith(base) &&
          !r.url().startsWith("http://127.0.0.1:4354/old/"))
      )
        log.errors.push("request");
    });
    const btn = (n) => p.getByRole("button", { name: n, exact: true }).first();
    const click = (n) => btn(n).click(),
      field = (n) => p.getByLabel(n, { exact: true });
    const input = async (n, v) => {
      await field(n).fill(String(v));
      await field(n).blur();
    };
    const save = async () => {
      await p.waitForTimeout(830);
      await p.waitForFunction(() =>
        document.querySelector(".saveState")?.textContent.includes("保存済み"),
      );
    };
    const fixture = "tests/media/detail.png";
    const hash = async () =>
      p
        .locator(".sheetPaper canvas")
        .evaluate((c) => c.toDataURL())
        .then(sha);
    const fileInput = async () => {
      await click("作品と保存");
      await field("新規作品の元画像").setInputFiles(fixture);
      await p.locator("dialog").waitFor({ state: "hidden" });
      await save();
    };
    const grab = async (f) => {
      const ev = p.waitForEvent("download");
      await f();
      return fs.readFile(await (await ev).path());
    };
    if (local && !process.env.ISOLATED) {
      await p.goto(new URL("../old/", base).href);
      await save();
      await field("画像ファイル").setInputFiles(fixture);
      await click("色調");
      await input("明るさ", 13);
      await click("マスク");
      await field("マスク形状").selectOption("星");
      await save();
    }
    await p.goto(base);
    await save();
    if (local && !process.env.ISOLATED) {
      await click("色調");
      assert.equal(await field("明るさ").inputValue(), "13");
      await click("マスク");
      assert.equal(await field("マスク形状").inputValue(), "星");
      log.restore = true;
    }
    await click("作品と保存");
    await field("新規作品のサイズ").selectOption("1080×1920");
    await click("作品を新規作成");
    await p.locator(".pagePart summary").click();
    assert.equal(await field("ページ幅").inputValue(), "1080");
    await field("画像ファイル").setInputFiles(fixture);
    await click("ページに収める");
    assert.equal(await field("幅").inputValue(), "1080");
    assert.equal(await field("高さ").inputValue(), "810");
    await click("原寸で配置");
    assert.equal(await field("幅").inputValue(), "1440");
    await click("元に戻す");
    assert.equal(await field("幅").inputValue(), "1080");
    await fileInput();
    assert.equal(await field("幅").inputValue(), "1440");
    assert.equal(await field("X").inputValue(), "720");
    log.placement = true;
    const hashes = [];
    for (const mode of ["自動", "軽量", "高精細"]) {
      await field("プレビュー画質").selectOption(mode);
      await click("書き出し");
      await click("3倍");
      assert.equal(await field("出力幅").inputValue(), "4320");
      await click("2倍");
      assert.equal(await field("出力高").inputValue(), "2160");
      await click("1倍");
      await click("PNGを生成");
      hashes.push(sha(await grab(() => click("ダウンロード"))));
      await click("編集画面に戻る");
    }
    assert.equal(new Set(hashes).size, 1);
    log.outputs = hashes;
    await field("プレビュー画質").selectOption("自動");
    await click("内部");
    await p.getByText("詳細設定 ・ 縮小時の補間").click();
    await field("細線の縞を抑える（Lanczos3）").check();
    await click("色調");
    await input("明るさ", 9);
    await save();
    const original = await hash();
    for (const ext of ["JSON", "作品ZIP"]) {
      await click("作品と保存");
      const bytes = await grab(() => click(ext + "出力"));
      await field("作品を読み込む").setInputFiles({
        name: "test." + (ext === "JSON" ? "json" : "zip"),
        mimeType: "application/octet-stream",
        buffer: bytes,
      });
      await p.locator("dialog").waitFor({ state: "hidden" });
      await save();
      assert.equal(await hash(), original);
      await p.locator(".layerRow .name").first().click();
      await click("内部");
      await p.getByText("詳細設定 ・ 縮小時の補間").click();
      assert.ok(await field("細線の縞を抑える（Lanczos3）").isChecked());
      log[ext] = bytes.length;
    }
    await click("色調");
    await p
      .locator(".photoFields details")
      .evaluateAll((nodes) => nodes.forEach((n) => (n.open = true)));
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [430, 932],
      [568, 320],
      [844, 390],
      [932, 430],
    ]) {
      await p.setViewportSize({ width, height });
      await p.waitForTimeout(430);
      await field("明るさ スライダー").scrollIntoViewIfNeeded();
      const result = await p.evaluate(() => {
        const nodes = Array.from(
          document.querySelectorAll(
            ".app :is(input:not([type=hidden]),button,select,summary)",
          ),
        ).filter(
          (n) =>
            n.getBoundingClientRect().width &&
            (!n.closest("details:not([open])") || n.tagName === "SUMMARY"),
        );
        const problem = [],
          overlap = [];
        for (const [i, n] of nodes.entries()) {
          const r = n.getBoundingClientRect(),
            label = n.getAttribute("aria-label") || n.textContent.slice(0, 15);
          if (r.width < 43.9 || r.height < 43.9)
            problem.push([label, r.width, r.height]);
          for (const m of nodes.slice(i + 1)) {
            const a = m.getBoundingClientRect();
            if (n.closest(".panels") !== m.closest(".panels")) continue;
            if (
              Math.min(r.right, a.right) - Math.max(r.left, a.left) > 1 &&
              Math.min(r.bottom, a.bottom) - Math.max(r.top, a.top) > 1
            )
              overlap.push([
                label,
                m.getAttribute("aria-label") || m.innerText,
              ]);
          }
        }
        return {
          targets: nodes.length,
          problem,
          overlap,
          overflow: [".top", ".viewbar", ".tabbar", ".panels"].map((s) => {
            let n = document.querySelector(s);
            return n.scrollWidth - n.clientWidth;
          }),
          canvas: document.querySelector(".workplane").clientHeight,
        };
      });
      console.log(name, width, JSON.stringify(result));
      log.sizes.push({ width, height, ...result });
      await p.screenshot({ path: dir + name + width + ".png" });
    }
    await p.setViewportSize({ width: 390, height: 844 });
    await field("明るさ").focus();
    await p.evaluate(() => {
      document.documentElement.style.setProperty("--visible", "485px");
      document
        .querySelector('[aria-label="明るさ"]')
        .scrollIntoView({ block: "center" });
    });
    await p.waitForTimeout(300);
    log.keyboard = await p.evaluate(() => [
      document.querySelector(".workplane").clientHeight,
      document.querySelector(".panels").clientHeight,
      document.querySelector('[aria-label="明るさ"]').getBoundingClientRect()
        .bottom,
    ]);
    await p.screenshot({ path: dir + name + "-keys.png" });
    await p.addInitScript(() => {
      Object.defineProperty(navigator, "canShare", {
        value: () => true,
        configurable: true,
      });
      Object.defineProperty(navigator, "share", {
        value: async ({ files }) => {
          window.file = files[0];
        },
        configurable: true,
      });
    });
    await p.goto(base + "quality/");
    await p.locator("#source").setInputFiles(fixture);
    const done = () =>
      p.waitForFunction(
        () =>
          document.querySelector("#status")?.textContent.includes("できました"),
        undefined,
        { timeout: 90000 },
      );
    await done();
    assert.match(await p.locator("#original").innerText(), /全画素一致/);
    const bytes = await grab(() => p.locator("#download").click());
    await click("共有");
    log.lab = await p.evaluate(async () => {
      const h = async (blob) =>
        Array.from(
          new Uint8Array(
            await crypto.subtle.digest("SHA-256", await blob.arrayBuffer()),
          ),
        )
          .map((x) => x.toString(16).padStart(2, "0"))
          .join("");
      return [
        await h(window.file),
        await h(
          await (await fetch(document.querySelector("#output").src)).blob(),
        ),
      ];
    });
    assert.deepEqual(log.lab, [sha(bytes), sha(bytes)]);
    await p
      .locator("#saved")
      .setInputFiles({
        name: "test.png",
        mimeType: "image/png",
        buffer: bytes,
      });
    await p.waitForFunction(() =>
      document.querySelector("#results").textContent.includes("全画素一致"),
    );
    await click("結果をコピー");
    await p.waitForSelector("#notice:not(:empty)");
    for (const scale of ["縮小 42.5%", "高解像度 2倍"]) {
      await click(scale);
      await done();
      for (const z of ["200%", "400%", "100%"]) await click(z);
      await p.waitForTimeout(900);
      log[scale] = await p
        .locator("#output")
        .evaluate((im) => [im.naturalWidth, im.naturalHeight]);
      if (scale.startsWith("縮小"))
        await p.screenshot({ path: dir + name + "-lab.png" });
    }
    assert.deepEqual(log["高解像度 2倍"], [2880, 2160]);
    assert.deepEqual(log["縮小 42.5%"], [612, 459]);
    assert.deepEqual(log.errors, []);
    assert(
      log.sizes.every(
        (v) =>
          !v.overlap.length &&
          !v.problem.length &&
          Math.max(...v.overflow) <= 1 &&
          v.canvas > 0,
      ),
    );
  } finally {
    await fs.writeFile(dir + name + ".json", JSON.stringify(log, null, 2));
    await b.close();
  }
}
