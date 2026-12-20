import { Workshop } from "./design/Workshop";
import { FilePlus2, Palette } from "lucide-react";
import { TypeBar } from "./type/Compare";
import { TrialBar } from "./Trial";
import { restoreCatalog, prepareFonts, holdFonts } from "./type/fonts";
import { roots, descendants } from "./model";
import { createRoot } from "react-dom/client";
import {
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  BookOpenText,
  Check,
  CloudOff,
  Download,
  FolderOpen,
  Layers,
  Plus,
  Redo2,
  Save,
  SlidersHorizontal,
  Undo2,
  X,
  FileStack,
} from "lucide-react";
import { Welcome } from "./Welcome";
import { restore } from "./storage";

import { Studio } from "./studio";
import { Board } from "./Board";
import { Pages, LayersPane, Inspector, Add } from "./Panels";
import { Preview, Export, Files } from "./Dialogs";
import { TextField, IconButton } from "./ui";
import { useViewport } from "../Adjust";
import "./studio.css";

const tabs = [
  ["追加", Plus],
  ["レイヤー", Layers],
  ["編集", SlidersHorizontal],
  ["ページ", FileStack],
] as const;
import { Desk } from "./Desk";
import { prefKey } from "./vault";
function Editor({ a }: { a: Studio }) {
  const [detail, setDetail] = useState(() => {
    try {
      return localStorage.getItem(prefKey("detail")) === "1";
    } catch {
      return false;
    }
  });
  const [remind, hide] = useState(() => {
    try {
      return (
        localStorage.getItem(prefKey("mute")) !== "1" &&
        Date.now() -
          Date.parse(localStorage.getItem(prefKey("backup")) ?? "1970-01-01") >
          7 * 86400000
      );
    } catch {
      return false;
    }
  });
  const [section, open] = useState("");
  useSyncExternalStore(a.subscribe, a.snapshot);
  useViewport();
  useEffect(() => {
    window.addEventListener("sss-fonts", a.notify);
    void restoreCatalog().catch(a.fail);
    return () => window.removeEventListener("sss-fonts", a.notify);
  }, [a]);
  useEffect(() => {
    const release = holdFonts(descendants(roots(a.page)));
    void prepareFonts(descendants(roots(a.page)))
      .then((list) => {
        if (list.length && list.some((m) => m.includes("失敗")))
          a.fail(list[0]);
      })
      .catch(a.fail);
    return release;
  }, [a.page]);
  const [tab, setTab] = useState(2),
    [level, setLevel] = useState(1);
  const [modal, show] = useState<
    "new" | "design" | "files" | "export" | "preview" | null
  >(null);
  const close = () => show(null);
  const panel = useRef<HTMLDivElement>(null);
  const offsets = useRef([0, 0, 0, 0]),
    last = useRef(0);
  const [right, hand] = useState(() => {
    try {
      return (
        localStorage.getItem("sss:v9:" + import.meta.env.MODE + ":right") ===
        "1"
      );
    } catch {
      return false;
    }
  });
  const previousHeight = useRef(1);
  function height(next: number) {
    if (level) offsets.current[tab] = panel.current?.scrollTop ?? 0;
    if (next) previousHeight.current = next;
    setLevel(next);
  }
  function switchTo(i: number) {
    if (!level && i === tab) {
      setLevel(previousHeight.current);
      return;
    }
    if (i !== tab) {
      if (level) offsets.current[tab] = panel.current?.scrollTop ?? 0;
      last.current = tab;
    }
    if (!level && (a.trial || a.typeTrial)) {
      setTab(i);
      setLevel(previousHeight.current);
      return;
    }
    if (a.trial || a.typeTrial) {
      a.typeTrial = null;
      a.trial = null;
      a.notify();
    }
    setTab(i);
    if (!level) setLevel(previousHeight.current);
  }
  useLayoutEffect(() => {
    if (level && panel.current) panel.current.scrollTop = offsets.current[tab];
  }, [tab, level]);
  useEffect(() => {
    const jump = () => {
      offsets.current[2] = 0;
      switchTo(2);
      requestAnimationFrame(() => {
        if (panel.current) panel.current.scrollTop = 0;
        document.querySelector<HTMLElement>(".inspect .warningFocus")?.focus();
      });
    };
    window.addEventListener("sss-inspect", jump);
    return () => window.removeEventListener("sss-inspect", jump);
  });
  const props = { a, done: () => switchTo(2) };
  useEffect(() => {
    const flush = () => {
      const el = document.activeElement;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)
        el.blur();
      if (a.dirty) a.save();
    };
    const hidden = () => {
      if (document.hidden) flush();
    };
    window.addEventListener("keydown", a.shortcut);
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", hidden);
    function paste(e: ClipboardEvent) {
      if (
        document.querySelector("dialog[open]") ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return;
      const files = Array.from(e.clipboardData?.files ?? []).filter((f) =>
        f.type.startsWith("image/"),
      );
      if (files.length) {
        e.preventDefault();
        void a.addImages(files);
        setTab(2);
        setLevel(1);
      }
    }
    window.addEventListener("paste", paste);
    a.start();
    return () => {
      window.removeEventListener("paste", paste);
      window.removeEventListener("keydown", a.shortcut);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", hidden);
    };
  }, [a]);
  return (
    <div
      className={"app tab" + tab + (a.trial || a.typeTrial ? " comparing" : "")}
      data-detail={detail}
      data-level={level}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        if (!modal) {
          void a.addImages(Array.from(e.dataTransfer.files));
          switchTo(2);
        }
      }}
    >
      <header className="top">
        <div className="brand">
          <div>
            <BookOpenText size={25} />
          </div>
          <div>
            作品紹介画像工房<small>STORY SHOWCASE STUDIO</small>
          </div>
        </div>
        <button
          className="startWork"
          aria-label="新規作品作成"
          title="新規作品作成"
          onClick={() => show("new")}
        >
          <FilePlus2 />
          <span>新規作成</span>
        </button>
        <button
          className="designWork"
          aria-label="テーマ・レイアウト"
          title="テーマ・レイアウト"
          onClick={() => show("design")}
        >
          <Palette />
          <span>デザイン</span>
        </button>
        <button
          className="fileOpen"
          onClick={() => show("files")}
          aria-label="作品と保存"
        >
          <FolderOpen />
          <span>ファイル</span>
        </button>
        <div className="projectName">
          <TextField
            label="作品名"
            key={a.p.id}
            value={a.p.name}
            commit={(name) =>
              a.edit((s) => (s.project.name = name.trim() || "無題の作品"))
            }
          />
        </div>
        <button
          className={"saveState" + (a.error ? " bad" : "")}
          onClick={() => a.save(true)}
          aria-label="手動保存"
          title={"手動保存 · " + a.status}
        >
          {a.error ? <CloudOff /> : a.dirty ? <Save /> : <Check />}
          <span>{a.status}</span>
        </button>
        <div className="history">
          <IconButton
            icon={Undo2}
            name="元に戻す"
            disabled={!a.past.length}
            onClick={() => a.travel(true)}
          />
          <IconButton
            icon={Redo2}
            name="やり直す"
            disabled={!a.future.length}
            onClick={() => a.travel(false)}
          />
        </div>
        <button
          className="hand"
          aria-label="戻るボタンの左右切替"
          onClick={() => {
            hand(!right);
            try {
              localStorage.setItem(
                "sss:v9:" + import.meta.env.MODE + ":right",
                right ? "0" : "1",
              );
            } catch {}
          }}
        >
          {right ? "右手" : "左手"}
        </button>{" "}
        <button className="primary export" onClick={() => show("export")}>
          <Download />
          書き出し
        </button>
      </header>
      {(a.warning || a.error) && (
        <div role="alert" className="errorLine">
          {a.error || a.warning}
          {a.error ? (
            <button onClick={() => a.save()}>再試行</button>
          ) : (
            <IconButton
              name="警告を閉じる"
              icon={X}
              onClick={() => {
                a.warning = "";
                a.notify();
              }}
            />
          )}
        </div>
      )}
      <div className="workspace">
        <Board
          level={level}
          height={height}
          restoreHeight={previousHeight.current}
          right={right}
          a={a}
          preview={() => show("preview")}
        />
        <div className="deck">
          <TrialBar {...props} />
          <TypeBar a={a} />
          <div className={"tabbar" + (right ? " reverse" : "")}>
            <button
              aria-label="戻る"
              onClick={() => {
                if (a.trial || a.typeTrial) {
                  a.typeTrial = null;
                  a.trial = null;
                  a.notify();
                } else switchTo(last.current);
              }}
            >
              ←<span>戻る</span>
            </button>{" "}
            <div className="history">
              <IconButton
                icon={Undo2}
                name="元に戻す"
                disabled={!a.past.length}
                onClick={() => a.travel(true)}
              />
              <IconButton
                icon={Redo2}
                name="やり直す"
                disabled={!a.future.length}
                onClick={() => a.travel(false)}
              />
            </div>
            {tabs.map(([title, Icon], i) => (
              <button
                key={title}
                aria-pressed={i === tab}
                onClick={() => switchTo(i)}
              >
                <Icon />
                {title}
              </button>
            ))}
          </div>
          <div className="panels" id="workspacePanels" ref={panel}>
            <aside className="left">
              <Add {...props} />
              <div className="pagePart">
                <Pages
                  {...props}
                  publish={() => {
                    show("files");
                    open("ページ");
                  }}
                />
              </div>
              {remind && (
                <button
                  className="wide"
                  onClick={() => {
                    hide(false);
                    show("files");
                    open("バックアップ");
                  }}
                >
                  端末外にもバックアップを保存 ↗
                </button>
              )}
              {import.meta.env.MODE === "staging" && (
                <small className="staging">Phase 9　掲載・検証版</small>
              )}
            </aside>
            <aside className="right">
              <LayersPane {...props} />
              <Inspector
                {...props}
                detail={detail}
                toggle={() => {
                  setDetail(!detail);
                  try {
                    localStorage.setItem(prefKey("detail"), detail ? "0" : "1");
                  } catch (e) {
                    a.fail(e);
                  }
                }}
              />
            </aside>
          </div>
        </div>
      </div>
      {(modal === "new" || modal === "design") && (
        <Workshop edit={modal === "design"} a={a} close={close} />
      )}
      {section && (
        <Desk
          a={a}
          initial={section}
          close={() => {
            open("");
            close();
          }}
        />
      )}
      {!section && modal === "files" && (
        <Files open={open} a={a} close={close} />
      )}
      {modal === "preview" && <Preview a={a} close={close} />}
      {!section && modal === "export" && (
        <Export open={open} a={a} close={close} />
      )}
    </div>
  );
}
const root = createRoot(document.getElementById("root")!);
async function boot() {
  try {
    const data = await restore();
    root.render(
      data ? (
        <Editor a={new Studio(data)} />
      ) : (
        <Welcome enter={(a) => root.render(<Editor a={a} />)} />
      ),
    );
  } catch (e) {
    root.render(
      <div className="boot">
        <h2>作品を開けませんでした</h2>
        <p>{String(e)}</p>
        <p>
          保存内容は上書きしていません。Safariのサイトデータ設定と空き容量を確認してください。
        </p>
        <button onClick={() => location.reload()}>再試行</button>
      </div>,
    );
  }
}
root.render(
  <div className="boot">
    <BookOpenText /> 作品を開いています…
  </div>,
);
void boot();

if (
  ["staging", "release"].includes(import.meta.env.MODE) &&
  "serviceWorker" in navigator
) {
  navigator.serviceWorker
    .register("./sw.js", { scope: "./", updateViaCache: "none" })
    .catch(() => console.warn("オフライン準備ができませんでした"));
}
