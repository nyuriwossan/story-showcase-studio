import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  Download,
  FilePlus2,
  FolderOpen,
  Save,
  X,
  Archive,
  Image as Photo,
  Upload,
  History,
} from "lucide-react";
import { Finished } from "../Finished";
import { prepareFonts } from "./type/fonts";
import { layout, descendants, roots, type Version } from "./model";
import { archive, json, listWorks } from "./storage";
import { download } from "../io";
import { sizing, fits, type Fit } from "./photo/settings";
import { OutputInfo } from "./photo/Info";
import { exportPNG } from "./render";
import { Picture } from "./Board";
import type { Studio } from "./studio";
import { IconButton } from "./ui";
type Props = { a: Studio; close: () => void };
export function Modal({
  title,
  children,
  close,
  full = false,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  full?: boolean;
}) {
  const r = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const el = r.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      className={"modal" + (full ? " preview" : "")}
      onCancel={(e) => {
        e.stopPropagation();
        close();
      }}
      ref={r}
    >
      <div className="mhead">
        {full && (
          <button onClick={close}>
            <ArrowLeft />
            編集画面に戻る
          </button>
        )}
        <h2>{title}</h2>
        {!full && <IconButton name="閉じる" icon={X} onClick={close} />}
      </div>
      {children}
    </dialog>
  );
}
export function Preview({ a, close }: Props) {
  return (
    <Modal title="完成プレビュー" close={close} full>
      <div className="previewBox">
        <Picture a={a} page={a.page} limit={4096} />
      </div>
    </Modal>
  );
}
export function Export({
  a,
  close,
  open,
}: Props & { open: (tab: string) => void }) {
  const [pageId, selectPage] = useState(a.page.id);
  const page = a.p.pages.find((p) => p.id === pageId)!,
    size = layout(page);
  const [w, width] = useState(String(page.width)),
    [h, height] = useState(String(size.height)),
    [alpha, trans] = useState(false),
    [file, result] = useState<File>(),
    [working, work] = useState(false),
    [err, error] = useState("");
  useEffect(() => {
    void prepareFonts(descendants(roots(page))).catch(a.fail);
  }, [page]);
  const [fit, setFit] = useState<Fit>("比率を維持");
  const target = sizing(+w, +h, page.width, size.height, fit);
  const dimensions = [
    page.width + "×" + size.height,
    "1080×1920",
    "1440×2560",
    "2160×3840",
    "1080×6000",
  ];
  const valid =
    Number.isInteger(+w) &&
    +w > 0 &&
    Number.isInteger(+h) &&
    +h > 0 &&
    +w * +h <= 16777216 &&
    Math.max(+w, +h) <= 16384;
  async function create() {
    work(true);
    result(undefined);
    error("");
    try {
      result(
        await exportPNG(a.p, page, a.lib, +w, +h, alpha, fit, (issues) =>
          confirm(
            issues.slice(0, 8).join("\n") +
              "\n代替表示・枠外の内容を確認し、このまま出力しますか？",
          ),
        ),
      );
    } catch (e) {
      error(String(e));
    } finally {
      work(false);
    }
  }
  return (
    <Modal title="画像を書き出す" close={close}>
      <div className="modalBody">
        <button className="wide primary" onClick={() => open("出力")}>
          作品管理 ・ AIチャット掲載 ・ 一括出力
        </button>
        <fieldset
          disabled={working}
          onChange={() => {
            result(undefined);
            error("");
          }}
        >
          <label>
            ページ
            <select
              aria-label="画像を出力するページ"
              value={page.id}
              onChange={(e) => {
                const next = a.p.pages.find((p) => p.id === e.target.value)!;
                selectPage(next.id);
                width(String(next.width));
                height(String(layout(next).height));
              }}
            >
              {a.p.pages.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <div className="exportPreview">
            <Picture
              width={valid ? target.width : undefined}
              fit={fit}
              height={valid ? target.height : undefined}
              a={a}
              page={page}
              alpha={alpha || page.transparent}
              limit={900}
            />
          </div>
          <label>
            出力サイズ
            <select
              aria-label="出力サイズ"
              value={dimensions.includes(w + "×" + h) ? w + "×" + h : "custom"}
              onChange={(e) => {
                const [x, y] = e.target.value.split("×");
                width(x);
                height(y);
              }}
            >
              {[...new Set(dimensions)].map((v, i) => (
                <option key={v} value={v}>
                  {!i ? "原寸　" : ""}
                  {v} px
                </option>
              ))}
              <option value="custom" disabled>
                カスタム
              </option>
            </select>
          </label>
          <div className="bands">
            {[1, 2, 3].map((k) => (
              <button
                key={k}
                aria-pressed={+w === page.width * k && +h === size.height * k}
                onClick={() => {
                  result(undefined);
                  error("");
                  width(String(page.width * k));
                  height(String(size.height * k));
                }}
              >
                {k}倍
              </button>
            ))}
          </div>
          <div className="line">
            <label>
              幅
              <input
                aria-label="出力幅"
                type="number"
                value={w}
                onChange={(e) => width(e.target.value)}
              />
            </label>
            ×
            <label>
              高さ
              <input
                aria-label="出力高"
                type="number"
                value={h}
                onChange={(e) => height(e.target.value)}
              />
            </label>
          </div>
          <label>
            縦横比
            <select
              aria-label="縦横比"
              value={fit}
              onChange={(e) => setFit(e.target.value as Fit)}
            >
              {fits.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
          {valid && (
            <>
              <strong>
                実際の出力　{target.width} × {target.height} px
              </strong>
              <OutputInfo a={a} page={page} sx={target.sx} sy={target.sy} />
            </>
          )}
          {!valid ? (
            <p role="alert">
              各辺1〜16,384pxの整数、合計16,777,216画素以内で指定してください。
            </p>
          ) : (
            Math.abs(+w / +h - page.width / size.height) > 0.001 && (
              <p className="caution">
                {fit === "伸縮"
                  ? "作品が指定サイズに伸縮します。"
                  : fit === "比率を維持"
                    ? "指定範囲に収まるように出力寸法を調整します。"
                    : fit === "切り抜き"
                      ? "中央を基準に枠外を切り抜きます。"
                      : "上下または左右に余白を追加します。"}
              </p>
            )
          )}
          <label>
            背景を透過する
            <input
              type="checkbox"
              checked={alpha || !!page.transparent}
              disabled={!!page.transparent}
              onChange={() => trans(!alpha)}
            />
          </label>
          {(alpha || page.transparent) && (
            <p>
              ページの背景色だけを除きます。全面にある画像も透過したい場合は、画像レイヤーを非表示にしてください。
            </p>
          )}
          <button className="primary wide" disabled={!valid} onClick={create}>
            <Photo />
            {working ? "生成中…" : alpha ? "透過PNGを生成" : "PNGを生成"}
          </button>
        </fieldset>
        {err && <p role="alert">{err}</p>}
        {file && (
          <div className="result">
            <Finished pages={[file]} back="出力に戻る" />
            <p>
              {file.name}　{target.width} × {target.height}px　
              {file.size.toLocaleString()} バイト
            </p>
            <button className="wide" onClick={() => download(file, file.name)}>
              <Download />
              ダウンロード
            </button>
            <p>
              「完成画像を表示」から長押し保存、対応端末では共有もできます。
            </p>
          </div>
        )}
        <button className="wide" onClick={close}>
          <ArrowLeft />
          編集画面に戻る
        </button>
      </div>
    </Modal>
  );
}

export function Files({
  a,
  close,
  open,
}: Props & { open: (tab: string) => void }) {
  const [preset, setPreset] = useState("800×1120");
  const source = useRef<HTMLInputElement>(null);
  const ref = useRef<HTMLInputElement>(null);
  const [works, list] = useState<Version[]>([]),
    [message, say] = useState(""),
    [zip, setZip] = useState<Blob>(),
    [busy, wait] = useState(false);
  async function refresh() {
    try {
      const { snapshot } = await import("./vault");
      const { data } = await snapshot();
      list(
        (await listWorks()).filter(
          (v) =>
            !data.info.some(([id, info]) => id === v.projectId && info.trash),
        ),
      );
    } catch (e) {
      say(String(e));
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  const ready = async (open: Promise<boolean>) => {
    if (await open) close();
    else say(a.warning || a.error);
  };
  async function saveZip() {
    wait(true);
    say("");
    try {
      const z = await archive(a.p, a.lib);
      setZip(z);
      download(z, "story.zip");
      say("ZIPを生成しました。ファイルの保存先を確認してください。");
    } catch (e) {
      say(String(e));
    } finally {
      wait(false);
    }
  }
  return (
    <Modal title="作品と保存" close={close}>
      <div className="modalBody">
        <button className="wide primary" onClick={() => open("ホーム")}>
          作品管理 ・ AIチャット掲載 ・ 一括出力
        </button>
        <p role="status">
          {import.meta.env.MODE === "staging" && "Phase 9 検証版　·　"}
          {a.error || a.status}
        </p>
        <fieldset disabled={a.busy || busy}>
          {import.meta.env.MODE === "staging" && (
            <p>
              <a href="./quality/final.html" target="_blank" rel="noreferrer">
                透過PNGを自動比較（150%・200%） ↗
              </a>
              <br />
              <a href="./quality/" target="_blank" rel="noreferrer">
                画質比較と保存ファイルの照合 ↗
              </a>
            </p>
          )}
          <h3>データ保存</h3>
          <p>
            後で編集するためのデータです。完成画像は「一括出力」または「画像を書き出す」から保存します。作品ファイル（ZIP）には画像原本を含みます。持ち込み書体は別端末で再導入してください。
          </p>
          <div className="fileGrid">
            <button
              onClick={async () => {
                await a.save(true);
                say(a.error || "手動保存した版を更新しました");
                await refresh();
              }}
            >
              <Save />
              作品を保存
            </button>
            <button
              onClick={() => (zip ? download(zip, "story.zip") : saveZip())}
            >
              <Archive />
              {busy
                ? "ZIP生成中…"
                : zip
                  ? "ZIP再ダウンロード"
                  : "作品ファイルを出力"}
            </button>
            <button onClick={() => open("バックアップ")}>
              全データをバックアップ
            </button>
          </div>
          <details>
            <summary>詳細設定 · 軽量データ（画像原本なし）</summary>
            <p>
              JSONは設定と画像参照のみです。画像はこの端末の保存済み原本を使います。
            </p>
            <button
              onClick={() => {
                const file = json(a.p);
                if (file.size > 5000000) {
                  say(
                    "5MBを超えるため読み戻せません。全データをバックアップしてください。",
                  );
                  return;
                }
                download(file, "story.json");
                if (a.dirty)
                  void a.save().then(() => {
                    if (a.error)
                      say("画像を保存できません。作品ZIPも出力してください。");
                  });
              }}
            >
              <Download />
              JSON出力
            </button>
          </details>
          {message && <p role="status">{message}</p>}
          <p>
            自動保存とは別に、作品ごとに手動保存した版を1つ残します。手動保存のたびにその版を更新します。
          </p>
          <p>
            作品ファイルは別作品として開きます。手動版・履歴も移す場合は全データをバックアップしてください。
          </p>
          {a.p.fonts?.length ? (
            <p>
              作品で使用した持ち込み書体　
              {a.p.fonts.map((f) => f.name).join("、")}（フォント追加で再導入）
            </p>
          ) : null}
          <h3>データ入力・読み込み</h3>
          <div className="fileGrid">
            <button onClick={() => open("ホーム")}>保存した作品を開く</button>
            <button
              onClick={() => {
                if (
                  confirm(
                    "直近の手動保存時に戻しますか？ 現在の自動保存分は置き換わります。",
                  )
                )
                  ready(a.open(a.p.id, true));
              }}
            >
              <History />
              手動版に戻す
            </button>
            <button onClick={() => ref.current?.click()}>
              <Upload />
              作品ファイルを読み込む
            </button>
            <input
              hidden
              ref={ref}
              type="file"
              accept=".zip,.json,application/json,application/zip"
              aria-label="作品を読み込む"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) ready(a.import(file));
              }}
            />
            <button onClick={() => open("バックアップ")}>
              バックアップから復元
            </button>
          </div>
          <details>
            <summary>サイズ・画像から新規作成</summary>
            <label>
              新規作品のサイズ
              <select
                aria-label="新規作品のサイズ"
                value={preset}
                onChange={(e) => setPreset(e.target.value)}
              >
                {[
                  "800×1120",
                  "1080×1920",
                  "1440×2560",
                  "2160×3840",
                  "1080×1080",
                  "1920×1080",
                  "1440×1080",
                  "1080×6000",
                ].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
            <input
              ref={source}
              aria-label="新規作品の元画像"
              hidden
              type="file"
              accept="image/png,image/webp,image/jpeg,image/gif"
              onChange={(e) => {
                const f = e.target.files?.[0];
                e.target.value = "";
                if (f) ready(a.create(undefined, undefined, f));
              }}
            />
            <button className="wide" onClick={() => source.current?.click()}>
              <Photo />
              画像と同じサイズで新規作成
            </button>
            <div className="fileGrid">
              <button
                onClick={() => {
                  const [w, h] = preset.split("×").map(Number);
                  ready(a.create(w, h));
                }}
              >
                <FilePlus2 />
                作品を新規作成
              </button>
            </div>
          </details>
          <h3>この端末の作品</h3>
          {works.map((w) => (
            <button
              className="workItem"
              key={w.projectId}
              disabled={w.projectId === a.p.id}
              onClick={() => ready(a.open(w.projectId))}
            >
              <FolderOpen />
              <span>
                {w.snapshot.name} {w.projectId === a.p.id ? "（編集中）" : ""}
                <small>
                  {new Date(w.updatedAt).toLocaleString("ja-JP")}　
                  {w.snapshot.pages.length}ページ
                </small>
              </span>
            </button>
          ))}
        </fieldset>
        <p>
          端末のサイトデータを消すと保存内容を失います。作品ZIPも保管してください。
        </p>
        {import.meta.env.MODE === "release" ? (
          <p>
            旧版の作品は元の環境で作品ファイル（ZIP）を出力し、こちらで読み込んでください。元の作品は保持してください。
          </p>
        ) : (
          <>
            {" "}
            <a
              href={
                import.meta.env.MODE === "staging" ? "../" : "./phase-0.html"
              }
              target="_blank"
              rel="noreferrer"
            >
              Phase 0 検証版を開く ↗
            </a>
            <p>
              Phase
              1・2からの移行は、旧版で作品ZIPを出力し、こちらの「読み込み」で開いてください。旧版の保存内容は変わりません。
            </p>
            <a
              href="https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-1/"
              target="_blank"
              rel="noreferrer"
            >
              Phase 1 承認版を開く ↗
            </a>
          </>
        )}
      </div>
    </Modal>
  );
}
