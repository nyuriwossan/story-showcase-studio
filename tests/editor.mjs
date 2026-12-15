import * as engines from "playwright";
import fs from "node:fs/promises";
import assert from "node:assert/strict";
const base = process.env.BASE || "http://127.0.0.1:4351/";
const out = process.env.EVIDENCE || "evidence/phase2/regression";
await fs.mkdir(out, { recursive: true });
const idb = "story-showcase-studio:editor:staging:v2";
async function read(page) {
  return page.evaluate(
    (name) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open(name);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const db = req.result,
            tx = db.transaction(["works", "images", "meta", "manual"]);
          const get = (key) => tx.objectStore(key).getAll(),
            works = get("works"),
            last = tx.objectStore("meta").get("last"),
            manual = get("manual"),
            images = get("images");
          tx.oncomplete = () => {
            db.close();
            resolve({
              works: works.result.length,
              work: works.result.find((x) => x.projectId === last.result),
              manual: manual.result.length,
              images: images.result.map((x) =>
                x instanceof Blob ? "Blob" : "ArrayBuffer",
              ),
            });
          };
        };
      }),
    idb,
  );
}
function actions(p) {
  const btn = (name) => p.getByRole("button", { name, exact: true }),
    input = (name) => p.getByLabel(name, { exact: true }),
    click = (name) => btn(name).first().click();
  const value = (name) => input(name).inputValue(),
    change = async (name, v) => {
      await input(name).fill(String(v));
      await input(name).blur();
    };
  const save = () =>
    p.waitForFunction(() =>
      document.querySelector(".saveState")?.textContent.includes("保存済み"),
    );
  const drag = async (x, y, dx, dy) => {
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + dx, y + dy, { steps: 7 });
    await p.mouse.up();
    await p.waitForTimeout(100);
  };
  const row = (name) =>
    p.locator(".stack").getByRole("button", { name, exact: true }).click();
  const download = async (name) => {
    const ready = p.waitForEvent("download");
    await click(name);
    const d = await ready;
    return fs.readFile(await d.path());
  };
  const load = async (buffer, ext = "json") =>
    input("作品を読み込む").setInputFiles({
      name: "example." + ext,
      mimeType: "application/" + ext,
      buffer,
    });
  return { btn, input, click, value, change, save, drag, row, download, load };
}
const hash = async (target) =>
  target.evaluate(async (el) => {
    let c = el;
    if (el.tagName === "IMG") {
      await el.decode();
      c = document.createElement("canvas");
      c.width = el.naturalWidth;
      c.height = el.naturalHeight;
      c.getContext("2d").drawImage(el, 0, 0);
    }
    const bytes = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
    return Array.from(
      new Uint8Array(await crypto.subtle.digest("SHA-256", bytes)),
    )
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("");
  });

