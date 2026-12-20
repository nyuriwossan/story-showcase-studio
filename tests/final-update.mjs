import { chromium } from "playwright";
import fs from "node:fs";
import http from "node:http";
import assert from "node:assert/strict";
const former = process.env.PREVIOUS_DIST;
if (!former)
  throw Error("Set PREVIOUS_DIST to the phase-9 directory from 61b9f38");
let previous = true;
const server = http.createServer((req, res) => {
  const path = req.url.split("?")[0].slice("/phase-9/".length) || "index.html";
  const root = previous ? former : "staging-dist";
  if (
    !req.url.startsWith("/phase-9/") ||
    path.includes("..") ||
    !fs.existsSync(root + "/" + path)
  ) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.setHeader(
    "Content-Type",
    {
      js: "application/javascript",
      css: "text/css",
      html: "text/html",
      webmanifest: "application/manifest+json",
    }[path.split(".").pop()] || "application/octet-stream",
  );
  res.setHeader("Cache-Control", "no-store");
  res.end(fs.readFileSync(root + "/" + path));
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + server.address().port + "/phase-9/";
const dir = fs.mkdtempSync("../pwa-test-");
const launch = () => chromium.launchPersistentContext(dir, { headless: true });
let ctx = await launch();
try {
  const p = await ctx.newPage();
  await p.goto(url);
  const button = (name) =>
    p.getByRole("button", { name, exact: true }).first().click();
  await button("保存した作品を開く");
  await button("操作見本を開く");
  await p.getByLabel("文字内容", { exact: true }).fill("再起動試験");
  await p.getByLabel("文字内容", { exact: true }).blur();
  await p.waitForTimeout(2200);
  const before = await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
    await caches.open("unrelated-test");
    return caches.keys();
  });
  const old = before.find((k) => k.startsWith("studio-v9:"));
  assert.ok(old);
  const oldIcon = await p
    .locator("link[rel=apple-touch-icon]")
    .getAttribute("href");
  previous = false;
  await p.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    await r.update();
  });
  await p.waitForFunction(
    async () => !!(await navigator.serviceWorker.ready).waiting,
  );
  assert.ok((await p.evaluate(() => caches.keys())).includes(old));
  await p.close();
  await ctx.pages()[0].waitForTimeout(1800);
  await ctx.close();
  ctx = await launch();
  const q = await ctx.newPage();
  await ctx.setOffline(true);
  await q.goto(url);
  await q.getByLabel("文字内容", { exact: true }).waitFor();
  assert.equal(
    await q.getByLabel("文字内容", { exact: true }).inputValue(),
    "再起動試験",
  );
  const after = await q.evaluate(() => caches.keys());
  assert.ok(
    !after.includes(old) &&
      after.includes("unrelated-test") &&
      after.some((k) => k.startsWith("studio-v9:")),
  );
  const newIcon = await q
    .locator("link[rel=apple-touch-icon]")
    .getAttribute("href");
  assert.notEqual(oldIcon, newIcon);
  assert.ok(
    await q.evaluate(
      async () =>
        (await fetch(document.querySelector("link[rel=apple-touch-icon]").href))
          .ok,
    ),
  );
  fs.writeFileSync(
    "evidence/final/update.json",
    JSON.stringify(
      {
        before,
        oldIcon,
        newIcon,
        after,
        restartOffline: true,
        version: ctx.browser()?.version(),
      },
      null,
      2,
    ),
  );
} finally {
  await ctx.close();
  server.close();
}
