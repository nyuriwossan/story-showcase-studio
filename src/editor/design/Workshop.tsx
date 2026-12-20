import { Destination, applyDestination } from "./Destination";
import { settings, zeta } from "../publication";
import { Sampler } from "../Sampler";
import { useMemo, useState } from "react";
import { revise } from "../type/settings";
import { Modal } from "../Dialogs";
import { download } from "../../io";
import { prepare, type Library } from "../storage";
import { verifyProject, used, roots, initialState } from "../model";
import type { Studio } from "../studio";
import { themes, variant } from "./themes";
import { layouts, roster, sets, plans } from "./layouts";
import { groups, type Palette } from "./schema";
import {
  arrange,
  applyTheme,
  build,
  empty,
  value,
  synchronize,
  unpark,
  type Sheet,
  type Part,
} from "./engine";
import { key, kinds, readLibrary, recipe, share, type Recipe } from "./sharing";
import { Content, Proof, Tokens, Info, LayoutPicker } from "./Controls";
import "./design.css";

const ratios = ["1:1", "3:4", "4:5", "9:16", "4:3", "16:9", "長文紹介"];
const sizes = [
  "1080×1080",
  "1080×1440",
  "1080×1350",
  "1080×1920",
  "1440×1080",
  "1920×1080",
  "1080×6000",
  "800×1120",
  "1440×2560",
  "2160×3840",
];
const modes = [
  "無地から作成",
  "テンプレートから作成",
  "画像と同じサイズで作成",
  "掲載先向け制作",
];
const scopes = ["現在ページ", "選択ページ", "全作品"];
const names = [
  "維持",
  "テーマの背景",
  "白",
  "黒",
  "透明",
  "ZETA #151516（利用者実測例）",
  "自由指定",
];
export function Workshop({
  initial = 0,
  a,
  close,
  edit,
}: {
  initial?: number;
  a: Studio;
  close: () => void;
  edit: boolean;
}) {
  const [mode, method] = useState(edit ? 1 : initial),
    [w, width] = useState("1080"),
    [h, height] = useState("1440"),
    [size, preset] = useState("1080×1440");
  const [bg, background] = useState(edit ? 0 : initial === 1 ? 1 : 2),
    [hex, color] = useState("#151516"),
    [explicit, choose] = useState(false);
  const [ti, theme] = useState(edit ? -1 : initial === 3 ? 0 : 1),
    [d, design] = useState<Palette>(
      edit
        ? (a.page.design ?? themes[1].values)
        : themes[initial === 3 ? 0 : 1].values,
    );
  const [li, layout] = useState(edit ? -1 : initial === 3 ? 6 : 2),
    [si, setIndex] = useState(-1),
    [scope, range] = useState(0),
    [ids, pick] = useState([a.page.id]);
  const [parts, partsSet] = useState<Part[]>([...groups]),
    [pins, pin] = useState(a.page.pins ?? []);
  const [fixBg, fixBackground] = useState(!!a.page.fixBackground);
  const [brief, setBrief] = useState(edit ? (a.p.brief ?? empty) : empty);
  const [media, images] = useState<Library>(new Map()),
    [busy, wait] = useState(false),
    [err, error] = useState("");
  const [page, view] = useState(edit ? a.p.pages.indexOf(a.page) : 0),
    [before, compare] = useState(false);
  const [custom, load] = useState<Recipe>(),
    [kind, saveKind] = useState<Recipe["kind"]>("完成デザイン");
  const [stored, store] = useState(() => {
    try {
      return readLibrary();
    } catch {
      return [];
    }
  });
  const [fixed, lock] = useState<Record<string, boolean>>({}),
    [privateText, unlink] = useState<Record<string, boolean>>({}),
    [back, restore] = useState<string[]>([]);
  const [reset, revert] = useState(false),
    [search, query] = useState("");
  const [dest, setDest] = useState(zeta);
  const publishing = mode === 3;
  const template = mode === 1 || (publishing && !edit);
  const selected =
    scope === 0 ? [a.page.id] : scope === 1 ? ids : a.p.pages.map((p) => p.id);
  const bgColor = ["", d.bg, "#ffffff", "#000000", "#ffffff", "#151516", hex][
    bg
  ];
  const result = useMemo<{
    p?: typeof a.p;
    original?: typeof a.p;
    count?: number;
    message?: string;
  }>(() => {
    try {
      if (!publishing && bg && !/^#[a-fA-F0-9]{6}$/.test(bgColor))
        throw Error("HEX は # と6桁の英数字で指定してください");
      const sheet =
        li === 42
          ? { ...layouts[42], plan: roster(brief.cast.length || 4) }
          : layouts[li];
      if (!edit) {
        if (
          ![+w, +h].every((n) => Number.isInteger(n) && n >= 64 && n <= 8192) ||
          +w * +h > 16777216
        )
          throw Error(
            "各辺64〜8192px、合計16,777,216画素以内で指定してください",
          );
        if (mode === 2 && !media.size) throw Error("元画像を選んでください");
        const pages: Sheet[] = !template
          ? []
          : custom?.pages.length
            ? custom.pages.map((p, i) => ({ ...p, name: "ページ " + (i + 1) }))
            : si >= 0
              ? plans(si, brief.cast.length)
              : [sheet];
        const p = build(
          +w,
          +h,
          bgColor,
          bg === 4,
          template ? brief : empty,
          pages,
          d,
          mode ? media : new Map(),
          mode === 2,
          bg === 1,
        );

        if (publishing)
          return {
            ...applyDestination(
              p,
              p.pages.map((q) => q.id),
              dest,
              false,
            ),
            original: p,
          };
        return { p };
      }
      if (!selected.length) throw Error("適用ページを選択してください");
      if (publishing)
        return {
          ...applyDestination(a.p, selected, dest, true),
          original: a.p,
        };
      const p = structuredClone(a.p);
      for (const pg of p.pages) {
        if (pg.id === a.page.id) {
          if (pg.pins || pins.length) pg.pins = pins;
          if (fixBg || pg.fixBackground) pg.fixBackground = fixBg;
          for (const l of roots(pg)) {
            if (l.id in fixed) l.mark = { ...l.mark, fixed: fixed[l.id] };
            if (l.id in privateText) {
              l.mark = { ...l.mark, private: privateText[l.id] };
              if (!l.mark.private && l.mark.role && !l.locked) {
                const t = value(brief, l.mark.role, l.mark.index ?? 0);
                if (l.rich) l.rich = revise(l.text, t, l.rich);
                l.text = t;
              }
            }
            if (back.includes(l.id)) {
              unpark(l);
              l.mark = { ...l.mark, fixed: true };
            }
            if (
              reset &&
              l.template &&
              a.s.selection.includes(l.id) &&
              !l.locked
            ) {
              const { text, rich } = l;
              Object.assign(l, structuredClone(l.template), { text });
              if (l.rich && rich)
                Object.assign(l.rich, {
                  runs: rich.runs,
                  tcy: rich.tcy,
                  rubies: rich.rubies,
                });
            }
          }
        }
      }
      if (JSON.stringify(brief) !== JSON.stringify(p.brief ?? empty))
        synchronize(p, brief);
      for (const pg of p.pages.filter((pg) => selected.includes(pg.id))) {
        if (!publishing && bg && !pg.fixBackground) {
          pg.transparent = bg === 4;
          pg.background = bgColor;
          pg.linked = false;
          if (pg.design) pg.design.bg = bgColor;
        } else if (pg.linked && ti !== -1) pg.background = p.theme.background;
        const grid = custom?.pages[0]?.plan ?? sheet?.plan;
        if (grid) arrange(pg, grid, brief);
        if (ti !== -1) applyTheme(pg, d, parts);
      }
      const refs = used(p);
      p.assets = p.assets.filter((a) => refs.has(a.id));
      return { p: verifyProject(p) };
    } catch (e) {
      return { message: String(e) };
    }
  }, [
    a.p,
    dest,
    w,
    h,
    brief,
    mode,
    custom,
    si,
    li,
    media,
    bgColor,
    bg,
    d,
    ti,
    parts,
    pins,
    fixBg,
    fixed,
    privateText,
    back,
    scope,
    ids,
    reset,
  ]);
  const p = result.p;
  const pg = p?.pages[page] ?? p?.pages[0];
  function replaceImages(lib: Library) {
    images(lib);
    setBrief((prev) => ({
      ...prev,
      cast: prev.cast.map((c) =>
        c.portrait && !lib.has(c.portrait) ? { ...c, portrait: undefined } : c,
      ),
    }));
  }
  function sizeTo(s: string) {
    preset(s);
    if (s) {
      const [x, y] = s.split("×");
      width(x);
      height(y);
    }
  }
  async function files(list: File[]) {
    if (!list.length) return;
    wait(true);
    error("");
    try {
      const lib: Library = new Map();
      if (list.length > 300 || list.reduce((n, f) => n + f.size, 0) > 76000000)
        throw Error("画像を分けて追加してください（1回300枚・76MB以内）");
      for (const f of list) {
        const m = await prepare(f, f.name);
        lib.set(m.asset.id, m);
      }
      replaceImages(lib);
      if (mode === 2) {
        const { asset } = Array.from(lib.values())[0];
        sizeTo(asset.width + "×" + asset.height);
      }
    } catch (e) {
      error(String(e));
    } finally {
      wait(false);
    }
  }
  function changeTheme(t: Palette, i = -2) {
    design(t);
    theme(i);
    if (custom?.pages.some((p) => p.design))
      load({ ...custom, pages: custom.pages.map(({ plan }) => ({ plan })) });
  }
  function use(data: Recipe) {
    if (edit && data.pages.length > 1)
      throw Error("複数ページの構成は新規作成で読み込んでください");
    if (data.theme) {
      changeTheme(data.theme);
      return;
    }
    if (data.pages[0]?.design) changeTheme(data.pages[0].design);
    load(data);
    layout(-1);
    setIndex(-1);
    if (!edit) view(0);
  }
  function save(file: boolean) {
    try {
      if (!p || !pg) throw Error("プレビューを確認してください");
      const data = share(kind, p, pg, a.s.scope);
      if (file) {
        if (
          confirm(
            "標準素材の設定と配置だけをJSONに保存します。文章、画像、持込素材、作品名、人物情報、保存名は含みません。",
          )
        )
          download(
            new Blob([JSON.stringify(data)], { type: "application/json" }),
            "design.json",
          );
      } else {
        const name = prompt("端末内の保存名", kind);
        if (!name) return;
        const items = readLibrary();
        if (items.length >= 80) throw Error("保存は80件までです");
        items.push({ name: name.slice(0, 80), data });
        localStorage.setItem(key, JSON.stringify(items));
        store(items);
      }
      error("");
    } catch (e) {
      error(String(e));
    }
  }
  async function commit() {
    if (!p || busy) return;
    if (
      edit &&
      publishing &&
      !confirm(
        selected.length +
          "ページの背景・配色と文字" +
          result.count +
          "件、作品全体の掲載先を変更します。固定・個別連動解除済みの文字、画像、本文内容、装飾は保持します。続けますか？",
      )
    )
      return;
    wait(true);
    try {
      if (edit) {
        const old = a.p;
        a.edit((s) => {
          s.project = p;
        });
        if (a.p === old && a.warning) throw Error(a.warning);
      } else if (
        !(await a.change(async () => ({
          session: initialState(p),
          lib: mode ? media : new Map(),
          revision: 0,
        })))
      )
        throw Error(a.warning || a.error);
      close();
    } catch (e) {
      error(String(e));
    } finally {
      wait(false);
    }
  }
  const targets = roots(a.page);
  const pickTheme = (i: number) =>
    i === -1 ? theme(-1) : changeTheme(themes[i].values, i);
  return (
    <Modal
      title={edit ? "テーマ・レイアウト" : "新規作品作成"}
      close={() => {
        if (!busy) close();
      }}
    >
      <div className="workshop">
        <section className="review">
          {p && pg ? (
            <>
              <Proof
                p={before ? (result.original ?? a.p) : p}
                pg={
                  before ? ((result.original ?? a.p).pages[page] ?? a.page) : pg
                }
                lib={edit ? a.lib : media}
              />
              <div className="line">
                {p.pages.length > 1 && (
                  <select
                    aria-label="確認ページ"
                    value={pg.id}
                    onChange={(e) => view(e.target.selectedIndex)}
                  >
                    {p.pages.map((q, i) => (
                      <option key={q.id} value={q.id}>
                        {i + 1}　{q.name}
                      </option>
                    ))}
                  </select>
                )}
                {(edit || publishing) && (
                  <button
                    aria-pressed={before}
                    onClick={() => compare(!before)}
                  >
                    {before ? "変更後を見る" : "変更前を見る"}
                  </button>
                )}
              </div>
              {template && <Info pg={pg} />}
            </>
          ) : (
            <p role="alert">{result.message}</p>
          )}
        </section>
        <fieldset disabled={busy} className="options">
          {!edit && (
            <>
              <h3>作成方法 · 自由制作／テンプレート／掲載先</h3>
              <div className="choices">
                {modes.map((s, i) => (
                  <button
                    key={s}
                    aria-pressed={mode === i}
                    onClick={() => {
                      if (mode === i) return;
                      method(i);
                      compare(false);
                      if (i === 3 && mode !== 1) {
                        theme(0);
                        design(themes[0].values);
                        layout(6);
                      }
                      view(0);
                      replaceImages(new Map());
                      error("");
                      if (!explicit || bg === 1) background(i === 1 ? 1 : 2);
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {mode === 2 ? (
                <label>
                  原寸で配置
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => files(Array.from(e.target.files ?? []))}
                  />
                </label>
              ) : (
                <>
                  <h3>比率と出力サイズ</h3>
                  <div className="choices">
                    {ratios.map((r, i) => (
                      <button
                        key={r}
                        aria-pressed={size === sizes[i]}
                        onClick={() => sizeTo(sizes[i])}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                  <label>
                    プリセット
                    <select
                      value={size}
                      onChange={(e) => sizeTo(e.target.value)}
                    >
                      <option value="">任意サイズ</option>
                      {sizes.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                  <div className="line">
                    {[w, h].map((v, i) => (
                      <label key={i}>
                        {i ? "高さ" : "幅"} px
                        <input
                          type="number"
                          value={v}
                          min={64}
                          max={8192}
                          onChange={(e) => {
                            preset("");
                            (i ? height : width)(e.target.value);
                          }}
                        />
                      </label>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
          {edit && (
            <>
              <button
                aria-pressed={publishing}
                onClick={() => {
                  method(publishing ? 1 : 3);
                  compare(false);
                }}
              >
                掲載先向け制作
              </button>
              <label>
                適用範囲
                <select value={scope} onChange={(e) => range(+e.target.value)}>
                  {scopes.map((s, i) => (
                    <option key={s} value={i}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              {scope === 1 &&
                a.p.pages.map((q, i) => (
                  <label key={q.id}>
                    {i + 1} {q.name}
                    <input
                      type="checkbox"
                      checked={ids.includes(q.id)}
                      onChange={(e) =>
                        pick(
                          e.target.checked
                            ? [...ids, q.id]
                            : ids.filter((id) => id !== q.id),
                        )
                      }
                    />
                  </label>
                ))}
            </>
          )}
          {publishing ? (
            <>
              <Destination
                profiles={settings(a.p).profiles}
                value={dest}
                change={setDest}
              />
              {edit && (
                <p>
                  選択範囲の背景・配色と文字 {result.count ?? 0}{" "}
                  件が対象。役割のない文字は本文扱いです。レイアウトは維持します。
                </p>
              )}
            </>
          ) : (
            <>
              <label>
                背景
                <select
                  value={bg}
                  onChange={(e) => {
                    background(+e.target.value);
                    choose(true);
                  }}
                >
                  {names.map((n, i) =>
                    (i || edit) && (i !== 1 || template) ? (
                      <option key={n} value={i}>
                        {n}
                      </option>
                    ) : null,
                  )}
                </select>
              </label>
              <Sampler
                target={"背景色"}
                apply={(c) => {
                  color(c);
                  background(6);
                  choose(true);
                }}
              />
              {bg === 6 && (
                <div className="line">
                  <input
                    type="color"
                    aria-label="背景色"
                    value={/^#[\da-f]{6}$/i.test(hex) ? hex : "#ffffff"}
                    onChange={(e) => color(e.target.value)}
                  />
                  <input
                    aria-label="背景HEX"
                    maxLength={7}
                    value={hex}
                    onChange={(e) => color(e.target.value)}
                  />
                </div>
              )}
            </>
          )}
          {!publishing && bg === 4 && (
            <p>市松模様は確認用です。PNGの背景は透明になります。</p>
          )}
          {template && (
            <>
              <h3>テンプレート</h3>
              <input
                type="search"
                placeholder="テーマ・配置を検索"
                aria-label="テンプレート検索"
                value={search}
                onChange={(e) => query(e.target.value)}
              />
              <label>
                テーマ
                <select value={ti} onChange={(e) => pickTheme(+e.target.value)}>
                  {edit && <option value={-1}>変更しない</option>}
                  {ti === -2 && <option value={-2}>カスタム</option>}
                  {themes.map(
                    (t, i) =>
                      (ti === i || t.name.includes(search)) && (
                        <option key={i} value={i}>
                          {t.name}
                        </option>
                      ),
                  )}
                </select>
              </label>
              <div className="line">
                {[d.bg, d.main, d.sub, d.accent, d.body].map((c, i) => (
                  <i key={i} style={{ background: c }} />
                ))}
                <button onClick={() => changeTheme(variant(d))}>
                  配色違い
                </button>
              </div>
              <Tokens d={d} change={(v) => changeTheme(v)} />
              {!edit && (
                <label>
                  作品構成
                  <select
                    value={si}
                    onChange={(e) => {
                      setIndex(+e.target.value);
                      load(undefined);
                      view(0);
                      if (li < 0) layout(2);
                    }}
                  >
                    <option value={-1}>単ページ</option>
                    {sets.map(([s], i) => (
                      <option key={s} value={i}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {si < 0 && (
                <label>
                  レイアウト
                  <select
                    value={li}
                    onChange={(e) => {
                      layout(+e.target.value);
                      load(undefined);
                      if (!edit) view(0);
                    }}
                  >
                    {(edit || custom) && (
                      <option value={-1}>
                        {custom ? "自作 " + custom.kind : "変更しない"}
                      </option>
                    )}
                    {layouts.map(
                      (l, i) =>
                        (li === i || l.name.includes(search)) && (
                          <option key={i} value={i}>
                            {i + 1}　{l.name}・推奨 {l.ratio}
                          </option>
                        ),
                    )}
                  </select>
                </label>
              )}
              {si < 0 && (
                <LayoutPicker
                  id={li}
                  d={d}
                  search={search}
                  onChange={(i) => {
                    layout(i);
                    load(undefined);
                    if (!edit) view(0);
                  }}
                />
              )}
              {si >= 0 && <p>{p?.pages.map((q) => q.name).join(" → ")}</p>}
              {!edit && (
                <label>
                  画像（選択順・複数可）
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={(e) => files(Array.from(e.target.files ?? []))}
                  />
                </label>
              )}
              <details open={!edit}>
                <summary>作品情報・人物（作品全体）</summary>
                <Content
                  b={brief}
                  assets={
                    edit ? a.p.assets : [...media.values()].map((m) => m.asset)
                  }
                  set={setBrief}
                />
              </details>
              {edit && (
                <>
                  <details>
                    <summary>部分適用とページ固定</summary>
                    <p>
                      左は適用対象、右は現在ページでの固定です。固定を外してテーマを選ぶと再連動します。
                    </p>
                    <label>
                      現在ページの背景を固定
                      <input
                        type="checkbox"
                        checked={fixBg}
                        onChange={(e) => fixBackground(e.target.checked)}
                      />
                    </label>
                    {groups.map((k) => (
                      <div className="line" key={k}>
                        <label>
                          <input
                            type="checkbox"
                            checked={parts.includes(k)}
                            onChange={(e) =>
                              partsSet(
                                e.target.checked
                                  ? [...parts, k]
                                  : parts.filter((v) => v !== k),
                              )
                            }
                          />
                          {k}
                        </label>
                        <label>
                          固定
                          <input
                            type="checkbox"
                            aria-label={k + "固定"}
                            checked={pins.includes(k)}
                            onChange={(e) =>
                              pin(
                                e.target.checked
                                  ? [...pins, k]
                                  : pins.filter((v) => v !== k),
                              )
                            }
                          />
                        </label>
                      </div>
                    ))}
                  </details>
                  <details>
                    <summary>個別固定・未配置（現在ページ）</summary>
                    <p>
                      固定したレイヤーはテーマと配置の変更から除外します。解除して再適用すると連動します。
                    </p>
                    {targets.map((l) => (
                      <div className="binding" key={l.id}>
                        <strong>
                          {l.name} {l.type === "text" && l.text.slice(0, 16)}
                        </strong>
                        <label>
                          固定
                          <input
                            type="checkbox"
                            checked={fixed[l.id] ?? !!l.mark?.fixed}
                            onChange={(e) =>
                              lock({ ...fixed, [l.id]: e.target.checked })
                            }
                          />
                        </label>
                        {l.mark?.role && l.type === "text" && (
                          <label>
                            情報連動
                            <input
                              type="checkbox"
                              checked={!(privateText[l.id] ?? l.mark.private)}
                              onChange={(e) =>
                                unlink({
                                  ...privateText,
                                  [l.id]: !e.target.checked,
                                })
                              }
                            />
                          </label>
                        )}
                        {l.mark?.parked && (
                          <button
                            aria-pressed={back.includes(l.id)}
                            onClick={() =>
                              restore(
                                back.includes(l.id)
                                  ? back.filter((id) => id !== l.id)
                                  : [...back, l.id],
                              )
                            }
                          >
                            未配置から戻す
                          </button>
                        )}
                      </div>
                    ))}
                    {a.chosen.some((l) => l.template) && (
                      <button
                        aria-pressed={reset}
                        onClick={() => revert(!reset)}
                      >
                        選択をテンプレート適用時に戻す
                      </button>
                    )}
                  </details>
                </>
              )}
              <details>
                <summary>自作の保存・共有</summary>
                <label>
                  種類
                  <select
                    value={kind}
                    onChange={(e) => saveKind(e.target.value as Recipe["kind"])}
                  >
                    {kinds.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
                <p>
                  役割・位置・サイズと共通デザインを保存。グループ内部、個別加工、持込素材は対象外です。作品全体の保存には作品ZIPを使います。
                </p>
                <div className="line">
                  <button onClick={() => save(false)}>端末に保存</button>
                  <button onClick={() => save(true)}>内容なしJSON</button>
                </div>
                <label>
                  デザイン読込
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        if (f.size > 1000000) throw Error("1MB以内です");
                        use(recipe.parse(JSON.parse(await f.text())));
                        error("");
                      } catch {
                        error("デザイン形式またはページ数を確認してください");
                      }
                    }}
                  />
                </label>
                {stored.map(({ name, data }, i) => (
                  <div key={i} className="line">
                    <button
                      onClick={() => {
                        try {
                          use(data);
                          error("");
                        } catch (e) {
                          error(String(e));
                        }
                      }}
                    >
                      {data.kind}　{name}
                    </button>
                    <button
                      onClick={() => {
                        if (confirm("保存したデザインを削除しますか？")) {
                          const next = stored.filter((_, j) => i !== j);
                          try {
                            localStorage.setItem(key, JSON.stringify(next));
                            store(next);
                          } catch (e) {
                            error(String(e));
                          }
                        }
                      }}
                    >
                      削除
                    </button>
                  </div>
                ))}
              </details>
            </>
          )}
        </fieldset>
        <footer>
          {err && <small role="alert">{err}</small>}
          <button onClick={close} disabled={busy}>
            キャンセル
          </button>
          <button
            className="primary"
            disabled={!p || busy || before}
            onClick={commit}
          >
            {edit ? "変更を確定" : "作成して編集"}
          </button>
        </footer>
      </div>
    </Modal>
  );
}
