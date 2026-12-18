import { useState, useEffect, useRef } from "react";
import { Modal } from "./Dialogs";
import {
  settings,
  sequence,
  zeta,
  cuts,
  type Station,
  type Profile,
} from "./publication";
import { frame } from "./type/layout";
import {
  layout,
  bounds,
  blankPage,
  current,
  roots,
  now,
  type Page,
  type Project,
} from "./model";
import { swap, clonePage, focus } from "./commands";
import { paint } from "./render";
import {
  check,
  edge,
  rgb,
  defaults,
  output,
  guide,
  fingerprint,
} from "./output";
import { prepare } from "./storage";
import { applyTheme } from "./design/engine";
import { download } from "../io";
import { strToU8, zipSync } from "fflate";
import type { Studio } from "./studio";
import { Finished } from "../Finished";
import { Home } from "./Home";
import "./desk.css";
export type Props = { a: Studio; close: () => void };
export function Picture({
  a,
  q,
  p = a.p,
  width = 380,
  report,
}: {
  a: Studio;
  q: Page;
  p?: Project;
  width?: number;
  report?: (d: number) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    [error, set] = useState("");
  useEffect(() => {
    let live = true;
    const c = ref.current!,
      s = settings(p),
      pr = s.profiles[s.active];
    const w = Math.min(q.width, Math.max(1, Math.round(width * 2)));
    check(p, q, a.lib, pr, width, 12)
      .then(() => {
        if (!live) return;
        paint(
          c,
          p,
          q,
          a.lib,
          w,
          Math.max(1, Math.round((layout(q).height * w) / q.width)),
        );
        report?.(edge(c, pr.bg));
        set("");
      })
      .catch((e) => set(String(e)));
    return () => {
      live = false;
      c.width = c.height = 0;
    };
  }, [p, q, width]);
  return (
    <>
      {error}
      <canvas
        aria-label={q.name}
        ref={ref}
        style={{ width: "100%", display: "block" }}
      />
    </>
  );
}
function Dropper({ save }: { save: (c: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null),
    [zoom, Z] = useState(1),
    [radius, R] = useState(0),
    [color, C] = useState(""),
    [size, W] = useState(0);
  return (
    <details>
      <summary>スクリーンショットから色を取得</summary>
      <input
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          try {
            const m = await prepare(f, f.name, true),
              c = ref.current!;
            c.width = m.asset.width;
            c.height = m.asset.height;
            c.getContext("2d")!.drawImage(m.image, 0, 0);
            W(c.width);
            C("");
          } catch (e) {
            alert(String(e));
          }
        }}
      />
      <label>
        拡大 ×{zoom}
        <input
          type="range"
          min=".25"
          max="8"
          step=".25"
          value={zoom}
          onChange={(e) => Z(+e.target.value)}
        />
      </label>
      <label>
        近傍半径 {radius}px
        <input
          type="range"
          min="0"
          max="20"
          value={radius}
          onChange={(e) => R(+e.target.value)}
        />
      </label>
      <div className="scroll8">
        <canvas
          ref={ref}
          style={{
            width: size * zoom,
            imageRendering: "pixelated",
            maxWidth: "none",
            cursor: "crosshair",
          }}
          onClick={(e) => {
            const c = e.currentTarget,
              b = c.getBoundingClientRect(),
              x = Math.floor(((e.clientX - b.left) * c.width) / b.width),
              y = Math.floor(((e.clientY - b.top) * c.height) / b.height),
              l = Math.max(0, x - radius),
              t = Math.max(0, y - radius);
            const d = c
              .getContext("2d")!
              .getImageData(
                l,
                t,
                Math.min(c.width, x + radius + 1) - l,
                Math.min(c.height, y + radius + 1) - t,
              ).data;
            C(
              "#" +
                [0, 1, 2]
                  .map((i) => {
                    let n = 0;
                    for (; i < d.length; i += 4) n += d[i];
                    return Math.round((n * 4) / d.length)
                      .toString(16)
                      .padStart(2, "0");
                  })
                  .join(""),
            );
          }}
        />
      </div>
      {color && (
        <button onClick={() => save(color)}>
          保存・プロファイル登録　{color} RGB({rgb(color).join(",")})
        </button>
      )}
    </details>
  );
}
function Split({ a, close }: Props) {
  const [max, M] = useState(0),
    [target, T] = useState(2),
    [manual, L] = useState("");
  const q = a.page;
  let lines: number[] = [],
    error = "";
  try {
    lines = cuts(q, max, target, manual);
  } catch (e) {
    error = String(e);
  }
  if (lines.length - 1 + a.p.pages.length > 50) {
    error = "ページ上限50を超えます";
    lines = [];
  }
  const copies = lines.slice(1).map((b, i) => {
    const pg = clonePage(q),
      start = lines[i],
      area = layout(pg);
    pg.name = q.name.slice(0, 160) + " · " + (i + 1);
    pg.height = b - start;
    pg.mode = "fixed";
    pg.layers = area.entries
      .filter(({ l, dy }) => {
        const box = bounds([frame(l)]);
        return (
          (i === 0 || box.bottom + dy > start) &&
          (i === lines.length - 2 || box.top + dy < b)
        );
      })
      .map(({ l, dy }) => ({ ...l, y: l.y + dy - start }));
    pg.order = pg.layers.map((l) => l.id);
    pg.blocks = [];
    return pg;
  });
  return (
    <>
      <p>
        原本を掲載対象外にして複製します。高さ優先。両方0でブロック境界を使用。手動指定は自動候補に優先します。
      </p>
      <label>
        最大高さ
        <input
          type="number"
          min="0"
          value={max}
          onChange={(e) => M(Math.max(0, +e.target.value))}
        />
      </label>
      <label>
        目標枚数
        <input
          type="number"
          min="0"
          value={target}
          onChange={(e) => T(Math.max(0, +e.target.value))}
        />
      </label>
      <label>
        手動分割線（Y）
        <input
          placeholder="600,1200"
          value={manual}
          onChange={(e) => L(e.target.value)}
        />
      </label>
      {error || "分割位置 " + lines.join(" → ")}
      <div className="pair8">
        <div>
          原本
          <Picture a={a} q={q} />
        </div>
        <div>
          分割後
          {copies.map((pg, i) => (
            <div key={i} style={{ marginBottom: 10 }}>
              <Picture a={a} q={pg} />
            </div>
          ))}
        </div>
      </div>
      <button
        disabled={copies.length < 2}
        onClick={() => {
          a.edit((s) => {
            const p = s.project,
              st = (p.publication.station ??= settings(p));
            current(s).skip = true;
            p.pages.push(...copies);
            st.stream.splice(
              st.stream.findIndex((x) => "page" in x && x.page === q.id) + 1,
              0,
              ...copies.map((t) => ({ page: t.id })),
            );
            focus(s, copies[0].id);
          });
          if (a.page.id !== q.id) close();
          else alert(a.warning || "分割できません");
        }}
      >
        分割版を追加
      </button>
    </>
  );
}
const tabs = [
  "ホーム",
  "ページ",
  "掲載順",
  "掲載先",
  "プレビュー",
  "分割",
  "出力",
  "素材",
  "バックアップ",
];
export function Desk({ a, initial, close }: Props & { initial: string }) {
  const [tab, go] = useState(initial),
    [ids, pick] = useState<string[]>([a.page.id]),
    [width, W] = useState(390),
    [border, B] = useState(false),
    [min, M] = useState(12),
    [notes, N] = useState<{ id: string; message: string; layer?: string }[]>(
      [],
    ),
    [note, H] = useState(""),
    [hidden, U] = useState(false);
  const p = a.p,
    q = a.page,
    s = settings(p),
    pr = s.profiles[s.active],
    list = sequence(p),
    w = Math.max(1, Math.min(pr.width || width, width - 2 * pr.margin));
  const edit = (action: (v: Station, p: Project) => void) =>
    a.edit(({ project: p }) =>
      action((p.publication.station ??= settings(p)), p),
    );
  const profile = (patch: Partial<Profile>) =>
    edit((v) => {
      const item = v.profiles[v.active];
      if (["count", "bytes", "formats", "alpha"].some((k) => k in patch)) {
        item.date = "";
        item.source = "";
      }
      Object.assign(item, patch);
    });
  const bulk = (patch: Partial<Page>, scope = "選択") =>
    edit((_, p) =>
      p.pages
        .filter(
          (t) =>
            scope === "全" ||
            (scope === "現在" ? q.id === t.id : ids.includes(t.id)),
        )
        .forEach((t) => Object.assign(t, patch)),
    );
  function arrows(i: number, stream = false) {
    return [-1, 1].map((d) => (
      <button
        key={d}
        onClick={() =>
          edit((v, p) => (stream ? swap(v.stream, i, d) : swap(p.pages, i, d)))
        }
      >
        {d < 0 ? "↑" : "↓"}
      </button>
    ));
  }
  const [delta, D] = useState<Record<string, number>>({});
  const [batchGuide, G] = useState("");
  const [o, O] = useState(defaults),
    [files, F] = useState<File[]>([]),
    [failed, A] = useState<string[]>([]),
    [status, S] = useState(""),
    [busy, Y] = useState(false);
  const stop = useRef(false);
  async function run(retry = false) {
    const partial = ["レイヤー", "グループ", "ブロック", "範囲"].includes(
      o.scope,
    );
    const todo = retry
      ? p.pages.filter((t) => failed.includes(t.id))
      : partial || o.scope === "現在"
        ? [q]
        : o.scope === "選択"
          ? p.pages.filter((t) => ids.includes(t.id))
          : o.scope === "全ページ"
            ? p.pages
            : list;
    const snap = a.s,
      bad: string[] = [],
      ok: Station["prints"] = [],
      messages: string[] = [];
    if (!todo.length) {
      S("対象がありません。ページ選択と掲載順を確認してください");
      return;
    }
    stop.current = false;
    Y(true);
    if (!retry) {
      F([]);
      G(guide(p, o));
    }
    try {
      let generated = 0;
      for (const [i, t] of todo.entries()) {
        S(i + 1 + " / " + todo.length + "　" + t.name);
        await new Promise((r) => setTimeout(r, 16));
        if (stop.current) break;
        try {
          const hash = await fingerprint(p, t, o);
          if (
            o.scope === "変更" &&
            s.prints.some((z) => z.id === t.id && z.hash === hash)
          )
            continue;
          const f = await output(snap, t, a.lib, o);
          if (stop.current) break;
          if (pr.date && pr.source.trim()) {
            if (pr.bytes && f.size > pr.bytes)
              messages.push(f.name + " 容量超過");
            if (
              pr.formats &&
              !pr.formats
                .toLowerCase()
                .includes(
                  o.format === "透過PNG" ? "png" : o.format.toLowerCase(),
                )
            )
              messages.push(f.name + " 形式注意");
            if (pr.alpha === false && (t.transparent || o.format === "透過PNG"))
              messages.push(f.name + " 透過非対応");
          }
          generated++;
          F((prev) => [...prev.filter((x) => x.name !== f.name), f]);
          if (!partial) ok.push({ id: t.id, hash, date: now() });
        } catch (e) {
          bad.push(t.id);
          messages.push(t.name + " " + String(e));
        }
      }
      if (ok.length && !stop.current)
        edit((v) => {
          v.prints = [
            ...v.prints.filter((z) => !ok.some((k) => k.id === z.id)),
            ...ok,
          ];
        });
      A(bad);
      S(
        (stop.current ? "中断" : "処理終了 " + generated + " 枚") +
          "　" +
          messages.join(" / "),
      );
    } finally {
      Y(false);
    }
  }
  return (
    <Modal
      title="作品管理と掲載"
      close={() => {
        stop.current = true;
        close();
      }}
    >
      <div className="desk">
        <nav
          ref={(n) => {
            if (n) {
              const b = n.querySelector<HTMLElement>("[aria-pressed=true]");
              if (b && n.scrollLeft === 0 && b.offsetLeft > n.clientWidth)
                n.scrollLeft = b.offsetLeft - 15;
            }
          }}
        >
          {tabs.map((t) => (
            <button
              key={t}
              disabled={busy}
              aria-pressed={tab === t}
              onClick={() => go(t)}
            >
              {t}
            </button>
          ))}
        </nav>
        <section key={tab}>
          <small>
            横にスワイプでメニューを移動　·　{tabs.indexOf(tab) + 1} /{" "}
            {tabs.length}
          </small>
          {a.warning && <p role="alert">{a.warning}</p>}
          {["ホーム", "素材", "バックアップ"].includes(tab) && (
            <Home a={a} tab={tab} close={close} ids={ids} />
          )}
          {tab === "ページ" && (
            <>
              <p className="hint8">
                掲載順は「掲載順」で編集します。横にスワイプすると他の機能が表示されます。
              </p>
              <button
                onClick={() =>
                  a.edit((s) => {
                    const pg = blankPage("新しいページ", q.width, q.height);
                    s.project.pages.push(pg);
                    focus(s, pg.id);
                  })
                }
              >
                ＋ 空白
              </button>
              <button onClick={() => pick(p.pages.map((t) => t.id))}>
                すべて選択
              </button>
              <button onClick={() => pick([])}>解除</button>
              <button onClick={() => U(!hidden)}>
                {hidden ? "非表示を隠す" : "非表示も見る"}
              </button>
              {p.pages.map((t, i) =>
                !hidden && t.hidden ? null : (
                  <article key={t.id}>
                    <label>
                      <input
                        type="checkbox"
                        checked={ids.includes(t.id)}
                        onChange={(e) =>
                          pick(
                            e.target.checked
                              ? [...ids, t.id]
                              : ids.filter((id) => id !== t.id),
                          )
                        }
                      />
                      {i + 1}　{t.width} × {layout(t).height}
                    </label>
                    <input
                      aria-label="ページ名"
                      value={t.name}
                      onChange={(e) =>
                        edit((_, p) => (p.pages[i].name = e.target.value))
                      }
                    />
                    <button
                      aria-pressed={t.id === q.id}
                      onClick={() => a.navigate(t.id)}
                    >
                      現在にする
                    </button>
                    {arrows(i)}
                    <button
                      onClick={() =>
                        edit((_, p) => p.pages.splice(i + 1, 0, clonePage(t)))
                      }
                    >
                      複製
                    </button>
                    <button
                      disabled={p.pages.length === 1}
                      onClick={() =>
                        confirm("ページを削除しますか") &&
                        a.edit((s) => {
                          s.project.pages.splice(i, 1);
                          if (q === t) focus(s, s.project.pages[0].id);
                        })
                      }
                    >
                      削除
                    </button>
                    {(["hidden", "skip"] as const).map((k) => (
                      <label key={k}>
                        <input
                          type="checkbox"
                          checked={!!t[k]}
                          onChange={(e) =>
                            edit((_, p) => (p.pages[i][k] = e.target.checked))
                          }
                        />
                        {k === "hidden" ? "非表示" : "掲載対象外"}
                      </label>
                    ))}
                    {(["fadeTop", "fadeBottom"] as const).map((k) => (
                      <label key={k}>
                        {k === "fadeTop" ? "上" : "下"}フェード
                        <input
                          type="number"
                          min="0"
                          value={t[k] ?? ""}
                          placeholder="共通"
                          onChange={(e) =>
                            edit(
                              (_, p) =>
                                (p.pages[i][k] =
                                  e.target.value === ""
                                    ? undefined
                                    : +e.target.value),
                            )
                          }
                        />
                      </label>
                    ))}
                  </article>
                ),
              )}
              <h3>選択中 {ids.length} 件</h3>
              <button onClick={() => bulk({ hidden: true })}>
                まとめて非表示
              </button>
              <button onClick={() => bulk({ skip: true })}>掲載対象外</button>
              <button onClick={() => bulk({ skip: false, hidden: false })}>
                再表示・掲載
              </button>
              <button
                onClick={() =>
                  confirm(
                    "現在ページの寸法に合わせます。内容が切れる場合があります",
                  ) && bulk({ width: q.width, height: q.height, mode: q.mode })
                }
              >
                寸法を揃える
              </button>
              {q.design &&
                [
                  "すべて",
                  "配色",
                  "書体",
                  "文字装飾",
                  "効果",
                  "飾り枠・罫線",
                  "余白・間隔",
                ].map((label) => (
                  <button
                    key={label}
                    onClick={() =>
                      edit((_, p) =>
                        p.pages
                          .filter((t) => ids.includes(t.id))
                          .forEach((t) =>
                            applyTheme(
                              t,
                              q.design!,
                              label === "すべて"
                                ? undefined
                                : [label as import("./design/engine").Part],
                            ),
                          ),
                      )
                    }
                  >
                    {label}を揃える
                  </button>
                ))}
              <p>他作品へのコピーはホームから行えます。</p>
            </>
          )}
          {tab === "掲載順" && (
            <>
              <button onClick={() => edit((v) => v.stream.push({ md: "" }))}>
                ＋ Markdown
              </button>
              {s.stream.map((x, i) => (
                <article key={i}>
                  {arrows(i, true)}
                  {"page" in x ? (
                    <strong>
                      {p.pages.find((t) => t.id === x.page)?.name}
                      {list.some((t) => t.id === x.page) ? "" : "（対象外）"}
                    </strong>
                  ) : (
                    <>
                      <textarea
                        value={x.md}
                        onChange={(e) =>
                          edit((v) => (v.stream[i] = { md: e.target.value }))
                        }
                      />
                      <button
                        onClick={() =>
                          navigator.clipboard
                            .writeText(x.md)
                            .catch((e) => alert(e))
                        }
                      >
                        原文コピー
                      </button>
                      <button
                        onClick={() =>
                          confirm("文章を削除しますか") &&
                          edit((v) => v.stream.splice(i, 1))
                        }
                      >
                        文章削除
                      </button>
                    </>
                  )}
                </article>
              ))}
              <h3>連続デザイン</h3>
              <p>幅1080基準。文章・余白・間隔が入ると連続しません。</p>
              <select
                value={s.mode}
                onChange={(e) =>
                  edit((v) => (v.mode = e.target.value as Station["mode"]))
                }
              >
                {["なし", "連続配置", "境界同化"].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <input
                type="color"
                value={s.color}
                onChange={(e) => edit((v) => (v.color = e.target.value))}
              />
              {(["light", "line", "numbers"] as const).map((k, i) => (
                <label key={k}>
                  <input
                    type="checkbox"
                    checked={s[k]}
                    onChange={(e) => edit((v) => (v[k] = e.target.checked))}
                  />
                  {["光", "飾り罫", "ページ番号"][i]}
                </label>
              ))}
              <h3>手動の公開記録</h3>
              <input
                placeholder="更新メモ"
                value={note}
                onChange={(e) => H(e.target.value)}
              />
              {["未公開", "公開済み", "更新あり"].map((status) => (
                <button
                  key={status}
                  onClick={() =>
                    edit((v) =>
                      v.history.unshift({ date: now(), status, note }),
                    )
                  }
                >
                  {status}
                </button>
              ))}
              {s.history.map((x, i) => (
                <p key={i}>
                  {x.date} {x.status} {x.note}
                </p>
              ))}
            </>
          )}
          {tab === "掲載先" && (
            <>
              <select
                aria-label="プロファイル"
                value={s.active}
                onChange={(e) => edit((v) => (v.active = +e.target.value))}
              >
                {s.profiles.map((t, i) => (
                  <option key={i} value={i}>
                    {t.name}
                  </option>
                ))}
              </select>
              {["新規", "複製"].map((x, i) => (
                <button
                  key={x}
                  onClick={() =>
                    edit(
                      (v) =>
                        (v.active =
                          v.profiles.push({
                            ...(i ? pr : zeta),
                            name: i ? pr.name + " 複製" : "新規掲載先",
                            date: "",
                            source: "",
                          }) - 1),
                    )
                  }
                >
                  {x}
                </button>
              ))}
              <p>
                ZETAの色は未確認候補。空欄は不明。日時と根拠の両方がある場合に限り制限を検査します。
              </p>
              {Object.entries({
                name: "名称",
                bg: "背景",
                ink: "本文",
                title: "見出し",
                accent: "アクセント",
                width: "画像幅",
                margin: "余白",
                gap: "間隔",
                count: "枚数",
                bytes: "容量 B",
                formats: "形式 PNG,JPEG,WebP",
                date: "確認日時",
                source: "根拠",
              }).map(([k, label]) => {
                const n = ["width", "margin", "gap", "count", "bytes"].includes(
                  k,
                );
                return (
                  <label key={k}>
                    {label}
                    <input
                      type={
                        n
                          ? "number"
                          : k === "date"
                            ? "datetime-local"
                            : ["bg", "ink", "title", "accent"].includes(k)
                              ? "color"
                              : "text"
                      }
                      min="0"
                      value={String(pr[k as keyof Profile] ?? "")}
                      onChange={(e) =>
                        profile({
                          [k]: n
                            ? e.target.value
                              ? +e.target.value
                              : ["margin", "gap"].includes(k)
                                ? 0
                                : null
                            : e.target.value || (k === "formats" ? null : ""),
                        })
                      }
                    />
                  </label>
                );
              })}
              <label>
                透過
                <select
                  value={String(pr.alpha)}
                  onChange={(e) =>
                    profile({
                      alpha:
                        e.target.value === "null"
                          ? null
                          : e.target.value === "true",
                    })
                  }
                >
                  <option value="null">不明</option>
                  <option value="true">対応</option>
                  <option value="false">非対応</option>
                </select>
              </label>
              <Dropper
                save={(c) =>
                  edit((v) => {
                    v.colors = [c, ...v.colors.filter((x) => x !== c)].slice(
                      0,
                      100,
                    );
                    v.profiles[v.active].bg = c;
                  })
                }
              />
              {s.colors.map((c) => (
                <button key={c} onClick={() => profile({ bg: c })}>
                  {c}
                </button>
              ))}
              <h3>実画像の背景を変更</h3>
              <p>
                ここで適用するまで掲載用の表示だけが変わります。背景レイヤーは維持されます。
              </p>
              {["現在", "選択", "全"].map((x) => (
                <div key={x}>
                  <button
                    onClick={() =>
                      bulk(
                        {
                          background: pr.bg,
                          linked: false,
                          transparent: false,
                        },
                        x,
                      )
                    }
                  >
                    {x}ページに {pr.bg}
                  </button>
                  <button onClick={() => bulk({ transparent: true }, x)}>
                    透過（{x}）
                  </button>
                </div>
              ))}
            </>
          )}
          {tab === "プレビュー" && (
            <>
              <h3>AIチャット掲載プレビュー</h3>
              <p>汎用シミュレーション · {pr.name}</p>
              {[320, 390, 430, 768].map((n) => (
                <button key={n} onClick={() => W(n)}>
                  {n}
                </button>
              ))}
              <label>
                端末幅
                <input
                  type="number"
                  value={width}
                  onChange={(e) =>
                    W(Math.max(1, Math.min(4096, +e.target.value)))
                  }
                />
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={border}
                  onChange={() => B(!border)}
                />
                境界
              </label>
              <div className="scroll8">
                <div
                  style={{
                    width,
                    padding: pr.margin,
                    display: "grid",
                    gap: pr.gap,
                    background: pr.bg,
                    color: pr.ink,
                  }}
                >
                  {s.stream.map((x, i) => {
                    if ("md" in x)
                      return (
                        <div key={i} style={{ whiteSpace: "pre-wrap" }}>
                          {x.md.split("\n").map((l, j) => (
                            <div key={j}>
                              {/^#+ /.test(l) ? (
                                <strong style={{ color: pr.title }}>
                                  {l.replace(/^#+ /, "")}
                                </strong>
                              ) : (
                                l.split("**").map((t, k) =>
                                  k % 2 ? (
                                    <b key={k} style={{ color: pr.accent }}>
                                      {t}
                                    </b>
                                  ) : (
                                    t
                                  ),
                                )
                              )}
                            </div>
                          ))}
                        </div>
                      );
                    const t = list.find((q) => q.id === x.page);
                    return (
                      t && (
                        <div
                          key={t.id}
                          style={{
                            width: w,
                            outline: border
                              ? "1px dashed " + pr.accent
                              : "none",
                          }}
                        >
                          <Picture
                            a={a}
                            q={t}
                            width={w}
                            report={(n) =>
                              D((prev) => ({ ...prev, [t.id]: n }))
                            }
                          />
                        </div>
                      )
                    );
                  })}
                </div>
              </div>
              {list.map((t) => (
                <p key={t.id}>
                  {t.name} · 境界最大RGB距離 {delta[t.id] ?? "…"} · 推定文字{" "}
                  {roots(t)
                    .filter((l) => l.type === "text")
                    .map((l) =>
                      ((l.fontSize * (l.textScale ?? 1) * w) / t.width).toFixed(
                        1,
                      ),
                    )
                    .join(" / ")}{" "}
                  px
                </p>
              ))}
              <label>
                注意の文字サイズ
                <input
                  type="number"
                  value={min}
                  onChange={(e) => M(+e.target.value)}
                />
              </label>
              <button
                onClick={async () => {
                  const result: typeof notes = [];
                  for (const t of list) {
                    try {
                      for (const n of await check(p, t, a.lib, pr, w, min))
                        result.push({
                          id: t.id,
                          message: n.message,
                          layer: n.id,
                        });
                      if (delta[t.id] > 20)
                        result.push({ id: t.id, message: "境界色差が大きい" });
                    } catch (e) {
                      result.push({ id: t.id, message: "重大 " + String(e) });
                    }
                  }
                  if (
                    pr.date &&
                    pr.source.trim() &&
                    pr.count &&
                    list.length > pr.count
                  )
                    result.push({ id: list[pr.count].id, message: "枚数超過" });
                  N(result);
                  if (!result.length)
                    alert("注意項目なし。容量と形式は出力時に検査します");
                }}
              >
                掲載前チェック
              </button>
              {notes.map((n, i) => (
                <button
                  key={i}
                  onClick={() => {
                    a.navigate(n.id);
                    if (n.layer) a.select(n.layer, false);
                    close();
                  }}
                >
                  {/重大|失敗/.test(n.message) ? "重大" : "注意"} · {n.message}{" "}
                  ↗
                </button>
              ))}
            </>
          )}
          {tab === "分割" && <Split a={a} close={close} />}
          {tab === "出力" && (
            <>
              <fieldset disabled={busy}>
                <label>
                  対象
                  <select
                    value={o.scope}
                    onChange={(e) => O({ ...o, scope: e.target.value })}
                  >
                    {[
                      "掲載順",
                      "現在",
                      "選択",
                      "全ページ",
                      "変更",
                      "レイヤー",
                      "グループ",
                      "ブロック",
                      "範囲",
                    ].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                <p>
                  選択はページ欄で指定。部分出力は周囲の合成・影が変わる場合があります。変更は前回生成時と比較します。
                </p>
                <label>
                  画像形式
                  <select
                    value={o.format}
                    onChange={(e) => O({ ...o, format: e.target.value })}
                  >
                    {["PNG", "透過PNG", "JPEG", "WebP"].map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                </label>
                {Object.entries({
                  prefix: "接頭辞",
                  width: "描画幅（0＝原寸）",
                  ratio: "余白込み比率 例 4:5",
                  margin: "余白",
                  ...(o.scope === "範囲" ? { rect: "範囲 x,y,幅,高さ" } : {}),
                  ...(["WebP", "JPEG"].includes(o.format)
                    ? { quality: "圧縮品質 0〜100" }
                    : {}),
                  ...(o.format === "JPEG" ? { matte: "合成色" } : {}),
                }).map(([k, l]) => {
                  const val = o[k as keyof typeof o];
                  return (
                    <label key={k}>
                      {l}
                      <input
                        type={
                          typeof val === "number"
                            ? "number"
                            : k === "matte"
                              ? "color"
                              : "text"
                        }
                        value={String(val)}
                        onChange={(e) =>
                          O({
                            ...o,
                            [k]:
                              typeof val === "number"
                                ? Math.max(0, +e.target.value)
                                : e.target.value,
                          })
                        }
                      />
                    </label>
                  );
                })}
                <label>
                  <input
                    type="checkbox"
                    checked={o.trim}
                    onChange={() => O({ ...o, trim: !o.trim })}
                  />
                  透明余白を自動トリミング
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={o.background}
                    onChange={() => O({ ...o, background: !o.background })}
                  />
                  部分出力に背景を含める
                </label>
                <button className="primary" onClick={() => run()}>
                  画像生成
                </button>
                {!!failed.length && (
                  <button onClick={() => run(true)}>失敗分を再試行</button>
                )}
              </fieldset>
              {busy && (
                <button onClick={() => (stop.current = true)}>中断</button>
              )}
              <p role="status">{status}</p>
              {files.map((f) => (
                <button key={f.name} onClick={() => download(f, f.name)}>
                  {f.name} · {f.size} B ↓
                </button>
              ))}
              {!!files.length && (
                <button
                  onClick={async () => {
                    try {
                      const out: Record<string, Uint8Array> = {
                        "guide.md": strToU8(batchGuide),
                      };
                      for (const f of files)
                        out[f.name] = new Uint8Array(await f.arrayBuffer());
                      download(
                        new Blob([new Uint8Array(zipSync(out, { level: 0 }))], {
                          type: "application/zip",
                        }),
                        "images.zip",
                      );
                    } catch (e) {
                      alert(String(e));
                    }
                  }}
                >
                  画像ZIP
                </button>
              )}
              {!!files.length && !busy && (
                <Finished pages={files} back="出力に戻る" />
              )}
              <details>
                <summary>生成記録（公開記録とは別）</summary>
                {s.prints.map((item) => (
                  <p key={item.id}>
                    {p.pages.find((t) => t.id === item.id)?.name} {item.date}
                  </p>
                ))}
              </details>
              <h3>掲載順序ガイド</h3>
              <pre>{guide(p, o)}</pre>
              {["txt", "md"].map((ext) => (
                <button
                  key={ext}
                  onClick={() =>
                    download(
                      new Blob([guide(p, o)], {
                        type: ext === "txt" ? "text/plain" : "text/markdown",
                      }),
                      "guide." + ext,
                    )
                  }
                >
                  {ext} ↓
                </button>
              ))}
              <p>
                作品ZIP・JSONはファイル画面、原寸長押し・共有は通常の出力画面から利用できます。
              </p>
            </>
          )}
        </section>
      </div>
    </Modal>
  );
}
