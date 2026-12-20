import { chromium } from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
const url = "https://nyuriwossan.github.io/story-showcase-studio/";
const profile = fs.mkdtempSync("../prod-fresh-");
const run = () =>
  chromium.launchPersistentContext(profile, { locale: "ja-JP" });
let c = await run();
const title = "新規保存と再起動";
const log = {
  url,
  time: new Date().toISOString(),
  chromium: c.browser().version(),
};
const font = () =>
  [...document.fonts].some(
    (f) => f.family === "sss_PretendardJP" && f.status === "loaded",
  );
const saved = async (p) => {
  await p.waitForTimeout(1800);
  await p.waitForFunction(() =>
    document.querySelector(".saveState")?.textContent.includes("保存済み"),
  );
};
try {
  const p = await c.newPage();
  await p.goto(url);
  await p.locator(".welcomeMenu button").nth(1).click();
  await p.getByLabel("表題", { exact: true }).fill("公開版の確認 ABC");
  await p.locator(".options textarea").first().fill("編集と復元");
  await p.waitForFunction(font);
  await p.getByRole("button", { name: "作成して編集" }).click();
  await p.locator(".app").waitFor();
  const name = p.locator(".projectName input");
  await name.fill(title);
  await name.blur();
  await saved(p);
  log.scope = await p.evaluate(
    async () => (await navigator.serviceWorker.ready).scope,
  );
  assert.equal(log.scope, url);
  await c.close();
  c = await run();
  await c.setOffline(true);
  const q = await c.newPage();
  await q.goto(url);
  await q.locator(".app").waitFor();
  await q.waitForFunction(font);
  const field = q.locator(".projectName input");
  assert.equal(await field.inputValue(), title);
  log.restartOffline = true;
  log.pretendardJP = true;
  await field.fill(title + "後");
  await field.blur();
  await saved(q);
  await q.reload();
  await q.locator(".app").waitFor();
  assert.equal(await field.inputValue(), title + "後");
  log.offlineSave = true;
  fs.writeFileSync(
    "evidence/v1.0.0/restart.json",
    JSON.stringify(log, null, 2) + "\n",
  );
  console.log(log);
} finally {
  await c.close();
}