async function test(name) {
  const b = await engines[name].launch({
    executablePath: process.env[name.toUpperCase()],
  });
  const report = {
    base,
    engine: name,
    version: b.version(),
    time: new Date().toISOString(),
    passed: [],
    errors: [],
  };
  const log = (id, details = true) => {
    report.passed.push({ id, details });
    console.log(name, id, details);
  };
  const open = async (
    viewport = { width: 1440, height: 960 },
    mobile = false,
  ) => {
    const ctx = await b.newContext({
      viewport,
      hasTouch: mobile,
      isMobile: mobile && name !== "firefox",
      locale: "ja-JP",
      acceptDownloads: true,
    });
    const p = await ctx.newPage();
    p.setDefaultTimeout(20000);
    p.on("pageerror", (e) => {
      console.error(name, e);
      report.errors.push(e.message);
    });
    p.on("request", (r) => {
      if (
        r.method() !== "GET" ||
        (r.url().startsWith("http") && !r.url().startsWith(base))
      )
        report.errors.push("unexpected request " + r.url());
    });
    return p;
  };
  let p = await open();
  try {
    if (!process.env.MOBILE_ONLY) {
      const {
        btn,
        input,
        click,
        value,
        change,
        save,
        drag,
        row,
        download,
        load,
      } = actions(p);
      await p.goto(base, { timeout: 40000 });
      await save();
      const first = await read(p);
      assert.equal(first.images.length, 1);
      assert.equal(await value("文字内容"), "星降る湖の夜");
      await p.screenshot({ path: out + "/" + name + "-desktop.png" });
      log("E01", first.images);
      const box = await p.locator(".sheetPaper").boundingBox(),
        k = box.width / 800,
        x = box.x + box.width / 2,
        y = box.y + 241 * k;
      await drag(x, y, 44, 48);
      assert.ok(+(await value("X")) > 440);
      assert.ok(+(await value("Y")) > 280);
      await click("元に戻す");
      assert.equal(+(await value("X")), 400);
      await drag(x + 315 * k, y + 56 * k, 42, 8);
      assert.ok(+(await value("幅")) > 670);
      await click("元に戻す");
      await drag(x, y - 56 * k - 29, 55, 22);
      assert.ok(Math.abs(+(await value("回転"))) > 10);
      await click("元に戻す");
      await click("拡大");
      await click("手のひらツール");
      const before = await p.locator(".sheetPaper").boundingBox();
      await drag(x, y, 40, 18);
      assert.ok(
        (await p.locator(".sheetPaper").boundingBox()).x > before.x + 30,
      );
      await click("選択ツール");
      await click("全体を表示");
      log("E02");
      await change("回転", 24);
      await click("回転をリセット");
      assert.equal(await value("回転"), "0");
      await click("元に戻す");
      assert.equal(await value("回転"), "24");
      await click("やり直す");
      await change("X", 321);
      await change("幅", 440);
      await click("一括リセット");
      assert.equal(await value("X"), "400");
      assert.equal(await value("幅"), "631");
      await change("不透明度", 67);
      await click("選択レイヤーをリセット");
      assert.equal(await value("不透明度"), "100");
      await click("元に戻す");
      assert.equal(await value("不透明度"), "67");
      await click("やり直す");
      await click("タイトルをロック");
      assert.ok(await btn("削除").isDisabled());
      await p.keyboard.press("Delete");
      assert.equal(await p.locator(".layerRow").count(), 5);
      await click("タイトルのロック解除");
      await click("タイトルを非表示");
      await click("タイトルを表示");
      await click("前面へ");
      assert.equal(await p.locator(".name").nth(1).innerText(), "タイトル");
      await click("背面へ");
      log("E03");
      await click("複数選択");
      await row("サブタイトル");
      await click("複数選択");
      assert.equal(await p.locator(".layerRow[data-active=true]").count(), 2);
      await drag(x, y, 35, 21);
      await save();
      const moved = (await read(p)).work.snapshot.pages[0].layers.filter((l) =>
        ["タイトル", "サブタイトル"].includes(l.name),
      );
      assert.ok(moved.every((l) => l.x > 420));
      await click("元に戻す");
      await click("グループ化");
      assert.equal(await p.locator(".layerRow").count(), 4);
      await change("回転", 30);
      await change("幅", 530);
      await click("グループ解除");
      await row("タイトル");
      assert.equal(await value("回転"), "30");
      assert.ok(+(await value("幅")) < 631);
      await click("複製");
      await change("文字内容", "新しい題名");
      await row("タイトル");
      assert.equal(await value("文字内容"), "星降る湖の夜");
      await row("タイトル コピー");
      await p.keyboard.press("Delete");
      await p.keyboard.press("Control+z");
      assert.equal(await value("文字内容"), "新しい題名");
      await click("削除");
      await row("タイトル");
      await click("選択レイヤーをリセット");
      log("E04");
      await click("完成プレビュー");
      assert.equal(await p.locator(".previewBox canvas").count(), 1);
      const h = await hash(p.locator(".previewBox canvas"));
      await click("編集画面に戻る");
      assert.equal(await hash(p.locator(".sheetPaper canvas")), h);
      await click("書き出し");
      await click("PNGを生成");
      await click("完成画像を表示");
      const img = p.locator(".finished img");
      assert.equal(await hash(img), h);
      await click("‹ 出力に戻る");
      await input("出力サイズ").selectOption("2160×3840");
      await input("縦横比").selectOption("余白を追加");
      await click("PNGを生成");
      await click("完成画像を表示");
      const dimensions = await img.evaluate(async (el) => {
        await el.decode();
        return [el.naturalWidth, el.naturalHeight];
      });
      assert.deepEqual(dimensions, [2160, 3840]);
      await click("‹ 出力に戻る");
      await click("編集画面に戻る");
      log("E05", { rgbaSHA256: h, dimensions });
      await click("ページを追加");
      await p.locator(".pagePart summary").click();
      await change("ページ幅", 640);
      await change("ページ高", 880);
      await click("ブロックを追加");
      await change("ブロック高", 500);
      await click("楕円");
      await click("左揃え");
      assert.equal(+(await value("X")), +(await value("幅")) / 2);
      await click("ブロックを複製");
      assert.match(await p.locator(".pageInfo").innerText(), /640 × 1000/);
      await click("ページを複製");
      await click("前のページへ移動");
      await change("ページ名", "試験");
      await p.locator(".name").first().click();
      await change("X", 303);
      await save();
      const data = (await read(p)).work.snapshot;
      const [original, copy, second] = data.pages;
      assert.ok(Math.abs(second.blocks[1].layers[0].x - 121.6) < 1e-8);
      assert.equal(copy.blocks[1].layers[0].x, 303);
      assert.notEqual(
        copy.blocks[1].layers[0].id,
        second.blocks[1].layers[0].id,
      );
      assert.deepEqual(
        data.publication.pages,
        data.pages.map((p) => p.id),
      );
      p.once("dialog", (d) => d.dismiss());
      await click("全体リセット");
      assert.equal(await p.locator(".layerRow").count(), 2);
      p.once("dialog", (d) => d.accept());
      await click("全体リセット");
      assert.equal(await p.locator(".layerRow").count(), 0);
      await click("元に戻す");
      assert.equal(await value("X"), "303");
      await click("書き出し");
      await input("背景を透過する").check();
      await click("透過PNGを生成");
      await click("完成画像を表示");
      const alpha = await img.evaluate(async (el) => {
        await el.decode();
        const c = document.createElement("canvas");
        c.width = 640;
        c.height = 1000;
        const g = c.getContext("2d");
        g.drawImage(el, 0, 0);
        return [
          g.getImageData(0, 0, 1, 1).data[3],
          g.getImageData(303, 750, 1, 1).data[3],
        ];
      });
      assert.deepEqual(alpha, [0, 255]);
      await click("‹ 出力に戻る");
      await click("編集画面に戻る");
      log("E06", alpha);
      await click("文字を追加");
      await change("文字内容", "文章\n日本語");
      for (const count of [4, 5]) {
        await input("画像ファイル").setInputFiles("public/dusk.png");
        await p.waitForFunction(
          (n) => document.querySelectorAll(".layerRow").length === n,
          count,
        );
      }
      await change("回転", 37);
      await click("拡大");
      await save();
      const state = await read(p);
      assert.equal(state.images.length, 2);
      await p.reload();
      await save();
      assert.equal(await value("回転"), "37");
      assert.equal(await p.locator(".zoomText").innerText(), "125%");
      assert.deepEqual((await read(p)).work, state.work);
      await click("手動保存");
      await p.waitForFunction(() =>
        document
          .querySelector(".saveState")
          .textContent.includes("手動保存済み"),
      );
      await change("回転", 59);
      await click("作品と保存");
      p.once("dialog", (d) => d.accept());
      await click("手動版に戻す");
      await p.locator("dialog").waitFor({ state: "hidden" });
      await save();
      assert.equal(await value("回転"), "37");
      assert.equal(await p.locator(".zoomText").innerText(), "125%");
      log("E07");
      await click("作品と保存");
      const json = await download("JSON出力"),
        zip = await download("作品ZIP出力");
      const content = JSON.parse(json);
      assert.deepEqual(content, state.work.snapshot);
      for (const [patch, message] of [
        [(v) => v.schemaVersion++, "データ版"],
        [(v) => v.pages[0].order.pop(), "重ね順"],
        [(v) => (v.assets = []), "画像参照"],
        [(v) => (v.pages[1].id = v.pages[0].id), "掲載ページ"],
        [(v) => (v.pages[0].layers[0].id = v.pages[0].id), "重ね順"],
      ]) {
        const v = JSON.parse(json);
        patch(v);
        await load(Buffer.from(JSON.stringify(v)));
        await p
          .locator(".modal [role=status]")
          .filter({ hasText: message })
          .waitFor();
        assert.equal((await read(p)).works, 1);
      }
      await load(json);
      await p.locator("dialog").waitFor({ state: "hidden" });
      await save();
      const imported = await read(p);
      assert.deepEqual(imported.work.snapshot.pages, content.pages);
      assert.equal(imported.works, 2);
      await click("作品と保存");
      await click("作品を新規作成");
      await p.locator("dialog").waitFor({ state: "hidden" });
      await save();
      assert.equal(await value("作品名"), "無題の作品");
      await click("作品と保存");
      await p
        .locator(".workItem")
        .filter({ hasText: "星降る湖の夜" })
        .last()
        .click();
      await p.locator("dialog").waitFor({ state: "hidden" });
      await save();
      assert.equal(await value("作品名"), "星降る湖の夜");
      log("E08", { json: json.length, zip: zip.length });
      await p.context().close();
      p = await open();
      const q = actions(p);
      await p.goto(base);
      await q.save();
      await q.click("作品と保存");
      await q.load(json);
      await p.getByRole("status").filter({ hasText: "元画像" }).waitFor();
      const broken = Buffer.from(zip);
      const at = broken.indexOf(await fs.readFile("public/dusk.png"));
      assert.ok(at > 0);
      broken[at] = 0;
      await q.load(broken, "zip");
      await p
        .locator(".modal [role=status]")
        .filter({ hasText: "画像を選んで" })
        .waitFor();
      assert.equal((await read(p)).works, 1);
      await q.load(zip, "zip");
      await p.locator("dialog").waitFor({ state: "hidden" });
      await q.save();
      const restored = await read(p);
      assert.equal(restored.images.length, 2);
      assert.deepEqual(restored.work.snapshot.pages, content.pages);
      log("E09");
      const other = await p.context().newPage();
      await other.goto(base);
      const t = actions(other);
      await t.save();
      await q.change("作品名", "先行保存");
      await q.save();
      await t.change("作品名", "競合");
      await other.getByRole("alert").filter({ hasText: "別のタブ" }).waitFor();
      assert.equal((await read(other)).work.snapshot.name, "先行保存");
      await other.close();
      log("E12");
      await q.click("ページを追加");
      await q.click("長方形");
      const color = async () => {
        await p.evaluate(
          () =>
            new Promise((ok) =>
              requestAnimationFrame(() => requestAnimationFrame(() => ok())),
            ),
        );
        return p
          .locator(".sheetPaper canvas")
          .evaluate((c) =>
            Array.from(
              c.getContext("2d").getImageData(c.width / 2, c.height / 2, 1, 1)
                .data,
            ),
          );
      };
      assert.deepEqual(await color(), [237, 185, 113, 255]);
      await q.input("共通色に連動").check();
      assert.deepEqual(await color(), [22, 57, 76, 255]);
      await q.input("共通色に連動").uncheck();
      await p.locator(".pagePart summary").click();
      await q.input("共通の文字・図形色").evaluate((el) => {
        Object.getOwnPropertyDescriptor(
          HTMLInputElement.prototype,
          "value",
        ).set.call(el, "#ff0022");
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
      assert.deepEqual(await color(), [22, 57, 76, 255]);
      await q.input("共通色に連動").check();
      assert.deepEqual(await color(), [255, 0, 34, 255]);
      const bounds = await p.locator(".sheetPaper").boundingBox();
      await q.drag(
        bounds.x + bounds.width / 2,
        bounds.y + bounds.height / 2,
        4,
        36,
      );
      assert.equal(await q.value("X"), "400");
      assert.ok(+(await q.value("Y")) > 570);
      log("E13");
    }
    await p.context().close();
    p = await open({ width: 390, height: 844 }, true);
    await p.addInitScript(() => {
      const add = IDBObjectStore.prototype.add;
      IDBObjectStore.prototype.add = function (obj, ...args) {
        if (this.name === "images" && obj instanceof Blob)
          throw new DOMException("Blob unsupported", "DataCloneError");
        return add.call(this, obj, ...args);
      };
    });
    const m = actions(p);
    await p.goto(base);
    await m.save();
    const old = await read(p);
    assert.deepEqual(old.images, ["ArrayBuffer"]);
    await p.evaluate(() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function (...args) {
        if (this.name === "meta")
          throw new DOMException("test quota", "QuotaExceededError");
        return put.apply(this, args);
      };
      window.revert = () => {
        IDBObjectStore.prototype.put = put;
      };
    });
    await m.change("回転", 27);
    await p.getByRole("alert").filter({ hasText: "保存失敗" }).waitFor();
    assert.deepEqual((await read(p)).work, old.work);
    await p.evaluate(() => window.revert());
    await m.click("再試行");
    await m.save();
    await p.reload();
    await m.save();
    assert.equal(await m.value("回転"), "27");
    log("E10");
    await m.click("回転をリセット");
    await m.btn("編集").tap();
    await p.waitForTimeout(200);
    await p.screenshot({ path: out + "/" + name + "-phone.png" });
    const paper = p.locator(".sheetPaper"),
      panels = p.locator(".panels");
    const fixed = await paper.boundingBox();
    assert.ok(
      await panels.evaluate((el) => {
        el.scrollTop = el.scrollHeight;
        return el.scrollTop > 5 && window.scrollY === 0;
      }),
    );
    const control = m.input("不透明度 スライダー");
    await control.scrollIntoViewIfNeeded();
    const range = await control.boundingBox(),
      beforeSlider = await hash(p.locator(".sheetPaper canvas"));
    await m.drag(
      range.x + range.width * 0.9,
      range.y + range.height / 2,
      -range.width * 0.6,
      0,
    );
    assert.ok(+(await m.value("不透明度")) < 50);
    assert.notEqual(await hash(p.locator(".sheetPaper canvas")), beforeSlider);
    assert.deepEqual(await paper.boundingBox(), fixed);
    await m.btn("元に戻す").tap();
    assert.equal(await m.value("不透明度"), "100");
    await m.btn("パネル最小").tap();
    await p.waitForTimeout(150);
    assert.ok((await paper.boundingBox()).height > fixed.height);
    await m.btn("パネル展開").tap();
    await p.waitForTimeout(150);
    assert.ok((await paper.boundingBox()).height < fixed.height);
    await m.btn("パネル標準").tap();
    await m.btn("追加").tap();
    await m.btn("三角形").tap();
    assert.equal(await m.value("レイヤー名"), "三角形");
    await m.btn("完成プレビュー").tap();
    await m.btn("編集画面に戻る").tap();
    assert.equal(await m.value("レイヤー名"), "三角形");
    const f = await paper.boundingBox();
    await p.touchscreen.tap(f.x + f.width / 2, f.y + (f.height * 241) / 1120);
    assert.equal(await m.value("レイヤー名"), "タイトル");
    if (name === "chromium") {
      const cdp = await p.context().newCDPSession(p);
      const touches = (type, touchPoints) =>
        cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
      const pt = (d) =>
        [1, -1].map((j, i) => ({ x: 195 + j * d, y: 295, id: i }));
      await touches("touchStart", pt(34));
      await touches("touchMove", pt(62));
      await touches("touchEnd", []);
      await p.waitForFunction(
        () => parseInt(document.querySelector(".zoomText").innerText) > 150,
      );
      await m.btn("全体を表示").tap();
      await p.waitForTimeout(120);
      const touch = (offset) => [
        {
          x: Math.round(f.x + f.width / 2 + offset),
          y: Math.round(f.y + (f.height * 241) / 1120),
          id: 1,
        },
      ];
      await touches("touchStart", touch(0));
      for (let i = 8; i <= 40; i += 8) await touches("touchMove", touch(i));
      await touches("touchEnd", []);
      await p.waitForFunction(
        () => +document.querySelector("input[aria-label=X]")?.value > 450,
      );
    }
    await p.setViewportSize({ width: 844, height: 390 });
    await p.waitForTimeout(200);
    const side = await paper.boundingBox();
    assert.ok(
      side.width > 100 && side.x + side.width < (await panels.boundingBox()).x,
    );
    log("E11", {
      width: 390,
      height: 844,
      pinchAndTouchDrag: name === "chromium" ? "tested" : "not tested",
    });
    assert.deepEqual(report.errors, []);
    if (!process.env.MOBILE_ONLY)
      await fs.writeFile(
        out + "/" + name + ".json",
        JSON.stringify(report, null, 2) + "\n",
      );
  } catch (e) {
    console.error(
      name,
      e,
      (
        await p
          .locator("body")
          .innerText()
          .catch(() => "")
      ).slice(-480),
    );
    await p.screenshot({ path: "/tmp/test-" + name + ".png" }).catch(() => {});
    process.exitCode = 1;
  } finally {
    await b.close();
  }
}
for (const name of (process.env.ENGINE || "chromium,webkit,firefox").split(","))
  await test(name);
