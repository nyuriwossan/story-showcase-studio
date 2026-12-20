import { useState, useEffect } from "react";
import {
  Plus,
  Palette,
  LayoutGrid,
  FolderOpen,
  ChevronRight,
} from "lucide-react";
import { blank, initialState } from "./model";
import { Studio } from "./studio";
import { restore, importWork } from "./storage";
import { sample } from "./sample";
import { snapshot } from "./vault";
import { Workshop } from "./design/Workshop";
import { Modal } from "./Dialogs";
import { restoreCatalog } from "./type/fonts";
export function Welcome({ enter }: { enter: (a: Studio) => void }) {
  const [a] = useState(
    () =>
      new Studio({
        session: initialState(blank("新しい作品")),
        lib: new Map(),
        revision: 0,
      }),
  );
  const [mode, set] = useState<number | null>(null),
    [busy, wait] = useState(false),
    [msg, error] = useState("");
  const [items, list] = useState<{ id: string; name: string }[]>([]);
  useEffect(() => {
    void restoreCatalog().catch(() => {});
    void snapshot()
      .then(({ data }) =>
        list(
          data.works
            .filter(
              (w) =>
                !data.info.some(([id, i]) => id === w.projectId && i.trash),
            )
            .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
            .map((w) => ({ id: w.projectId, name: w.snapshot.name })),
        ),
      )
      .catch((e) => error(String(e)));
  }, []);
  async function open(id: string | File | null) {
    if (busy) return;
    wait(true);
    error("");
    if (
      await a.change(() =>
        id === null
          ? import.meta.env.MODE === "release"
            ? Promise.reject(new Error("作品を選択してください"))
            : sample()
          : typeof id === "string"
            ? restore(id)
            : importWork(id),
      )
    )
      enter(a);
    else {
      error(a.warning || a.error);
      wait(false);
    }
  }
  const recent = (n?: number) =>
    items.slice(0, n).map((w) => (
      <button key={w.id} disabled={busy} onClick={() => open(w.id)}>
        {w.name}
        <ChevronRight />
      </button>
    ));
  const close = () => (a.revision ? enter(a) : set(null));
  return (
    <main className="welcome">
      <section>
        <div className="welcomeLogo">
          <img
            src={import.meta.env.BASE_URL + "icon-192.png"}
            alt=""
            width={64}
            height={64}
            style={{ borderRadius: 16 }}
          />
        </div>
        <h1>作品紹介画像工房</h1>
        <small>STORY SHOWCASE STUDIO</small>
        <p>どこから始めますか？</p>
        <div className="welcomeMenu">
          {[Plus, Palette, LayoutGrid, FolderOpen].map((Icon, i) => (
            <button
              key={i}
              className={i === 0 ? "primary" : ""}
              onClick={() => set([0, 3, 1, 4][i])}
            >
              <Icon />
              <span>
                {
                  [
                    "新規作成",
                    "掲載先向け制作",
                    "テンプレートから作成",
                    "保存した作品を開く",
                  ][i]
                }
                {i === 1 && <small>ZETA など</small>}
              </span>
              <ChevronRight />
            </button>
          ))}
        </div>
        {items.length > 0 && (
          <>
            <h2>最近の作品</h2>
            {recent(4)}
          </>
        )}
        <p>作品はこの端末のブラウザーに保存されます。</p>
        {mode !== null && mode !== 4 && (
          <Workshop initial={mode} a={a} edit={false} close={close} />
        )}
        {mode === 4 && (
          <Modal
            title="保存した作品を開く"
            close={() => {
              if (!busy) set(null);
            }}
          >
            <div className="modalBody">
              {items.length ? (
                recent()
              ) : (
                <p>このブラウザーにはまだ作品がありません。</p>
              )}
              <label>
                作品ファイルを読み込む（ZIP）
                <input
                  type="file"
                  accept=".zip"
                  disabled={busy}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void open(f);
                    e.target.value = "";
                  }}
                />
              </label>
              <p>
                全データの復元は作品を開いた後、ファイル →
                バックアップから復元へ。
              </p>
              {import.meta.env.MODE !== "release" && (
                <button disabled={busy} onClick={() => open(null)}>
                  操作見本を開く
                </button>
              )}
              <p role="status">{busy ? "開いています…" : msg}</p>
            </div>
          </Modal>
        )}
        {mode !== 4 && msg && <p role="alert">{msg}</p>}
      </section>
    </main>
  );
}
