import { webkit } from "playwright";
const b = await webkit.launch({ executablePath: process.env.WEBKIT });
try {
  const p = await b.newPage();
  p.on("pageerror", (e) => console.log(e.message));
  await p.goto("http://127.0.0.1:4173/story-showcase-studio/");
  for (const t of ["保存", "欧文試験書体", "保存", "復元"]) {
    await p.getByRole("button", { name: t, exact: true }).click();
    await p.waitForTimeout(600);
    console.log(t, await p.locator("output").innerText());
  }
} finally {
  await b.close();
}
