import * as pw from "playwright";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
const out = process.env.EVIDENCE || "evidence/phase2/";
const base = "http://127.0.0.1:4353/story-showcase-studio/";
const names = [
  "tests/media/detail.png",
  "tests/media/alpha.png",
  "tests/media/vertical.jpg",
  "public/lake.webp",
  "tests/media/two.gif",
  "tests/media/solid.heic",
];
const sources = names.map((file) => fs.readFileSync(file));
const data = sources.map((s, i) => ({
  url: "data:application/octet-stream;base64," + s.toString("base64"),
  hash: createHash("sha256").update(s).digest("hex"),
  name: names[i].split("/").at(-1),
}));
function rss() {
  const rows = execFileSync("ps", ["-eo", "pid=,ppid=,rss="], {
    encoding: "utf8",
  })
    .trim()
    .split("\n")
    .map((s) => s.trim().split(/\s+/).map(Number));
  const sum = (id) =>
    rows
      .filter((r) => r[1] === id)
      .reduce((a, [pid, , n]) => a + sum(pid) + n, 0);
  return Math.round(sum(process.pid) / 1024);
}
for (const eng of (process.env.ENGINE || "chromium,webkit,firefox").split(
  ",",
)) {
  const b = await pw[eng].launch({
    executablePath: process.env[eng.toUpperCase()],
  });
  let timer;
  try {
    const p = await b.newPage();
    p.on("console", (m) => {
      if (m.type() === "log") console.log(eng, m.text().slice(0, 250));
    });
    await p.goto(base + "OFL.txt");
    await p.exposeFunction("saveResult", (k, data) => {
      if (!/^[a-z0-9-]+$/.test(k)) throw Error(k);
      fs.writeFileSync(
        out + eng + "-" + k + ".png",
        Buffer.from(data.split(",")[1], "base64"),
      );
    });
    let before, peak;
    await p.exposeFunction("startMemory", () => {
      before = peak = rss();
      timer = setInterval(() => (peak = Math.max(peak, rss())), 100);
    });
    await p.exposeFunction("endMemory", () => {
      clearInterval(timer);
      peak = Math.max(peak, rss());
      return { before, peak, increase: peak - before };
    });
    const report = await p.evaluate(
      async ({ base, data, eng }) => {
        const load = (n) => import(base + "src/editor/" + n + ".ts");
        const [m, st, r, settings, layouts, ops] = await Promise.all(
          [
            "model",
            "storage",
            "render",
            "photo/settings",
            "photo/layouts",
            "commands",
          ].map(load),
        );
        const log = {},
          assert = (x, msg) => {
            if (!x) throw Error(msg);
          },
          same = (a, b, msg) =>
            assert(
              JSON.stringify(a) === JSON.stringify(b),
              msg + " " + JSON.stringify(a),
            );
        function canvas(w, h) {
          const c = document.createElement("canvas");
          c.width = w;
          c.height = h;
          return c.getContext("2d");
        }
        const bytes = (g) =>
          g.getImageData(0, 0, g.canvas.width, g.canvas.height).data;
        const pixel = (g, x, y) => Array.from(g.getImageData(x, y, 1, 1).data);
        const digest = async (buf) =>
          Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", buf)))
            .map((v) => v.toString(16).padStart(2, "0"))
            .join("");
        const diff = (a, b) => {
          assert(a.length === b.length, "length");
          let n = 0,
            s = 0,
            max = 0,
            alpha = 0,
            pre = 0;
          for (let i = 0; i < a.length; i++) {
            const x = Math.abs(a[i] - b[i]);
            if (x) n++;
            s += x;
            max = Math.max(x, max);
            if (i % 4 === 3) alpha = Math.max(alpha, x);
            else {
              const j = i | 3;
              pre = Math.max(pre, Math.abs(a[i] * a[j] - b[i] * b[j]) / 255);
            }
          }
          return { max, n, mae: +(s / a.length).toFixed(5), alpha, pre };
        };
        const merge = (g, img) => {
          g.drawImage(img, 0, 0);
          return g;
        };
        async function decode(blob) {
          const im = new Image(),
            url = URL.createObjectURL(blob);
          try {
            im.src = url;
            await im.decode();
            return merge(canvas(im.naturalWidth, im.naturalHeight), im);
          } finally {
            URL.revokeObjectURL(url);
          }
        }
        const media = [];
        log.sources = [];
        for (const [i, src] of data.entries()) {
          const blob = await (await fetch(src.url)).blob();
          if (i === 5) {
            let decoded = false,
              rejected = false;
            try {
              await decode(new Blob([blob], { type: "image/heic" }));
              decoded = true;
            } catch {}
            try {
              await st.prepare(blob, src.name);
            } catch {
              rejected = true;
            }
            log.HEIC = { decoded, rejected };
            assert(rejected, "heic");
            break;
          }
          const f = await st.prepare(blob, src.name);
          assert(
            f.asset.hash === src.hash &&
              (await digest(await f.blob.arrayBuffer())) === src.hash,
            "hash " + i,
          );
          log.sources.push({
            name: src.name,
            hash: src.hash,
            raw: f.raw,
            size: [f.asset.width, f.asset.height],
          });
          media.push(f);
        }
        same(log.sources[2].size, [40, 72], "EXIF");
        const gif = () => pixel(merge(canvas(32, 24), media[4].image), 0, 0);
        same(gif(), [255, 0, 0, 255], "gif start");
        await new Promise((ok) => setTimeout(ok, 270));
        same(gif(), [255, 0, 0, 255], "gif freeze");
        const lib = new Map(media.map((v) => [v.asset.id, v])),
          src = media[0],
          p = m.blank(),
          pg = p.pages[0];
        pg.width = 1440;
        pg.height = 1080;
        const s = m.initialState(p),
          l = m.makeLayer(
            "image",
            "細線",
            { x: 720, y: 540, w: 1440, h: 1080 },
            src.asset.id,
          );
        const normal = () => settings.defaults();
        l.photo = normal();
        ops.insert(s, l);
        p.assets.push(src.asset);
        const render = (w = 1440, h = 1080, pass = "output", alpha = false) => {
          const g = canvas(w, h);
          r.paint(g.canvas, p, pg, lib, w, h, alpha, "伸縮", pass);
          return g;
        };
        const png = async (w, h, alpha = false, fit = "伸縮") =>
          decode(await r.exportPNG(p, pg, lib, w, h, alpha, fit));
        const original = merge(canvas(1440, 1080), src.image),
          identity = await png(1440, 1080);
        const savePng = async (name, blob) =>
          window.saveResult(
            name,
            await new Promise((ok) => {
              const read = new FileReader();
              read.onload = () => ok(read.result);
              read.readAsDataURL(blob);
            }),
          );
        const raw = bytes(original);
        log.identity = diff(raw, bytes(identity));
        assert(
          log.identity.max === 0,
          "identity " + JSON.stringify(log.identity),
        );
        if (eng === "webkit")
          await savePng(
            "identity",
            await r.exportPNG(p, pg, lib, 1440, 1080, false),
          );
        const g = canvas(360, 270),
          ref = new Uint8ClampedArray(360 * 270 * 4);
        for (let y = 0; y < 270; y++)
          for (let x = 0; x < 360; x++)
            for (let c = 0; c < 4; c++) {
              let sum = 0;
              for (let j = 0; j < 4; j++)
                for (let i = 0; i < 4; i++)
                  sum += raw[((4 * y + j) * 1440 + 4 * x + i) * 4 + c];
              ref[(360 * y + x) * 4 + c] = sum / 16;
            }
        log.smoothing = {
          supported: "imageSmoothingQuality" in g,
          enabled: "imageSmoothingEnabled" in g,
        };
        for (const q of ["off", "low", "medium", "high"]) {
          g.imageSmoothingEnabled = q !== "off";
          if (log.smoothing.supported)
            g.imageSmoothingQuality = q === "off" ? "low" : q;
          g.drawImage(src.image, 0, 0, 360, 270);
          log.smoothing[q] = diff(bytes(g), ref);
          if (q === "low")
            await window.saveResult("native", g.canvas.toDataURL());
        }
        const down = await png(360, 270);
        log.smoothing.area = diff(bytes(down), ref);
        assert(
          log.smoothing.area.max <= 1,
          "area " + JSON.stringify(log.smoothing),
        );
        await savePng("area", await r.exportPNG(p, pg, lib, 360, 270, false));
        const small = render(360, 270, "draft");
        const enlarged = canvas(1440, 1080);
        enlarged.drawImage(small.canvas, 0, 0, 1440, 1080);
        log.forcedCache = diff(raw, bytes(enlarged));
        assert(log.forcedCache.mae > 1, "control");
        const direct = canvas(2160, 1620);
        if ("imageSmoothingQuality" in direct)
          direct.imageSmoothingQuality = "high";
        direct.drawImage(src.image, 0, 0, 2160, 1620);
        const hi = await png(2160, 1620);
        log.enlargement = diff(bytes(direct), bytes(hi));
        assert(
          log.enlargement.mae < 0.1,
          "enlargement " + JSON.stringify(log.enlargement),
        );
        // Change the layer scale, keeping page dimensions and PNG dimensions fixed.
        Object.assign(pg, { width: 2160, height: 1620 });
        Object.assign(l, { x: 1080, y: 810, w: 2160, h: 1620 });
        const full = await png(2160, 1620);
        log.layerScale = { up: diff(bytes(direct), bytes(full)) };
        full.canvas.width = 0;
        Object.assign(l, { w: 360, h: 270 });
        const reduced = await png(2160, 1620);
        log.layerScale.down = diff(
          ref,
          reduced.getImageData(900, 675, 360, 270).data,
        );
        reduced.canvas.width = 0;
        assert(
          log.layerScale.up.mae < 0.1 && log.layerScale.down.max <= 1,
          "layer scale",
        );
        Object.assign(pg, { width: 1440, height: 1080 });
        Object.assign(l, { x: 720, y: 540, w: 1440, h: 1080 });
        for (const v of [original, identity, direct, hi, enlarged])
          v.canvas.width = 0;
        console.log("Q1 " + JSON.stringify(log.smoothing));
        // Rotation: compare at identical destination grid, using a 3x supersampled reference.
        const rotate = (w, h, scale) => {
          const a = canvas(w, h);
          a.fillStyle = "#fff";
          a.fillRect(0, 0, w, h);
          a.translate(w / 2, h / 2);
          a.rotate(Math.PI / 9);
          a.drawImage(
            src.image,
            -720 * scale,
            -540 * scale,
            1440 * scale,
            1080 * scale,
          );
          return a;
        };
        const supersample = rotate(2160, 1620, 1.5),
          ref3 = bytes(supersample),
          truth = new Uint8ClampedArray(720 * 540 * 4);
        for (let y = 0; y < 540; y++)
          for (let x = 0; x < 720; x++)
            for (let c = 0; c < 4; c++) {
              let sum = 0;
              for (let j = 0; j < 3; j++)
                for (let i = 0; i < 3; i++)
                  sum += ref3[((3 * y + j) * 2160 + x * 3 + i) * 4 + c];
              truth[(y * 720 + x) * 4 + c] = sum / 9;
            }
        l.angle = 20;
        const turned = await png(720, 540);
        log.rotation = {
          before: diff(bytes(rotate(720, 540, 0.5)), truth),
          now: diff(bytes(turned), truth),
          proof: diff(bytes(turned), bytes(render(720, 540, "proof"))),
        };
        assert(
          log.rotation.proof.max === 0 && log.rotation.now.mae < 12,
          "rotation " + JSON.stringify(log.rotation),
        );
        if (eng === "webkit")
          await window.saveResult("rotated", turned.canvas.toDataURL());
        l.angle = 0;
        for (let i = 0; i < 12; i++) {
          l.w = 498;
          l.h = 371;
          l.photo.fx.brightness = 17;
          render(174, 130, "draft").canvas.width = 0;
          l.w = 2290;
          l.h = 1520;
          l.photo.fx.saturation = -65;
          render(192, 144, "draft").canvas.width = 0;
        }
        l.w = 1440;
        l.h = 1080;
        l.photo = normal();
        log.repeated = diff(raw, bytes(await png(1440, 1080)));
        assert(log.repeated.max === 0, "repeated");
        const controls = {};
        for (const fit of settings.fits) {
          const view = await png(300, 300, true, fit);
          controls[fit] = [
            view.canvas.width,
            view.canvas.height,
            pixel(view, 150, 0)[3],
          ];
        }
        log.output = controls;
        same(controls["比率を維持"], [300, 225, 255], "ratio");
        same(controls["余白を追加"], [300, 300, 0], "pad");
        same(controls["切り抜き"], [300, 300, 255], "crop");
        same(controls["伸縮"], [300, 300, 255], "stretch");
        const tr = media[1],
          tw = tr.asset.width,
          th = tr.asset.height;
        Object.assign(pg, { width: tw, height: th });
        Object.assign(l, {
          assetId: tr.asset.id,
          w: tw,
          h: th,
          x: tw / 2,
          y: th / 2,
        });
        if (eng === "webkit")
          await savePng("alpha", await r.exportPNG(p, pg, lib, tw, th, true));
        const alpha = await png(tw, th, true);
        log.alpha = diff(bytes(merge(canvas(tw, th), tr.image)), bytes(alpha));
        assert(
          log.alpha.alpha === 0 && log.alpha.pre <= 2,
          "alpha " + JSON.stringify(log.alpha),
        );
        Object.assign(pg, { width: 160, height: 120 });
        Object.assign(l, {
          assetId: src.asset.id,
          w: 160,
          h: 120,
          x: 80,
          y: 60,
        });
        const draw = () => render(160, 120, "output", true);
        const hashes = new Set(),
          originalAsset = src.asset.id;
        for (const kind of settings.masks) {
          l.photo = normal();
          l.photo.mask.kind = kind;
          const g = draw();
          assert(pixel(g, 80, 60)[3] > 0, kind);
          const d = bytes(g);
          hashes.add(await digest(d));
          Object.assign(l.photo.mask, {
            angle: 17,
            x: 9,
            flipX: true,
            width: 71,
            height: 79,
            feather: 2,
          });
          assert(diff(d, bytes(draw())).mae > 1, kind + " edit");
        }
        log.masks = hashes.size;
        assert(hashes.size === 18, "mask variants");
        l.photo = normal();
        const fx = l.photo.fx;
        const pristine = bytes(draw());
        log.fx = {};
        for (const key of [
          "brightness",
          "contrast",
          "saturation",
          "hue",
          "temperature",
          "tint",
          "mono",
          "sepia",
          "duo",
          "invert",
          "blur",
          "partial",
          "soft",
          "sharpen",
          "vignette",
          "grain",
          "shift",
          "glitch",
          "silhouette",
          "mosaic",
          "scratch",
          "local",
        ]) {
          fx[key] = ["blur", "partial", "mosaic", "shift"].includes(key)
            ? 5
            : 65;
          const result = diff(pristine, bytes(draw()));
          assert(result.n > 0, key);
          log.fx[key] = result.n;
          fx[key] = 0;
        }
        l.photo.mask.kind = "円";
        l.w = 112;
        l.h = 80;
        for (const key of ["echo", "reflection", "glow", "stroke", "shadow"]) {
          const a = bytes(draw());
          fx[key] = key === "glow" || key === "stroke" ? 7 : 70;
          const result = diff(a, bytes(draw()));
          assert(result.n > 0, key);
          log.fx[key] = result.n;
          fx[key] = 0;
        }
        l.w = 160;
        l.h = 120;
        l.photo = normal();
        l.photo.double.asset = tr.asset.id;
        assert(diff(pristine, bytes(draw())).n > 0, "double");
        l.photo.mask.asset = tr.asset.id;
        assert(pixel(draw(), 0, 0)[3] === 0, "alpha mask");
        l.photo = normal();
        l.photo.fx.brightness = 40;
        l.photo.fx.silhouette = 80;
        const beforeOrder = bytes(draw());
        l.photo.fx.order = "特殊 → 質感 → 色調";
        assert(diff(beforeOrder, bytes(draw())).n > 0, "order");
        l.photo = normal();
        const st1 = {
          restore: false,
          size: 30,
          points: [
            [0.15, 0.5],
            [0.75, 0.5],
          ],
        };
        l.photo.cut.strokes.push(st1);
        assert(pixel(draw(), 80, 60)[3] === 0, "erase");
        l.photo.cut.strokes.push({ ...st1, restore: true });
        same(
          pixel(draw(), 80, 60),
          Array.from(
            pristine.slice((60 * 160 + 80) * 4, (60 * 160 + 80) * 4 + 4),
          ),
          "restore",
        );
        l.photo.cut.polygon = [
          [0.05, 0.05],
          [0.95, 0.05],
          [0.5, 0.95],
        ];
        assert(pixel(draw(), 2, 115)[3] === 0, "polygon");
        l.photo = normal();
        l.photo.cut.key = true;
        l.photo.cut.tolerance = 100;
        assert(!pixel(draw(), 20, 39)[3], "color key");
        l.photo = normal();
        for (const direction of settings.fades.slice(1)) {
          l.photo.fade.direction = direction;
          const pix = bytes(draw());
          assert(
            pix.some((v, i) => i % 4 === 3 && v > 0 && v < 255),
            direction,
          );
        }
        l.photo.fade.direction = "左";
        const transparency = pixel(draw(), 30, 60)[3];
        assert(
          Math.abs(transparency - 108) <= 1,
          "fade amount " + transparency,
        );
        const under = m.makeLayer("shape", "blue", {
          x: 80,
          y: 60,
          w: 160,
          h: 120,
          fill: "#0000ff",
        });
        pg.layers.unshift(under);
        pg.order.unshift(under.id);
        const a = pixel(draw(), 30, 60);
        assert(a[3] === 255 && a[2] > 140, "under");
        l.photo.fade.method = "背景色";
        const bg = pixel(draw(), 30, 60);
        assert(bg[0] > 140 && bg[3] === 255, "color fade");
        log.fade = { directions: 10, alpha: transparency, under: a, bg };
        l.photo = normal();
        const top = m.makeLayer("shape", "top", {
          x: 80,
          y: 60,
          w: 160,
          h: 120,
          fill: "#c86432",
        });
        pg.layers = [under, top];
        pg.order = [under.id, top.id];
        under.fill = "#406080";
        const blendExpected = {
          multiply: [50, 38, 25],
          screen: [214, 158, 153],
          overlay: [100, 75, 51],
          difference: [136, 4, 78],
        };
        log.blends = {};
        for (const blend of settings.composites) {
          top.blend = blend;
          const actual = pixel(draw(), 80, 60);
          log.blends[blend] = actual;
          if (blendExpected[blend])
            assert(
              blendExpected[blend].every(
                (v, i) => Math.abs(v - actual[i]) <= 1,
              ),
              blend + " " + actual,
            );
        }
        top.blend = "source-over";
        s.selection = pg.order.slice();
        ops.group(s);
        const group = ops.selected(s)[0];
        group.opacity = 0.5;
        const mul = pixel(draw(), 80, 60);
        group.isolate = true;
        const iso = pixel(draw(), 80, 60);
        assert(
          Math.abs(mul[3] - 191) < 2 && Math.abs(iso[3] - 128) < 2,
          "group " + mul + iso,
        );
        for (const c of group.children) c.opacity = 0.5;
        const sem = pixel(draw(), 80, 60);
        group.isolate = false;
        const ind = pixel(draw(), 80, 60);
        assert(
          Math.abs(sem[3] - 96) < 2 && Math.abs(ind[3] - 112) < 2,
          "group alpha " + sem + ind,
        );
        log.group = { mul, iso, sem, ind };
        for (const child of group.children) {
          child.type = "image";
          child.assetId = l.assetId;
          child.photo = normal();
        }
        const imgInd = pixel(draw(), 80, 60);
        group.isolate = true;
        const imgIso = pixel(draw(), 80, 60);
        assert(
          Math.abs(imgIso[3] - 96) < 2 && Math.abs(imgInd[3] - 112) < 2,
          "group images " + imgInd + imgIso,
        );
        Object.assign(log.group, { imgIso, imgInd });
        pg.layers = [l];
        pg.order = [l.id];
        s.selection = [l.id];
        l.photo.mask.kind = "星";
        l.photo.content.zoom = 170;
        l.photo.content.angle = 23;
        l.photo.fx.contrast = 15;
        l.photo.fade.direction = "上";
        l.photo.cut.strokes = [st1];
        l.photo.double.asset = tr.asset.id;
        p.assets.push(tr.asset);
        const expected = bytes(draw());
        await st.persist(s, lib, 0);
        const revived = await st.restore(p.id);
        const rawJSON = await st.json(p).text();
        const records = [
          revived,
          await st.importWork(new File([rawJSON], "test.json")),
          await st.importWork(new File([await st.archive(p, lib)], "test.zip")),
        ];
        for (const entry of records) {
          const project = entry.session.project,
            g = canvas(160, 120);
          r.paint(
            g.canvas,
            project,
            project.pages[0],
            entry.lib,
            160,
            120,
            true,
          );
          assert(diff(bytes(g), expected).max === 0, "roundtrip");
          assert(
            (await digest(
              await entry.lib.get(originalAsset).blob.arrayBuffer(),
            )) === data[0].hash,
            "roundtrip hash",
          );
        }
        log.roundtrips = 3;
        const looks = new Set();
        for (let i = 0; i < layouts.layouts.length; i++) {
          const test = m.initialState(m.blank());
          test.project.assets = [src.asset];
          layouts.arrange(test, i, [src.asset]);
          m.verifyProject(test.project);
          const g = canvas(120, 168);
          r.paint(
            g.canvas,
            test.project,
            m.current(test),
            lib,
            120,
            168,
            false,
            "伸縮",
            "draft",
          );
          looks.add(await digest(bytes(g)));
        }
        log.layouts = looks.size;
        assert(looks.size === 12, "layout count");
        console.log("functional success");
        await window.startMemory();
        const t0 = performance.now();
        const scene = m.initialState(m.blank());
        scene.project.assets = media.slice(0, 4).map((v) => v.asset);
        layouts.arrange(scene, 3, scene.project.assets);
        for (const layer of m.current(scene).layers) {
          layer.photo.fx.contrast = 5;
          layer.photo.mask.kind = "角丸";
        }
        const f = await r.exportPNG(
          scene.project,
          m.current(scene),
          lib,
          2160,
          3840,
          false,
          "余白を追加",
        );
        log.memory = {
          ms: Math.round(performance.now() - t0),
          bytes: f.size,
          ...(await window.endMemory()),
        };
        return log;
      },
      { data, eng, base },
    );
    fs.writeFileSync(
      out + eng + "-photo.json",
      JSON.stringify(
        { engine: eng, version: b.version(), ...report },
        null,
        2,
      ) + "\n",
    );
    console.log(eng, "ok", report.memory, report.rotation);
  } catch (e) {
    console.error(eng, e);
    process.exitCode = 1;
  } finally {
    clearInterval(timer);
    await b.close();
  }
}
