import fs from "node:fs";
import { chromium } from "playwright";
import { target, transparent } from "./target.mjs";
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
try {
  const p = await browser.newPage();
  fs.writeFileSync(
    "tests/media/alpha.png",
    Buffer.from((await p.evaluate(transparent)).split(",")[1], "base64"),
  );
  fs.writeFileSync(
    "tests/media/detail.png",
    Buffer.from((await p.evaluate(target)).split(",")[1], "base64"),
  );
} finally {
  await browser.close();
}
