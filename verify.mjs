import { webkit, chromium } from "playwright";
import { pathToFileURL } from "node:url";
import fs from "node:fs";
for (const engine of [webkit, chromium]) {
  const b = await engine.launch({
    executablePath: process.env[engine.name().toUpperCase()],
  });
  try {
    const p = await b.newPage();
    p.on("pageerror", (e) => console.log(e.message));
    await p.goto(pathToFileURL("preview.html").href);
    await p.locator("canvas").waitFor({ timeout: 6000 });
    await p.waitForTimeout(300);
    console.log(
      engine.name(),
      "preview",
      await p.title(),
      await p
        .locator("canvas")
        .evaluate((c) =>
          c.getContext("2d").getImageData(300, 500, 1, 1).data.join(","),
        ),
    );
    if (engine === webkit) {
      await p.getByText("背景透過", { exact: true }).click();
      await p.locator("select").first().selectOption("複合");
      await p.waitForTimeout(300);
      console.log(
        await p.locator("canvas").evaluate(async (c, str) => {
          let i = new Image();
          i.src = "data:image/png;base64," + str;
          await i.decode();
          let d = document.createElement("canvas");
          d.width = c.width;
          d.height = c.height;
          const ctx = d.getContext("2d");
          ctx.drawImage(i, 0, 0);
          const read = (c) =>
            c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
          const a = read(c),
            z = read(d);
          let alphaMax = 0,
            rawMax = 0,
            premulMax = 0,
            n = 0;
          for (let j = 0; j < a.length; j += 4) {
            alphaMax = Math.max(alphaMax, Math.abs(a[j + 3] - z[j + 3]));
            for (let k = j; k < j + 3; k++) {
              const v = Math.abs(a[k] * a[j + 3] - z[k] * z[j + 3]) / 255;
              rawMax = Math.max(rawMax, Math.abs(a[k] - z[k]));
              premulMax = Math.max(premulMax, v);
              if (v > 2) n++;
            }
          }
          return { alphaMax, rawMax, premulMax, n };
        }, fs.readFileSync("evidence/webkit-alpha.png").toString("base64")),
      );
    }
  } finally {
    await b.close();
  }
}
