import { chromium } from "playwright";
import fs from "node:fs";
import http from "node:http";
import assert from "node:assert/strict";
const files = new Set(
  fs
    .readdirSync("staging-dist", { recursive: true })
    .filter((x) => fs.statSync("staging-dist/" + x).isFile()),
);
let previous = true;
const server = http.createServer((req, res) => {
  const path = req.url.split("?")[0].slice("/phase-9/".length) || "index.html";
  if (!req.url.startsWith("/phase-9/") || !files.has(path)) {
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
  const bytes = fs.readFileSync("staging-dist/" + path);
  res.end(
    path === "sw.js" && previous
      ? bytes
          .toString()
          .replace(/key=prefix\+"[0-9a-f]+"/, 'key=prefix+"previous"')
      : bytes,
  );
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const url = "http://127.0.0.1:" + server.address().port + "/phase-9/";
const dir = fs.mkdtempSync("../pwa-test-");
const launch = () => chromium.launchPersistentContext(dir, { headless: true });
let ctx = await launch();
try {
  const p = await ctx.newPage();
  await p.goto(url);
  await p.getByLabel("文字内容", { exact: true }).fill("再起動試験");
  await p.getByLabel("文字内容", { exact: true }).blur();
  await p.waitForTimeout(2200);
  const before = await p.evaluate(async () => {
    await navigator.serviceWorker.ready;
    await caches.open("unrelated-test");
    return caches.keys();
  });
  assert.ok(before.some((k) => k.endsWith(":previous")));
  previous = false;
  await p.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    await r.update();
  });
  await p.waitForFunction(
    async () => !!(await navigator.serviceWorker.ready).waiting,
  );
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
    !after.some((k) => k.endsWith(":previous")) &&
      after.includes("unrelated-test") &&
      after.some((k) => k.startsWith("studio-v9:")),
  );
  fs.writeFileSync(
    "evidence/phase9/update.json",
    JSON.stringify(
      {
        before,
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
