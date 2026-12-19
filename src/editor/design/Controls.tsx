import { Sampler } from "../Sampler";
import { useEffect, useRef, useState } from "react";
import { layout, roots, descendants, type Page, type Project } from "../model";
import { paint } from "../render";
import { prepareFonts, holdFonts } from "../type/fonts";
import { compose } from "../type/layout";
import { catalog } from "../fx/catalog";
import { material } from "../decor/catalog";
import { samples } from "../type/presets";
import { presets } from "../photo/settings";
import faces from "../type/faces";
import { code } from "./themes";
import type { Brief, Palette } from "./schema";
import type { Library } from "../storage";
import { describe } from "./layouts";
import { path } from "../photo/mask";
import { defaults as photo } from "../photo/settings";
import { themes } from "./themes";
import { makeLayer } from "../model";
import { labels, place } from "./engine";
export function Proof({ p, pg, lib }: { p: Project; pg: Page; lib: Library }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [status, set] = useState("");
  const [h, height] = useState(pg.height);
  useEffect(() => {
    const c = ref.current!;
    const ls = descendants(roots(pg)).filter((l) => l.visible);
    let active = true;
    const release = holdFonts(ls);
    const draw = () => {
      const h = layout(pg).height;
      const k = Math.min(550 / pg.width, 760 / h);
      paint(
        c,
        p,
        pg,
        lib,
        Math.max(1, Math.round(k * pg.width)),
        Math.max(1, Math.round(k * h)),
        false,
        "伸縮",
        "draft",
      );
      // Vacancies belong to this proof only. Do not serialize or export guide pixels.
      const g = c.getContext("2d")!;
      g.save();
      g.setTransform(k, 0, 0, k, 0, 0);
      for (const [i, s] of (pg.grid?.slots ?? []).entries()) {
        if (
          s.r !== "画" ||
          pg.layers.some(
            (l) => l.type === "image" && l.slot === i && !l.mark?.parked,
          )
        )
          continue;
        const l = makeLayer("image", "");
        l.photo = photo();
        place(pg, l, s, pg.design ?? themes[1].values);
        g.save();
        g.translate(l.x, l.y);
        g.rotate((s.a * Math.PI) / 180);
        path(g, l.photo.mask, l.w, l.h);
        g.fillStyle = (pg.design?.sub ?? "#376c68") + "26";
        g.fill();
        g.strokeStyle = pg.design?.sub ?? "#376c68";
        g.lineWidth = 1.6 / k;
        g.setLineDash([5 / k, 5 / k]);
        g.stroke();
        g.fillStyle = g.strokeStyle;
        g.textAlign = "center";
        g.font = Math.min(l.h * 0.2, l.w * 0.24, 42 / k) + "px sans-serif";
        g.fillText("＋", 0, 0);
        g.restore();
      }
      g.restore();
      height(h);
    };
    set("組版中…");
    const id = setTimeout(async () => {
      try {
        draw();
        const messages = await prepareFonts(ls);
        if (!active) return;
        draw();
        const over = ls.filter((l) => l.rich && !l.decor && compose(l).over);
        if (over.length)
          messages.unshift(
            "枠超過　" +
              over.map((l) => l.name).join("、") +
              "。文字量・高さを調整してください",
          );
        if (pg.grid) {
          const missing =
            describe(pg.grid).images -
            ls.filter((l) => l.type === "image").length;
          if (missing > 0)
            messages.push(
              "画像が" + missing + "枚不足。空きは後から追加できます",
            );
        }
        const parked = pg.layers.filter((l) => l.mark?.parked).length;
        if (parked) messages.unshift("未配置 " + parked + "件を保持");
        if (pg.width * h > 16777216)
          messages.unshift("原寸出力上限超過。出力寸法を下げてください");
        if (pg.design && !pg.transparent) {
          const lum = (s: string) =>
            [1, 3, 5].reduce(
              (n, i, j) =>
                n +
                [0.2126, 0.7152, 0.0722][j] *
                  (parseInt(s.slice(i, i + 2), 16) / 255) ** 2.2,
              0,
            );
          const bg = lum(pg.linked ? p.theme.background : pg.background);
          if (
            ls.some(
              (l) =>
                l.type === "text" &&
                (Math.max(bg, lum(l.fill)) + 0.05) /
                  (Math.min(bg, lum(l.fill)) + 0.05) <
                  3,
            )
          )
            messages.push(
              "背景と文字の明度差が小さいため配色を確認してください",
            );
        }
        set(messages.slice(0, 4).join(" ／ "));
      } catch (e) {
        if (active) set(String(e));
      }
    }, 110);
    return () => {
      active = false;
      clearTimeout(id);
      release();
      c.width = c.height = 1;
    };
  }, [p, pg, lib]);
  return (
    <div className="proof">
      <canvas ref={ref} className="checks" aria-label="作成イメージ" />
      <strong>
        {pg.width} × {h} px{pg.transparent ? "・透明" : ""}
      </strong>
      <small role="status">{status}</small>
    </div>
  );
}
export function Tokens({
  d,
  change,
}: {
  d: Palette;
  change: (d: Palette) => void;
}) {
  const select = (
    key: keyof Palette,
    name: string,
    options: [string | number, string][],
  ) => (
    <label key={key}>
      {name}
      <select
        value={d[key]}
        onChange={(e) =>
          change({
            ...d,
            [key]:
              typeof d[key] === "string" ? e.target.value : +e.target.value,
          })
        }
      >
        {options.map(([id, s]) => (
          <option value={id} key={id}>
            {s}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <details>
      <summary>共通デザインを調整</summary>
      {(["main", "sub", "accent", "body"] as const).map((k, i) => (
        <label key={k}>
          {["メイン", "サブ", "アクセント", "本文"][i]}
          <input
            type="color"
            value={d[k]}
            onChange={(e) => change({ ...d, [k]: e.target.value })}
          />
          <Sampler
            target={["メイン", "サブ", "アクセント", "本文"][i]}
            apply={(c) => change({ ...d, [k]: c })}
          />
        </label>
      ))}
      {(["title", "heading", "copy", "latin"] as const).map((k, i) =>
        select(
          k,
          ["タイトル", "見出し", "本文書体", "欧文"][i],
          faces
            .filter((f) => f.lang === (i === 3 ? "en" : "ja"))
            .map((f) => [f.id, f.name]),
        ),
      )}
      {select("style", "文字装飾", [
        [0, "なし"],
        ...samples.map((v, i): [number, string] => [i + 1, v.name]),
      ])}
      {select(
        "tone",
        "画像加工",
        Object.keys(presets).map((s, i) => [i, s]),
      )}
      {select("fx", "効果", [
        [0, "なし"],
        ...catalog
          .filter((m) => m.source !== "user")
          .map((m): [number, string] => [+m.id.slice(2), m.name]),
      ])}
      {(["frame", "rule", "pattern"] as const).map((k, i) =>
        select(k, ["飾り枠", "罫線", "背景模様"][i], [
          ...(i === 2 ? [[0, "なし"] as [number, string]] : []),
          ...Array.from(
            { length: [21, 20, 20][i] },
            (_, j): [number, string] => {
              const id = [0, 36, 161][i] + j;
              return [id, id ? material(code("DC", id)).name : "なし"];
            },
          ),
        ]),
      )}
      {(["space", "gap"] as const).map((k, i) => (
        <label key={k}>
          {i ? "間隔" : "余白"} {d[k]}%
          <input
            type="range"
            min={0}
            max={i ? 8 : 15}
            value={d[k]}
            onChange={(e) => change({ ...d, [k]: +e.target.value })}
          />
        </label>
      ))}
    </details>
  );
}
export function Content({
  b,
  set,
  assets,
}: {
  b: Brief;
  assets: Project["assets"];
  set: (b: Brief) => void;
}) {
  const edit = (i: number, v: Partial<Brief["cast"][number]>) =>
    set({ ...b, cast: b.cast.map((c, j) => (j === i ? { ...c, ...v } : c)) });
  return (
    <>
      <label>
        表題
        <input
          maxLength={180}
          value={b.title}
          onChange={(e) => set({ ...b, title: e.target.value })}
        />
      </label>
      <label>
        紹介文
        <textarea
          maxLength={2000}
          value={b.intro}
          onChange={(e) => set({ ...b, intro: e.target.value })}
        />
      </label>
      <details>
        <summary>見出し・一問一答・相関</summary>
        <label>
          見出し
          <input
            maxLength={180}
            value={b.heading ?? ""}
            onChange={(e) => set({ ...b, heading: e.target.value })}
          />
        </label>
        {(["questions", "answers", "relations"] as const).map((k, i) => (
          <label key={k}>
            {["質問", "回答", "関係"][i]}（1行に1件）
            <textarea
              maxLength={2000}
              value={b[k] ?? ""}
              onChange={(e) => set({ ...b, [k]: e.target.value })}
            />
          </label>
        ))}
      </details>
      {b.cast.map((c, i) => (
        <details key={i}>
          <summary>
            人物 {i + 1}　{c.name}
          </summary>
          <label>
            人物名
            <input
              value={c.name}
              maxLength={180}
              onChange={(e) => edit(i, { name: e.target.value })}
            />
          </label>
          <label>
            人物画像
            <select
              value={c.portrait ?? ""}
              onChange={(e) =>
                edit(i, { portrait: e.target.value || undefined })
              }
            >
              <option value="">選択順</option>
              {assets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            セリフ
            <textarea
              maxLength={2000}
              value={c.quote}
              onChange={(e) => edit(i, { quote: e.target.value })}
            />
          </label>
          {c.fields.map((v, j) => (
            <div className="line" key={j}>
              <input
                aria-label={"項目" + (j + 1)}
                placeholder="職業　図書館司書"
                maxLength={500}
                value={v}
                onChange={(e) =>
                  edit(i, {
                    fields: c.fields.map((f, k) =>
                      k === j ? e.target.value : f,
                    ),
                  })
                }
              />
              <button
                disabled={!j}
                onClick={() => {
                  const fields = c.fields.slice();
                  fields.splice(j - 1, 0, ...fields.splice(j, 1));
                  edit(i, { fields });
                }}
              >
                ↑
              </button>
              <button
                onClick={() =>
                  edit(i, { fields: c.fields.filter((_, k) => k !== j) })
                }
              >
                削除
              </button>
            </div>
          ))}
          <button
            disabled={c.fields.length >= 50}
            onClick={() => edit(i, { fields: [...c.fields, ""] })}
          >
            ＋ 項目
          </button>
        </details>
      ))}
      <button
        disabled={b.cast.length >= 50}
        onClick={() =>
          set({
            ...b,
            cast: [...b.cast, { name: "", quote: "", fields: [""] }],
          })
        }
      >
        ＋ 人物を登録
      </button>
      <p>
        同じ役割の文章に連動します。直接書き換えた文章は保持します。Markdownは編集画面の「追加」から取り込めます。
      </p>
    </>
  );
}
export function Info({ pg }: { pg: Page }) {
  if (!pg.grid) return null;
  const { images, chars } = describe(pg.grid);
  return (
    <small>
      画像 {images}枚・文章目安 {chars}字・
      {pg.grid.auto ? "自動高さ" : "固定高"}
      <br />
      {pg.grid.slots.map((s) => labels[s.r]).join(" / ")}
    </small>
  );
}

// The chooser uses geometry alone. No asset decode or font lookup on the list path.
import { layouts } from "./layouts";
import type { ReactNode } from "react";
const miniatures = new Map<number, ReactNode>();
function miniature(id: number) {
  const hit = miniatures.get(id);
  if (hit) return hit;
  const icon = (
    <svg width="46" height="60" viewBox="0 0 100 130" aria-hidden="true">
      {layouts[id].plan.slots.map((s, i) => {
        const image = s.r === "画";
        const cx = s.x + s.w / 2,
          cy = (s.y + s.h / 2) * 1.3;
        return (
          <g key={i} transform={"rotate(" + s.a + " " + cx + " " + cy + ")"}>
            <rect
              x={s.x + 1}
              y={s.y * 1.3 + 1}
              width={Math.max(1, s.w - 2)}
              height={Math.max(1, s.h * 1.3 - 2)}
              rx={s.mode === "円" ? 50 : s.mode === "門" ? 22 : 2}
              fill={
                image
                  ? "var(--mini-accent)"
                  : s.r === "欄" || s.r === "帯"
                    ? "#91999d55"
                    : "none"
              }
              opacity={0.62}
            />
            {!image && !["欄", "帯"].includes(s.r) && (
              <rect
                x={s.x + s.w * 0.1}
                y={cy - 2}
                width={s.w * 0.8}
                height={s.r === "題" ? 7 : 3}
                fill="var(--mini-ink)"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
  if (miniatures.size >= 16) miniatures.delete(miniatures.keys().next().value!);
  miniatures.set(id, icon);
  return icon;
}
export function LayoutPicker({
  id,
  onChange,
  d,
  search,
}: {
  id: number;
  onChange: (n: number) => void;
  d: Palette;
  search: string;
}) {
  const [open, show] = useState(false),
    [offset, shift] = useState(0);
  const list = layouts
    .map((l, i) => ({ i, ...l }))
    .filter((l) => l.name.includes(search));
  const n = offset >= list.length ? 0 : offset;
  return (
    <details onToggle={(e) => show(e.currentTarget.open)}>
      <summary>配置図から選択</summary>
      {open && (
        <>
          <div
            className="miniatures"
            style={
              {
                "--mini-accent": d.accent,
                "--mini-ink": d.main,
              } as React.CSSProperties
            }
          >
            {list.slice(n, n + 6).map((l) => (
              <button
                key={l.i}
                aria-pressed={id === l.i}
                onClick={() => onChange(l.i)}
              >
                <span style={{ backgroundColor: d.bg }}>{miniature(l.i)}</span>
                {l.name}
              </button>
            ))}
          </div>
          <div className="line">
            <button disabled={!n} onClick={() => shift(n - 6)}>
              前へ
            </button>
            {n + 1}〜{Math.min(n + 6, list.length)} / {list.length}
            <button
              disabled={n + 6 >= list.length}
              onClick={() => shift(n + 6)}
            >
              次へ
            </button>
          </div>
        </>
      )}
    </details>
  );
}
