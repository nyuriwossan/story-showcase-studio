import { audition } from "../Trial";
import { useState, useRef, useEffect } from "react";
import { Shapes, Star, Trash2 } from "lucide-react";
import { uid, type Session, type Project } from "../model";
import { prepare } from "../storage";
import { type Studio } from "../studio";
import { IconButton } from "../ui";
import { catalog, presets } from "./catalog";
import { add, create, reuse, placeSet } from "./actions";
import { frame } from "../type/layout";
import { drawDecor } from "./draw";
import { parseSVG } from "./svg";
import "./style.css";
function Thumb({ id, theme }: { id: string; theme?: Project["theme"] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        obs.disconnect();
        const c = canvas.current!,
          g = c.getContext("2d")!,
          l = frame(create(id, theme));
        if (
          l.decor?.shape === "四角形" &&
          l.type === "decoration" &&
          !l.rich &&
          l.h > 500
        ) {
          l.w = 460;
          l.h = 300;
        }
        const k = Math.min(166 / l.w, 94 / l.h);
        g.fillStyle = theme ? "#bfcec8" : "#283747";
        g.fillRect(0, 0, c.width, c.height);
        g.save();
        g.translate(100, 62);
        g.scale(k, k);
        drawDecor(g, l, {} as Project, new Map());
        g.restore();
      },
      { rootMargin: "60px" },
    );
    obs.observe(canvas.current!);
    return () => obs.disconnect();
  }, [id, theme?.ink, theme?.background]);
  return <canvas ref={canvas} width={200} height={124} aria-hidden />;
}
const key = "story-showcase-studio:" + import.meta.env.MODE + ":v6b:decor:";
function get(kind: string): string[] {
  try {
    const a: unknown = JSON.parse(localStorage.getItem(key + kind) ?? "[]");
    return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
export function DecorGallery({ a, done }: { a: Studio; done: () => void }) {
  const [open, show] = useState(false),
    [category, set] = useState("飾り枠"),
    [term, search] = useState(""),
    [theme, toggle] = useState(false),
    [fav, favorite] = useState(() => get("fav")),
    [recent, remember] = useState(() => get("recent"));
  const file = useRef<HTMLInputElement>(null);
  function record(kind: string, value: string[]) {
    try {
      localStorage.setItem(key + kind, JSON.stringify(value));
    } catch {
      a.fail("お気に入り・履歴を保存できませんでした");
    }
  }
  function perform(action: (s: Session) => void) {
    a.edit(action);
    if (!a.warning) done();
  }
  async function upload(f: File) {
    const currentPage = a.page.id;
    try {
      const name = f.name.slice(0, 120);
      const svg = /\.svg$/i.test(name) || f.type === "image/svg+xml";
      if (svg && f.size > 160000) throw Error("SVGは160KB以内です");
      const raw = svg
        ? new TextDecoder("utf-8", { fatal: true }).decode(
            await f.arrayBuffer(),
          )
        : undefined;
      if (raw != null) parseSVG(raw);
      const m = svg ? null : await prepare(f, name, true);
      if (m && !["image/png", "image/webp"].includes(m.asset.mime))
        throw Error("PNG、WebP、安全なSVGのみを使用してください");
      if (currentPage !== a.page.id || a.busy) return;
      const id = m?.asset.id ?? "svg_" + uid();
      if (m) a.lib.set(id, m);
      perform((s) => {
        const lib = (s.project.art ??= []);
        if (!lib.some((v) => v.id === id))
          lib.push({ id, name, ...(raw ? { raw } : {}) });
        if (m && !s.project.assets.some((v) => v.id === id))
          s.project.assets.push(m.asset);
        add(s, "USER", false, id);
      });
    } catch (e) {
      a.fail(e);
    }
  }
  const all = catalog.filter((d) => d.kind !== "asset");
  const shown = all
    .filter(
      (d) =>
        category === "すべて" ||
        d.category === category ||
        (category === "お気に入り" && fav.includes(d.id)) ||
        (category === "最近" && recent.includes(d.id)),
    )
    .filter((d) =>
      (d.id + " " + d.tags.join(" "))
        .toLowerCase()
        .includes(term.trim().toLowerCase()),
    );
  if (category === "最近")
    shown.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
  return (
    <details
      className="dc gallery"
      onToggle={(e) => show(e.currentTarget.open)}
    >
      <summary>
        <Shapes /> 図形・装飾を追加
      </summary>
      <select
        value={category}
        aria-label="装飾カテゴリ"
        onChange={(e) => {
          set(e.target.value);
          search("");
        }}
      >
        {[
          "すべて",
          "お気に入り",
          "最近",
          ...new Set(all.map((d) => d.category)),
        ].map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
      <input
        aria-label="装飾を検索"
        type="search"
        value={term}
        placeholder="名前・タグ・IDで検索"
        onChange={(e) => {
          set("すべて");
          search(e.target.value);
        }}
      />
      <label>
        共通配色で試す
        <input
          type="checkbox"
          checked={theme}
          onChange={() => toggle(!theme)}
        />
      </label>
      <div className="dcGrid">
        {open &&
          shown.map((d) => (
            <div key={d.id}>
              <button
                aria-label={d.name + "を配置"}
                aria-pressed={
                  a.trial ? a.trial.key === d.id : a.single?.decor?.id === d.id
                }
                title={d.tags.join("・")}
                onClick={() => {
                  const list = [
                    d.id,
                    ...recent.filter((x) => x !== d.id),
                  ].slice(0, 18);
                  audition(
                    a,
                    d.name,
                    (s) => add(s, d.id, theme),
                    () => {
                      remember(list);
                      record("recent", list);
                    },
                  );
                }}
              >
                <Thumb id={d.id} theme={theme ? a.p.theme : undefined} />
                <span>{d.name}</span>
              </button>
              <button
                className="pin"
                onMouseDown={(e) => e.preventDefault()}
                aria-pressed={fav.includes(d.id)}
                aria-label={d.name + "のお気に入り"}
                onClick={() => {
                  const list = fav.includes(d.id)
                    ? fav.filter((v) => v !== d.id)
                    : [...fav, d.id];
                  favorite(list);
                  record("fav", list);
                }}
              >
                <Star
                  size={15}
                  fill={fav.includes(d.id) ? "currentColor" : "none"}
                />
              </button>
            </div>
          ))}
      </div>
      {!shown.length && <p>該当する素材はありません。</p>}
      <h3>装飾セット</h3>
      <div className="combos">
        {presets.map((v, i) => (
          <button
            key={v.name}
            aria-pressed={a.trial?.key === "DC:" + v.name}
            onClick={() =>
              audition(a, v.name, (s) => placeSet(s, i, theme), undefined, true)
            }
          >
            {v.name}
          </button>
        ))}
      </div>
      {a.p.decorSets?.map((v, i) => (
        <div className="line" key={i}>
          <button
            onClick={() =>
              audition(a, v.name, (s) => reuse(s, i), undefined, true)
            }
          >
            {v.name} · {v.layers.length}点
          </button>
          <IconButton
            icon={Trash2}
            name={v.name + "を削除"}
            onClick={() => a.edit((s) => s.project.decorSets!.splice(i, 1))}
          />
        </div>
      ))}
      <h3>作品の装飾ライブラリ</h3>
      <p>PNG・WebP・SVGの基本図形とパスに対応。作品ZIPに原本が含まれます。</p>
      <input
        type="file"
        hidden
        accept=".svg,image/png,image/webp"
        aria-label="装飾ファイル"
        ref={file}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void upload(f);
          e.target.value = "";
        }}
      />
      <button className="dashed" onClick={() => file.current?.click()}>
        装飾を読み込む
      </button>
      {a.p.art?.map((v, i) => (
        <div className="line" key={v.id}>
          <button
            onClick={() =>
              audition(a, v.name, (s) => add(s, "USER", false, v.id))
            }
          >
            {v.name}
          </button>
          <IconButton
            name="未使用装飾を削除"
            icon={Trash2}
            onClick={() => a.edit((s) => s.project.art!.splice(i, 1))}
          />
        </div>
      ))}
    </details>
  );
}
