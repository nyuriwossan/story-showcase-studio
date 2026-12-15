import { Lab } from "./lab/Lab";
import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { initial, type Work, type Scene } from "./model";
import { draw, surface } from "./render";
import { save, database, download, pack, unpack } from "./io";
import "./style.css";

async function decode(blob: Blob) {
  const img = new Image();
  img.src = URL.createObjectURL(blob);
  try {
    await img.decode();
    return img;
  } finally {
    URL.revokeObjectURL(img.src);
  }
}
function App({ start, img }: { start: Work; img: HTMLImageElement }) {
  const [lab, compare] = useState(false);
  const [w, set] = useState(start),
    [bitmap, setImage] = useState(img),
    [msg, note] = useState("画像をドラッグ・ピンチして調整"),
    [dim, size] = useState("1080×1920"),
    [guide, toggle] = useState(false),
    [busy, run] = useState(false),
    [result, output] = useState<File>();
  const canvas = useRef<HTMLCanvasElement>(null),
    stop = useRef(false),
    points = useRef(new Map<number, number[]>()),
    face = useRef<FontFace | null>(null),
    ime = useRef(false);
  const s = w.scene,
    missing = s.font && !w.font;
  function patch(p: Partial<Scene>) {
    set((a) => ({ ...a, scene: { ...a.scene, ...p } }));
  }
  useEffect(() => {
    if (lab) return;
    const stage = surface(720, 1280);
    draw(stage, s, bitmap);
    const target = canvas.current!.getContext("2d")!;
    target.clearRect(0, 0, 720, 1280);
    target.drawImage(stage.canvas, 0, 0);
    stage.canvas.width = 0;
    output(undefined);
  }, [w, bitmap, lab]);
  async function safe(job: () => Promise<void>) {
    try {
      await job();
    } catch (e) {
      note("失敗・再試行またはZIP退避　" + String(e));
    }
  }
  async function apply(next: Work) {
    const image = await decode(next.image);
    const loaded = next.font
      ? await new FontFace("StudioLatin", await next.font.arrayBuffer()).load()
      : null;
    if (face.current) document.fonts.delete(face.current);
    if (loaded) document.fonts.add(loaded);
    face.current = loaded;
    setImage(image);
    set(next);
    note("読込完了");
  }
  async function render(count = 1, format = "png") {
    stop.current = false;
    run(true);
    output(undefined);
    const [width, height] = dim.split("×").map(Number),
      time = performance.now();
    try {
      for (let i = 0; i < count; i++) {
        if (stop.current) {
          note("取消 " + i + "件完了");
          return;
        }
        note("描画中 " + (i + 1) + " / " + count);
        const c = surface(width, height);
        try {
          draw(c, format === "jpeg" ? { ...s, transparent: false } : s, bitmap);
          const blob = await new Promise<Blob>((ok, no) =>
            c.canvas.toBlob(
              (b) =>
                b ? ok(b) : no(Error("画像出力失敗 " + (i + 1) + "枚目")),
              "image/" + format,
              0.92,
            ),
          );
          const file = new File(
            [blob],
            "story-" + (i + 1) + "." + blob.type.split("/")[1],
            { type: blob.type },
          );
          if (count === 1 || i === count - 1) output(file);
          note(
            count +
              "枚 " +
              blob.type +
              " " +
              Math.round(performance.now() - time) +
              " ms",
          );
        } finally {
          c.canvas.width = c.canvas.height = 0;
        }
        await new Promise((r) => setTimeout(r, 30));
      }
    } finally {
      run(false);
    }
  }
  const slider = (
    key: "size" | "turn" | "offset" | "fade" | "range",
    label: string,
    min: number,
    max: number,
    step = 1,
  ) => (
    <label>
      {label}
      <input
        type="range"
        {...{ min, max, step }}
        value={s[key]}
        onChange={(e) => patch({ [key]: +e.target.value })}
      />
      <small>{s[key]}</small>
    </label>
  );
  const check = (key: keyof Scene, label: string) => (
    <label>
      <input
        type="checkbox"
        checked={!!s[key]}
        onChange={() => patch({ [key]: !s[key] })}
      />
      {label}
    </label>
  );
  return (
    <>
      <header>
        <b>✧　作品紹介画像工房</b>
        <small>PHASE 0　/　技術検証</small>
      </header>
      {import.meta.env.MODE === "staging" && (
        <div className="notice">ステージング　｜　Phase 0 実機検証専用</div>
      )}
      {lab ? (
        <Lab img={img} close={() => compare(false)} />
      ) : (
        <main>
          <article>
            <div className={guide ? "guide" : ""}>
              <canvas
                width="720"
                height="1280"
                ref={canvas}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  points.current.set(e.pointerId, [e.clientX, e.clientY]);
                }}
                onPointerMove={(e) => {
                  const m = points.current,
                    p = m.get(e.pointerId);
                  if (!p) return;
                  const scale = 360 / e.currentTarget.clientWidth;
                  const other = [...m.values()].find((a) => a !== p);
                  if (other) {
                    const dist = (x: number, y: number) =>
                      Math.hypot(x - other[0], y - other[1]);
                    patch({
                      size: Math.min(
                        2,
                        Math.max(
                          0.4,
                          (s.size * dist(e.clientX, e.clientY)) /
                            Math.max(1, dist(p[0], p[1])),
                        ),
                      ),
                    });
                  } else
                    patch({
                      x: s.x + (e.clientX - p[0]) * scale,
                      y: s.y + (e.clientY - p[1]) * scale,
                    });
                  m.set(e.pointerId, [e.clientX, e.clientY]);
                }}
                onLostPointerCapture={(e) => points.current.delete(e.pointerId)}
              />
            </div>
            <footer>
              720 × 1280{" "}
              <button disabled={busy} onClick={() => compare(true)}>
                操作比較
              </button>
              <label>
                <input
                  type="checkbox"
                  checked={guide}
                  onChange={() => toggle(!guide)}
                />
                ガイド
              </label>
            </footer>
          </article>
          <section>
            <output>{msg}</output>
            <fieldset disabled={busy}>
              <h2>01　画像と合成</h2>
              <div className="row">
                {check("visible", "画像表示")}
                {check("blur", "ぼかし")}
                {check("portable", "縮小方式")}
              </div>
              <div className="row">
                <select
                  aria-label="マスク"
                  value={s.mask}
                  onChange={(e) => patch({ mask: e.target.value })}
                >
                  {["円形", "斜め", "複合"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
                <select
                  aria-label="合成"
                  value={s.blend}
                  onChange={(e) => patch({ blend: e.target.value })}
                >
                  {["通常", "乗算", "スクリーン", "オーバーレイ"].map(
                    (v, i) => (
                      <option
                        key={v}
                        value={
                          ["source-over", "multiply", "screen", "overlay"][i]
                        }
                      >
                        {v}
                      </option>
                    ),
                  )}
                </select>
              </div>
              {slider("size", "倍率", 0.4, 2, 0.01)}
              {slider("turn", "回転", -180, 180)}
              {slider("offset", "画像内 X", -140, 140)}
              {slider("fade", "上下フェード", 0, 48)}
              <h2>02　日本語組版</h2>
              <input
                aria-label="本文"
                maxLength={45}
                key={s.body + String(ime.current)}
                defaultValue={s.body}
                onCompositionStart={() => (ime.current = true)}
                onCompositionEnd={(e) => {
                  ime.current = false;
                  patch({ body: e.currentTarget.value });
                }}
                onBlur={(e) => patch({ body: e.target.value })}
              />
              <div className="row">
                {check("vertical", "縦書き")}
                <button
                  onClick={() =>
                    safe(async () =>
                      apply({
                        ...w,
                        scene: { ...s, font: true },
                        font: await (await fetch("./test.ttf")).blob(),
                      }),
                    )
                  }
                >
                  欧文試験書体
                </button>
                <button
                  onClick={() =>
                    safe(() =>
                      apply({
                        ...w,
                        scene: { ...s, font: false },
                        font: undefined,
                      }),
                    )
                  }
                >
                  標準
                </button>
              </div>
              <label>
                欧文書体を追加（保存許諾済みのみ）
                <input
                  type="file"
                  accept=".woff,.woff2,.ttf,.otf"
                  onChange={(e) => {
                    const font = e.target.files?.[0];
                    if (font)
                      safe(() =>
                        apply({ ...w, scene: { ...s, font: true }, font }),
                      );
                  }}
                />
              </label>
              {missing && <strong>書体欠落・再導入または標準を選択</strong>}
              <h2>03　粒子</h2>
              <div className="row">
                {check("blood", "血飛沫")}
                {check("front", "前面")}
                <button onClick={() => patch({ seed: s.seed + 1 })}>
                  再配置 #{s.seed}
                </button>
              </div>
              {slider("range", "範囲", 5, 100)}
              <h2>04　端末内保存</h2>
              <div className="row">
                <button
                  onClick={() =>
                    safe(async () => {
                      note("保存完了 " + (await save(w)));
                    })
                  }
                >
                  保存
                </button>
                <button
                  onClick={() => safe(async () => apply(await database()))}
                >
                  復元
                </button>
                <button
                  onClick={() =>
                    safe(async () => {
                      const a = await navigator.storage.estimate();
                      note(
                        "推定 " +
                          a.usage +
                          " / " +
                          a.quota +
                          " B 永続化応答待ち",
                      );
                      note(
                        "推定 " +
                          a.usage +
                          " / " +
                          a.quota +
                          " B 永続 " +
                          ((await navigator.storage.persist?.()) ?? "非対応"),
                      );
                    })
                  }
                >
                  容量・永続化
                </button>
              </div>
              <button
                onClick={() =>
                  download(new Blob([JSON.stringify(s)]), "scene.json")
                }
              >
                JSON
              </button>
              <button
                onClick={() =>
                  safe(async () => download(await pack(w), "story.zip"))
                }
              >
                作品ZIP
              </button>
              <p>
                JSONは設定のみ。ZIPは書体を除外します。読込はこの試作の自作データ限定。
              </p>
              <input
                type="file"
                aria-label="復元ファイル"
                accept=".json,.zip"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) safe(async () => apply(await unpack(f, w)));
                }}
              />
              <h2>05　出力試験</h2>
              <div className="row">
                <select value={dim} onChange={(e) => size(e.target.value)}>
                  {[
                    "720×1280",
                    "1080×1920",
                    "1440×2560",
                    "2160×3840",
                    "1080×6000",
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
                {check("transparent", "背景透過")}
              </div>
              <p>
                JPEGは背景あり。長尺は上下余白。10枚試験は同じ作品を繰り返し、最後の1枚を保持。
              </p>
              {["png", "jpeg", "webp"].map((v) => (
                <button
                  key={v}
                  disabled={missing}
                  onClick={() => safe(() => render(1, v))}
                >
                  {v.toUpperCase()}
                </button>
              ))}
              <button disabled={missing} onClick={() => safe(() => render(10))}>
                10枚試験
              </button>
            </fieldset>
            {busy && (
              <button onClick={() => (stop.current = true)}>取消</button>
            )}
            {result && (
              <>
                <button onClick={() => download(result, result.name)}>
                  画像保存
                </button>
                {navigator.canShare?.({ files: [result] }) && (
                  <button
                    onClick={() =>
                      safe(() => navigator.share({ files: [result] }))
                    }
                  >
                    共有
                  </button>
                )}
              </>
            )}
          </section>
        </main>
      )}
    </>
  );
}
async function start() {
  const image = await (await fetch("./dusk.png")).blob();
  createRoot(document.getElementById("root")!).render(
    <App start={{ scene: initial, image }} img={await decode(image)} />,
  );
}
start().catch((e) => (document.body.textContent = String(e)));
