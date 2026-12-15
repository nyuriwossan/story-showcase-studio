import { Category, Seed, TrialTools, type Reset } from "./TrialControls";
import { useTrial, defaults, resetFields, type Frame } from "./trial";
import { Finished, canShare } from "./Finished";
import { Device } from "./device/Device";
import { Adjust, useViewport } from "./Adjust";
import { Lab } from "./lab/Lab";
import { useLayoutEffect, useRef, useState } from "react";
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
  useViewport();
  const [testing, test] = useState(() => /^#test-[ABCD]/.test(location.hash));
  const [panel, setPanel] = useState("標準");
  const [full, expand] = useState(false);
  function openTest(on: boolean) {
    history.replaceState(
      null,
      "",
      on ? "#test-A" : location.pathname + location.search,
    );
    window.scrollTo(0, 0);
    test(on);
  }
  const [lab, compare] = useState(false);
  const savedScroll = useRef({ panel: 0, page: 0 });
  function showComparison() {
    savedScroll.current = {
      panel: document.querySelector(".settings")?.scrollTop ?? 0,
      page: window.scrollY,
    };
    points.current.clear();
    compare(true);
  }
  useLayoutEffect(() => {
    if (lab) window.scrollTo(0, 0);
    else {
      document
        .querySelector(".settings")
        ?.scrollTo(0, savedScroll.current.panel);
      window.scrollTo(0, savedScroll.current.page);
    }
  }, [lab]);
  const historyTrial = useTrial(start);
  const { current, patch, edit, undo, redo } = historyTrial;
  const { work: w, dim, guide } = current;
  const [switching, setSwitching] = useState(false);
  const [bitmap, setImage] = useState(img),
    [msg, note] = useState("画像をドラッグ・ピンチして調整"),
    [busy, run] = useState(false),
    [pages, output] = useState<File[]>();
  const result = pages?.at(-1);
  const canvas = useRef<HTMLCanvasElement>(null),
    stop = useRef(false),
    points = useRef(new Map<number, number[]>()),
    face = useRef<FontFace | null>(null),
    ime = useRef(false);
  const s = w.scene,
    missing = s.font && !w.font;
  const gesture = useRef({});
  useLayoutEffect(() => output(undefined), [dim]);
  const frame = useRef<number | null>(null);
  const latest = useRef({ s, bitmap });
  useLayoutEffect(() => {
    if (lab || testing) return;
    latest.current = { s, bitmap };
    output(undefined);
    const drawPreview = () => {
      frame.current = null;
      const target = canvas.current;
      if (!target) return;
      const stage = surface(720, 1280);
      try {
        draw(stage, latest.current.s, latest.current.bitmap);
        const display = target.getContext("2d")!;
        display.clearRect(0, 0, 720, 1280);
        display.drawImage(stage.canvas, 0, 0);
        target.dataset.drawn = "yes";
      } finally {
        stage.canvas.width = 0;
      }
    };
    if (!canvas.current?.dataset.drawn) drawPreview();
    else if (frame.current === null)
      frame.current = requestAnimationFrame(drawPreview);
  }, [w, bitmap, lab, testing]);
  useLayoutEffect(
    () => () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
      frame.current = null;
    },
    [lab, testing],
  );
  async function safe(job: () => Promise<void>) {
    try {
      await job();
    } catch (e) {
      note("失敗・再試行またはZIP退避　" + String(e));
    }
  }
  async function load(next: Work, commit: () => void) {
    const replaceImage = next.image !== w.image,
      replaceFont = next.font !== w.font;
    if (!replaceImage && !replaceFont) {
      commit();
      return;
    }
    setSwitching(true);
    try {
      const image = replaceImage ? await decode(next.image) : bitmap;
      if (replaceFont) {
        const loaded = next.font
          ? await new FontFace(
              "StudioLatin",
              await next.font.arrayBuffer(),
            ).load()
          : null;
        if (face.current) document.fonts.delete(face.current);
        if (loaded) document.fonts.add(loaded);
        face.current = loaded;
      }
      setImage(image);
      commit();
    } finally {
      setSwitching(false);
    }
  }
  async function apply(next: Work) {
    await load(next, () => historyTrial.open(next));
    note("読込完了");
  }
  function changeFrame(
    target: Frame,
    label: string,
    commit = () => edit(() => target),
  ) {
    safe(async () => {
      await load(target.work, commit);
      note(label);
    });
  }
  async function fontChange(font?: Blob) {
    const next = { ...w, scene: { ...s, font: !!font }, font };
    await load(next, () =>
      edit((f) => ({
        ...f,
        work: { ...f.work, font, scene: { ...f.work.scene, font: !!font } },
      })),
    );
    note("読込完了");
  }
  const reset: Reset = (keys, label) =>
    changeFrame(resetFields(current, keys), label + "を初期値に戻しました");
  function resetAll() {
    if (
      window.confirm(
        "試験キャンバス全体を初期値に戻しますか？\n編集中の画像・本文・粒子・出力設定が対象です。取り消せます。保存済み作品・素材・バックアップ・試験記録は削除しません。",
      )
    ) {
      output(undefined);
      changeFrame(defaults(start), "試験キャンバスを初期値に戻しました");
    }
  }
  async function render(count = 1, format = "png") {
    const completed: File[] = [];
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
          completed.push(file);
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
        if (i + 1 < count) await new Promise((r) => setTimeout(r, 30));
      }
      output(completed);
    } finally {
      run(false);
    }
  }
  const slider = (
    key: "opacity" | "size" | "turn" | "offset" | "fade" | "range",
    label: string,
    min: number,
    max: number,
    step = 1,
  ) => (
    <Adjust
      {...{ label, min, max, step }}
      value={s[key]}
      defaultValue={initial[key]}
      reset={() => reset([key], label)}
      change={(n, g) => patch({ [key]: n }, g)}
    />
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
    <div
      className={
        lab
          ? "comparing"
          : testing
            ? "checking"
            : "studio" + (full ? " full" : "")
      }
      data-level={panel}
    >
      <header>
        <b>✧　作品紹介画像工房</b>
        {lab ? (
          <button className="goTest" onClick={() => compare(false)}>
            編集画面に戻る
          </button>
        ) : !testing ? (
          <button
            className="goTest"
            disabled={busy || switching}
            onClick={() => openTest(true)}
          >
            保存・出力テスト
          </button>
        ) : (
          <small>PHASE 0　/　技術検証</small>
        )}
      </header>
      {import.meta.env.MODE === "staging" && (
        <div className="notice">ステージング　｜　Phase 0 実機検証専用</div>
      )}
      {testing ? (
        <Device
          work={w}
          original={start}
          img={bitmap}
          apply={apply}
          close={() => openTest(false)}
        />
      ) : lab ? (
        <Lab img={img} />
      ) : (
        <main>
          <article>
            <div className={guide ? "paper guide" : "paper"}>
              <canvas
                width="720"
                height="1280"
                ref={canvas}
                onPointerDown={(e) => {
                  if (busy || switching) return;
                  if (!points.current.size) gesture.current = {};
                  e.currentTarget.setPointerCapture(e.pointerId);
                  points.current.set(e.pointerId, [e.clientX, e.clientY]);
                }}
                onPointerMove={(e) => {
                  if (busy || switching) return;
                  const m = points.current,
                    p = m.get(e.pointerId);
                  if (!p) return;
                  const scale = 360 / e.currentTarget.clientWidth;
                  const other = [...m.values()].find((a) => a !== p);
                  if (other) {
                    const dist = (x: number, y: number) =>
                      Math.hypot(x - other[0], y - other[1]);
                    patch(
                      {
                        size: Math.min(
                          2,
                          Math.max(
                            0.4,
                            (s.size * dist(e.clientX, e.clientY)) /
                              Math.max(1, dist(p[0], p[1])),
                          ),
                        ),
                      },
                      gesture.current,
                    );
                  } else
                    patch(
                      {
                        x: s.x + (e.clientX - p[0]) * scale,
                        y: s.y + (e.clientY - p[1]) * scale,
                      },
                      gesture.current,
                    );
                  m.set(e.pointerId, [e.clientX, e.clientY]);
                }}
                onLostPointerCapture={(e) => points.current.delete(e.pointerId)}
              />
            </div>
            <footer>
              <span className="px">720 × 1280</span>
              <button onClick={() => expand(!full)}>
                {full ? "元に戻す" : "全画面"}
              </button>
              <button disabled={busy || switching} onClick={showComparison}>
                操作比較
              </button>
              <label>
                <input
                  type="checkbox"
                  checked={guide}
                  disabled={busy || switching}
                  onChange={() => edit((f) => ({ ...f, guide: !f.guide }))}
                />
                ガイド
              </label>
            </footer>
          </article>
          <section>
            <div className="panelButtons" aria-label="設定パネルの高さ">
              <b>調整</b>
              {["最小", "標準", "展開"].map((v) => (
                <button
                  key={v}
                  aria-label={"パネル" + v}
                  aria-pressed={panel === v}
                  onClick={() => setPanel(v)}
                >
                  {v}
                </button>
              ))}
            </div>
            <output>{msg}</output>
            <div className="settings">
              <fieldset disabled={busy || switching}>
                <TrialTools
                  undo={
                    undo
                      ? () =>
                          changeFrame(
                            undo.target,
                            "取り消しました",
                            undo.commit,
                          )
                      : undefined
                  }
                  redo={
                    redo
                      ? () =>
                          changeFrame(
                            redo.target,
                            "やり直しました",
                            redo.commit,
                          )
                      : undefined
                  }
                  clear={resetAll}
                  reset={reset}
                />
                <Category title="画像と合成" number="01" reset={reset} />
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
                {slider("turn", "回転", -180, 180)}
                {slider("opacity", "不透明度 %", 0, 100)}
                {slider("fade", "上下フェード", 0, 48)}
                {slider("size", "倍率", 0.4, 2, 0.01)}
                {slider("offset", "画像内 X", -140, 140)}
                <Category title="日本語組版" number="02" reset={reset} />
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
                        fontChange(await (await fetch("./test.ttf")).blob()),
                      )
                    }
                  >
                    欧文試験書体
                  </button>
                  <button onClick={() => safe(() => fontChange())}>標準</button>
                </div>
                <label>
                  欧文書体を追加（保存許諾済みのみ）
                  <input
                    type="file"
                    accept=".woff,.woff2,.ttf,.otf"
                    onChange={(e) => {
                      const font = e.target.files?.[0];
                      e.target.value = "";
                      if (font) safe(() => fontChange(font));
                    }}
                  />
                </label>
                {missing && <strong>書体欠落・再導入または標準を選択</strong>}
                <Category title="粒子" number="03" reset={reset} />
                <div className="row">
                  {check("blood", "血飛沫")}
                  {check("front", "前面")}
                  <button
                    onClick={() => patch({ seed: (s.seed + 1) % 1000001 })}
                  >
                    再配置
                  </button>
                </div>
                {slider("range", "範囲", 5, 100)}
                <Seed
                  value={s.seed}
                  change={(seed, g) => patch({ seed }, g)}
                  reset={reset}
                />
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
                <Category title="出力試験" number="05" reset={reset} />
                <div className="row">
                  <select
                    aria-label="出力サイズ"
                    value={dim}
                    onChange={(e) => {
                      const value = e.target.value;
                      edit((f) => ({ ...f, dim: value }));
                    }}
                  >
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
                  JPEGは背景あり。長尺は上下余白。10枚試験は同じ作品を繰り返し、完成画像を1枚ずつ確認できます。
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
                <button
                  disabled={missing}
                  onClick={() => safe(() => render(10))}
                >
                  10枚試験
                </button>
              </fieldset>
              {busy && (
                <button onClick={() => (stop.current = true)}>取消</button>
              )}
              {result && pages && (
                <>
                  <Finished pages={pages} />
                  {pages.length > 1 && (
                    <p>
                      下の「画像保存」と共有は最後の1枚が対象です。各画像は「完成画像を表示」から保存できます。
                    </p>
                  )}
                  <button onClick={() => download(result, result.name)}>
                    画像保存
                  </button>
                  {canShare(result) && (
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
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
async function start() {
  const image = await (await fetch("./dusk.png")).blob();
  createRoot(document.getElementById("root")!).render(
    <App start={{ scene: initial, image }} img={await decode(image)} />,
  );
}
start().catch((e) => (document.body.textContent = String(e)));
