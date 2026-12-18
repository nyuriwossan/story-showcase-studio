import * as pw from "playwright";
import fs from "node:fs";
import assert from "node:assert/strict";
for (const engine of ["chromium", "webkit", "firefox"]) {
  const b = await pw[engine].launch({
    executablePath: process.env[engine.toUpperCase()],
  });
  try {
    const page = await b.newPage({ locale: "ja-JP" });
    await page.goto("http://127.0.0.1:4356/story-showcase-studio/");
    await page.getByLabel("文字内容", { exact: true }).waitFor();
    await page.route("**/fonts/HinaMincho.ttf", (r) =>
      r.fulfill({ body: "corrupt font" }),
    );
    const log = await page.evaluate(async () => {
      const [M, R, A, C, L, S, B, F] = await Promise.all(
        [
          "model",
          "render",
          "decor/actions",
          "commands",
          "decor/link",
          "type/settings",
          "type/layout",
          "type/fonts",
        ].map((n) => import(location.pathname + "src/editor/" + n + ".ts")),
      );
      const s = M.initialState(M.blank()),
        p = s.project,
        pg = M.current(s);
      pg.width = 640;
      pg.height = 640;
      pg.linked = false;
      const t = M.makeLayer("text", "星", {
        x: 320,
        y: 220,
        w: 246,
        h: 128,
        fontSize: 36,
        fill: "#2a3e54",
        text: "『月の湖』12\nMoonlight Luna 星の夜",
        rich: {
          ...S.defaults(),
          ja: "HinaMincho",
          latin: "Allura",
          fit: "自動拡張",
          plate: "半透明帯",
          paper: "#f1d48b",
          alpha: 0.74,
        },
      });
      C.insert(s, t);
      const targets = ["DC002", "DC151"].map((id, i) => {
        const d = A.add(s, id);
        Object.assign(d.decor, { target: t.id, margin: i ? 28 : 45 });
        return d;
      });
      const log = { rows: [] };
      const exportImage = (alpha, k) =>
        R.exportPNG(
          p,
          pg,
          new Map(),
          640 * k,
          640 * k,
          alpha,
          "伸縮",
          () => true,
        );
      try {
        await exportImage(true, 1);
      } catch (e) {
        log.blocked = String(e).includes("書体");
      }
      for (const [ja, latin] of [
        ["KleeOne", "Allura"],
        ["DelaGothicOne", "SpaceMono"],
      ]) {
        Object.assign(t.rich, { ja, latin });
        await F.prepareFonts([t]);
        if (!F.available(ja) || !F.available(latin)) throw Error(ja);
        for (const vertical of [false, true]) {
          t.rich.vertical = vertical;
          const f = B.frame(t),
            links = L.resolveLinks(pg);
          for (const d of targets) {
            const u = links.get(d.id);
            if (
              u.w !== f.w + 2 * d.decor.margin ||
              u.h !== f.h + 2 * d.decor.margin
            )
              throw Error(d.id);
          }
          for (const [alpha, k] of [
            [false, 1],
            [true, 1],
            [true, 2],
          ]) {
            const c = document.createElement("canvas"),
              size = k * 640;
            R.paint(c, p, pg, new Map(), size, size, alpha, "伸縮");
            const g = c.getContext("2d"),
              raw = () => g.getImageData(0, 0, size, size).data,
              ref = raw();
            const png = await exportImage(alpha, k);
            const img = new Image();
            img.src = URL.createObjectURL(png);
            await img.decode();
            URL.revokeObjectURL(img.src);
            g.clearRect(0, 0, size, size);
            g.drawImage(img, 0, 0);
            const dst = raw();
            let da = 0,
              pre = 0;
            for (let i = 3; i < dst.length; i += 4) {
              da = Math.max(da, Math.abs(dst[i] - ref[i]));
              for (let j = i - 3; j < i; j++)
                pre = Math.max(
                  pre,
                  Math.abs(dst[j] * dst[i] - ref[j] * ref[i]) / 255,
                );
            }
            log.rows.push({
              ja,
              latin,
              vertical,
              alpha,
              k,
              da,
              pre,
              width: f.w,
              height: f.h,
            });
          }
        }
      }
      return log;
    });
    fs.writeFileSync(
      "evidence/phase6c/" + engine + "-links.json",
      JSON.stringify(log, null, 2),
    );
    assert.ok(log.blocked);
    assert.ok(
      log.rows.every((r) => r.da === 0 && r.pre <= (r.alpha ? 2 : 0)),
      JSON.stringify(log.rows),
    );
    console.log(engine, log.rows.length);
  } finally {
    await b.close();
  }
}
