import { Finished, canShare } from "../Finished";
import { useEffect, useRef, useState, useLayoutEffect } from "react";
import { clearTrial, download, pack, readTrial, save, unpack } from "../io";
import type { Work } from "../model";
import { draw, surface } from "../render";
import {
  type Check,
  makePNG,
  summary,
  sizes,
  trialScene,
  fingerprint,
  verifyRefs,
} from "./checks";
import { useLog, now } from "./records";
import "./device.css";

const tabs = ["PNG", "高解像度", "保存・復元", "JSON / ZIP"];
const types = ["JSON", "ZIP"] as const;
const modes = ["再読み込み", "Safari再起動"] as const;
const letter = "ABCD";
const bytes = (file: File) => file.size.toLocaleString("ja-JP") + " バイト";
const initialTab = () => Math.max(0, letter.indexOf(location.hash.slice(6, 7)));
function Snapshot({ work, img }: { work: Work; img: HTMLImageElement }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = surface(360, 640);
    try {
      draw(c, work.scene, img);
      const t = ref.current!.getContext("2d")!;
      t.clearRect(0, 0, 360, 640);
      t.drawImage(c.canvas, 0, 0);
    } finally {
      c.canvas.width = 0;
    }
  }, [work, img]);
  return (
    <div className="snapshot">
      <canvas ref={ref} width={360} height={640} />
      <div>
        <b>現在の作品</b>
        <p>{summary(work.scene)}</p>
        <span>{work.scene.body || "（本文なし）"}</span>
      </div>
    </div>
  );
}
type Preview = { file: File; url: string };
export function Device({
  work,
  original,
  img,
  apply,
  close,
}: {
  work: Work;
  original: Work;
  img: HTMLImageElement;
  apply: (w: Work) => Promise<void>;
  close: () => void;
}) {
  const { data, record, report, temporary, reset } = useLog();
  const [tab, setTab] = useState(initialTab),
    [mode, chooseMode] = useState<(typeof modes)[number]>(() =>
      location.hash.endsWith("restart") ? "Safari再起動" : "再読み込み",
    );
  const [fmt, setFmt] = useState<(typeof types)[number]>("JSON");
  const [message, say] = useState(""),
    [busy, setBusy] = useState(false),
    [preview, show] = useState<Preview>(),
    [last, setLast] = useState<Check>("通常PNG");
  const [showReport, toggleReport] = useState(false),
    [copied, setCopied] = useState("");
  const [prepared, setPrepared] = useState<File>();
  const [pending, setPending] = useState("");

  const actualWork = useRef(work);
  useLayoutEffect(() => {
    actualWork.current = work;
  }, [work]);
  async function applyAndVerify(
    next: Work,
    expected: string,
    withFont: boolean,
  ) {
    await apply(next);
    await new Promise<void>((ok) =>
      requestAnimationFrame(() => requestAnimationFrame(() => ok())),
    );
    if ((await fingerprint(actualWork.current, withFont)) !== expected)
      throw Error("画面に反映された設定とデータが一致しません");
    document.querySelector(".snapshot")?.scrollIntoView({ block: "center" });
  }
  const id = tab === 2 ? mode : tab === 3 ? fmt : last;
  const row = data[id];
  const missing = work.scene.font && !work.font;
  const url = preview?.url;
  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url);
    },
    [url],
  );
  function switchTab(index: number, variant = mode) {
    const hash =
      "#test-" +
      letter[index] +
      (index === 2 && variant === "Safari再起動" ? "-restart" : "");
    history.replaceState(null, "", hash);
    setTab(index);
    chooseMode(variant);
    say("");
    show(undefined);
    setPrepared(undefined);
    toggleReport(false);
    setCopied("");
    setLast(index === 1 ? sizes[0] : "通常PNG");
    window.scrollTo(0, 0);
  }
  async function task(fn: () => Promise<void>, key?: Check) {
    if (busy) return;
    setBusy(true);
    say("");
    setCopied("");
    try {
      await fn();
    } catch (e) {
      const reason = String(e);
      if (key) {
        record(key, {
          auto: "失敗　" + reason,
          verified: false,
          manual: undefined,
        });
        document.querySelector(".answer")?.scrollIntoView({ block: "center" });
      } else say("失敗　" + reason);
    } finally {
      setBusy(false);
      setPending("");
    }
  }
  async function png(name: Check) {
    setLast(name);
    show(undefined);
    setPending("PNGを生成中…");
    record(name, { auto: "生成開始・完了未確認" }, true);
    await new Promise((resolve) => setTimeout(resolve, 40));
    const time = performance.now();
    try {
      const { file, actual } = await makePNG(work.scene, img, name);
      const elapsed = Math.round(performance.now() - time);
      show({ file, url: URL.createObjectURL(file) });
      record(name, {
        auto:
          "生成成功　" +
          actual +
          " px　" +
          elapsed +
          " ms　" +
          bytes(file) +
          "　" +
          file.name,
        verified: true,
      });
    } catch (e) {
      record(name, {
        auto:
          "生成失敗　" +
          Math.round(performance.now() - time) +
          " ms　" +
          String(e),
        verified: false,
      });
    }
  }
  async function store() {
    if (missing) throw Error("編集画面で書体を再導入してください");
    const digest = await fingerprint(work, true),
      time = now();
    const method = await save(work, { digest, time, mode });
    const committed = await readTrial(mode);
    if (
      committed.stamp.digest !== digest ||
      (await fingerprint(committed.work, true)) !== digest
    )
      throw Error("書き込み後の照合で不一致を検出しました");
    record(
      mode,
      {
        saved: "保存済み　" + time + "　" + method + "\n" + summary(work.scene),
        digest,
        auto: "書き込み完了・復元は未確認",
      },
      true,
    );
  }
  async function restore() {
    const { work: next, stamp } = await readTrial(mode);
    await verifyRefs(next);
    const digest = await fingerprint(next, true);
    if (digest !== stamp.digest || (row?.digest && row.digest !== digest))
      throw Error("保存時の設定または素材と不一致です");
    await applyAndVerify(next, digest, true);
    record(
      mode,
      {
        auto: "復元完了　保存時と設定・画像・書体が一致",
        saved:
          "保存済み　" +
          stamp.time +
          "　" +
          stamp.method +
          "\n" +
          summary(next.scene),
        verified: true,
        digest,
        manual: undefined,
      },
      true,
    );
  }
  async function prepare() {
    setPrepared(undefined);
    const digest = await fingerprint(work, false);
    const isZip = fmt === "ZIP";
    const file = new File(
      [isZip ? await pack(work) : JSON.stringify(work.scene)],
      "studio-test." + fmt.toLowerCase(),
      { type: isZip ? "application/zip" : "application/json" },
    );
    setPrepared(file);
    record(
      fmt,
      {
        digest,
        saved: "出力済み　" + file.name + "　" + bytes(file),
        auto: "ファイル生成完了・読み込みは未確認",
      },
      true,
    );
    download(file, file.name);
  }
  async function importFile(f: File) {
    if (!f.name.toLowerCase().endsWith("." + fmt.toLowerCase()))
      throw Error(fmt + "ファイルを選択してください");
    const next = await unpack(f, work);
    await verifyRefs(next);
    const digest = await fingerprint(next, false);
    const same = digest === row?.digest;
    if (row?.digest && !same)
      throw Error(
        "直前の出力と設定または参照画像が一致しません。正しいファイルを選んでください。",
      );
    await applyAndVerify(next, digest, false);
    const missingFont = next.scene.font && !next.font;
    record(fmt, {
      auto:
        "読込完了　画像参照 2/2 有効。" +
        (same
          ? "画像・本文・効果・設定は出力時と一致。"
          : "比較元がないため一致は未確認。") +
        (missingFont ? "書体は未同梱。再導入が必要です。" : ""),
      verified: same,
      manual: undefined,
    });
  }
  async function change() {
    await apply({ ...work, scene: trialScene(work.scene) });
    say("作品の位置・回転・不透明度・フェード・粒子を変更しました。");
  }
  async function clear() {
    if (
      !window.confirm(
        "試験専用の保存2枠・記録と、現在の編集中の状態を初期化します。通常の「保存」枠とダウンロード済みファイルは残ります。",
      )
    )
      return;
    await Promise.all(modes.map(clearTrial));
    await apply(original);
    reset();
    setPrepared(undefined);
    show(undefined);
    toggleReport(false);
    say("試験データを初期化しました。");
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(report);
      setCopied("結果をコピーしました。");
    } catch {
      toggleReport(true);
      setCopied("下の結果を長押ししてコピーしてください。");
    }
  }
  const auto = (
    <div
      className={"answer " + (row?.auto?.includes("失敗") ? "error" : "")}
      aria-live="polite"
    >
      <b>自動判定　{id}</b>
      {row?.time && <small className="stamp">記録　{row.time}</small>}
      {row?.saved && <p>{row.saved}</p>}
      <p>{pending || row?.auto || "未実施"}</p>
    </div>
  );
  const manual = (
    <div className="manual">
      <b>本人確認　{row?.manual || "未確認"}</b>
      <p>
        {tab < 2
          ? "写真またはファイルを開き、保存された画像を確認してください。"
          : tab === 2
            ? "実際に" +
              (mode === "再読み込み"
                ? "ページを再読み込み"
                : "Safariを閉じて再起動") +
              "してから、元の見た目に戻ったか確認してください。"
            : "ファイルから復元した画像・文章・エフェクトを見比べてください。"}
      </p>
      <div className="actions">
        {[tab < 2 ? "保存を確認" : "復元を確認", "問題あり", "未確認"].map(
          (s, i) => (
            <button
              key={s}
              disabled={i === 0 && !row?.verified}
              onClick={() => record(id, { manual: s })}
            >
              {s}
            </button>
          ),
        )}
      </div>
    </div>
  );
  const variant = (
    <div className="actions">
      {modes.map((v) => (
        <button
          key={v}
          aria-pressed={v === mode}
          onClick={() => switchTab(2, v)}
        >
          {v === "再読み込み" ? "C1　再読み込み" : "C2　Safari再起動"}
        </button>
      ))}
    </div>
  );
  return (
    <div className="device">
      <div className="deviceTop">
        <button disabled={busy} onClick={close}>
          ‹ 編集に戻る
        </button>
        <h1>保存・出力テスト</h1>
      </div>
      <nav aria-label="試験項目">
        {tabs.map((v, i) => (
          <button
            key={v}
            disabled={busy}
            aria-pressed={tab === i}
            onClick={() => switchTab(i)}
          >
            <small>{letter[i]}</small>
            {v}
          </button>
        ))}
      </nav>
      <div className="sheet">
        <fieldset disabled={busy}>
          {tab < 2 && (
            <>
              <h2>
                {tab === 0 ? "A　PNGを保存する" : "B　高解像度で書き出す"}
              </h2>
              <p>
                {tab === 0
                  ? "① 種類を選ぶ　② 生成画像を保存　③ 保存先で確認"
                  : "小さい順に1枚ずつ試します。長尺は上下に余白が入ります。処理が重いときは中止してください。"}
              </p>
              {missing && (
                <strong>
                  書体がありません。編集画面で再導入するか「標準」を選択してください。
                </strong>
              )}
              <div className="actions">
                {(tab === 0 ? ["通常PNG", "透過PNG"] : sizes).map((name) => (
                  <button
                    key={name}
                    disabled={missing}
                    className="primary"
                    onClick={() => task(() => png(name))}
                  >
                    {name + (tab === 0 ? "を生成" : " px")}
                  </button>
                ))}
              </div>
              {auto}
              {preview && (
                <div className="generated" key={preview.url}>
                  <Finished
                    pages={[preview.file]}
                    existingURL={preview.url}
                    back="試験に戻る"
                  />
                  <img
                    alt="生成したPNG"
                    src={preview.url}
                    onError={() =>
                      say(
                        "プレビューの表示に失敗しました。ファイルを開いて確認してください。",
                      )
                    }
                  />
                  <div className="actions">
                    <button
                      className="primary"
                      onClick={() => {
                        download(preview.file, preview.file.name);
                        say(
                          "ダウンロードを要求しました。「ファイル」で確認してください。",
                        );
                      }}
                    >
                      ダウンロード
                    </button>
                    {canShare(preview.file) && (
                      <button
                        onClick={() =>
                          task(async () => {
                            try {
                              await navigator.share({ files: [preview.file] });
                              say(
                                "共有画面を閉じました。実際の保存先を確認してください。",
                              );
                            } catch (e) {
                              say(
                                e instanceof DOMException &&
                                  e.name === "AbortError"
                                  ? "共有をキャンセルしました。"
                                  : String(e),
                              );
                            }
                          })
                        }
                      >
                        共有
                      </button>
                    )}
                  </div>
                  <p>
                    {canShare(preview.file)
                      ? "「共有」から「画像を保存」または「ファイルに保存」を選びます。"
                      : "ファイル共有非対応です。"}
                    画像を長押しして写真に保存するか、「ダウンロード」後に「ファイル」→「ダウンロード」を確認します。市松模様は透過部分です。
                  </p>
                </div>
              )}
              {tab === 1 && (
                <details open>
                  <summary>サイズ別の記録</summary>
                  {sizes.map((size) => (
                    <p key={size}>
                      <b>{size}</b>　{data[size]?.auto || "未実施"}
                    </p>
                  ))}
                </details>
              )}
            </>
          )}
          {tab === 2 && (
            <>
              <h2>C　端末に保存して復元</h2>
              {variant}
              <p>IndexedDBに保存します。C1・C2と通常の保存枠は別々です。</p>
              <h3>1　編集して保存</h3>
              <p>
                「編集に戻る」で調整するか、下の変更ボタンで位置・回転・フェード・粒子をまとめて変えます。
              </p>
              <Snapshot work={work} img={img} />
              <div className="actions">
                <button onClick={() => task(change)}>試験用に変更</button>
                <button className="primary" onClick={() => task(store, mode)}>
                  編集状態を保存
                </button>
              </div>
              {auto}
              <h3>
                2　
                {mode === "再読み込み"
                  ? "ページを再読み込み"
                  : "Safariを閉じて開き直す"}
              </h3>
              {mode === "再読み込み" ? (
                <button
                  disabled={!row?.saved}
                  onClick={() => location.reload()}
                >
                  このページを再読み込み
                </button>
              ) : (
                <p>
                  保存済み表示を確認し、アプリスイッチャーでSafariを閉じます。Safariを開き、同じURLの「保存・出力テスト」→
                  C → C2 に戻ります。
                </p>
              )}
              <h3>3　保存前の状態と比較</h3>
              <button className="primary" onClick={() => task(restore, mode)}>
                保存状態を復元
              </button>
              <p>
                上の作品と自動判定を確認します。Safariを閉じたかどうかは自動判定しません。
              </p>
            </>
          )}
          {tab === 3 && (
            <>
              <h2>D　ファイルを往復する</h2>
              <div className="actions">
                {types.map((v) => (
                  <button
                    key={v}
                    aria-pressed={fmt === v}
                    onClick={() => {
                      setFmt(v);
                      setPrepared(undefined);
                      say("");
                    }}
                  >
                    {v + "試験"}
                  </button>
                ))}
              </div>
              <p>
                {fmt === "JSON"
                  ? "JSONは設定・本文・効果と画像の参照IDを保存します。画像は現在の素材を使います。画像・書体ファイルは含みません。"
                  : "ZIPは設定・本文・効果と元のPNGを保存します。書体ファイルは含みません。"}
              </p>
              <p>
                どちらも編集履歴と試験記録は含みません。書体が欠けた場合は編集画面で再導入してください。
              </p>
              <h3>1　出力して「ファイル」に保存</h3>
              <div className="actions">
                <button className="primary" onClick={() => task(prepare, fmt)}>
                  {fmt}出力
                </button>
                {prepared && (
                  <button onClick={() => download(prepared, prepared.name)}>
                    再ダウンロード
                  </button>
                )}
              </div>
              {prepared && (
                <p>
                  {prepared.name}{" "}
                  を出力しました。「ファイル」→「ダウンロード」で見つからない場合は「再ダウンロード」をタップしてください。
                </p>
              )}
              <h3>2　見た目を変えて読み戻す</h3>
              <p>
                変更後、先ほど保存した自作の{fmt}
                を選んでください。読み込みで現在の編集内容が置き換わります。
              </p>
              <div className="actions">
                <button onClick={() => task(change)}>試験用に変更</button>
                <label className="picker">
                  {fmt}読み込み
                  <input
                    type="file"
                    accept={
                      fmt === "JSON"
                        ? ".json,application/json"
                        : ".zip,application/zip"
                    }
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = "";
                      if (file) task(() => importFile(file), fmt);
                    }}
                  />
                </label>
              </div>
              <Snapshot work={work} img={img} />
              {auto}
            </>
          )}
          {message && (
            <p role="status" className="feedback">
              {message}
            </p>
          )}
          {manual}
        </fieldset>
        <div className="tools">
          <button className="primary" onClick={copy} disabled={busy}>
            試験結果をコピー
          </button>
          <button onClick={() => toggleReport(!showReport)}>
            {showReport ? "閉じる" : "結果一覧"}
          </button>
          {copied && <p role="status">{copied}</p>}
          {showReport && (
            <textarea
              aria-label="試験結果"
              readOnly
              value={report}
              onFocus={(e) => e.currentTarget.select()}
            />
          )}
          {temporary && (
            <strong>
              試験記録を保持できません。再読み込み前にコピーしてください。
            </strong>
          )}
          <button className="clear" disabled={busy} onClick={() => task(clear)}>
            試験データを初期化
          </button>
        </div>
      </div>
    </div>
  );
}
