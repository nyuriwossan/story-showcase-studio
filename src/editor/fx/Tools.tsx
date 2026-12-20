import { Sampler } from "../Sampler";
import { audition } from "../Trial";
import { useEffect, useRef, useState } from "react";
import { Sparkles, Shuffle, Trash2 } from "lucide-react";
import { catalog, material, placements, presets, type FX } from "./catalog";
import { drawEffect } from "./draw";
import { add, applySet, saveSet } from "./actions";
import {
  descendants,
  makeLayer,
  roots,
  type Layer,
  type Session,
} from "../model";
import { prepare } from "../storage";
import type { Studio } from "../studio";
import { NumberField, IconButton } from "../ui";
import "./tools.css";

const lightBackground = (id: string) =>
  [39, 45, 46, 47, 48, 61, 62, 66, 87, 96, 99].includes(+id.slice(2));
const storeKey = "story-showcase-studio:" + import.meta.env.MODE + ":v9:fx:";
function readList(key: string): string[] {
  try {
    const items = JSON.parse(localStorage.getItem(storeKey + key) ?? "[]");
    return Array.isArray(items)
      ? items.filter((id) => typeof id === "string")
      : [];
  } catch {
    return [];
  }
}
function persist(key: string, items: string[]) {
  try {
    localStorage.setItem(storeKey + key, JSON.stringify(items));
  } catch {
    /* private browsing */
  }
}
function remember(id: string) {
  persist(
    "recent",
    [id, ...readList("recent").filter((x) => x !== id)].slice(0, 24),
  );
}
function Thumb({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const d = material(id),
      c = ref.current!,
      g = c.getContext("2d")!;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        const bg = g.createLinearGradient(0, 0, 200, 104);
        bg.addColorStop(0, lightBackground(id) ? "#fbcabe" : "#162340");
        bg.addColorStop(1, lightBackground(id) ? "#998793" : "#53637a");
        g.fillStyle = bg;
        g.fillRect(0, 0, 200, 104);
        if (id === "FX072") {
          g.fillStyle = "#86ffe8";
          g.font = "bold 76px sans-serif";
          g.fillText("FX", 48, 79);
        }
        g.save();
        g.translate(100, 52);
        g.scale(0.25, 0.25);
        drawEffect(
          g,
          makeLayer("effect", "", { w: 800, h: 416, effect: d.initial }),
          new Map(),
          "#162340",
          false,
          "proof",
        );
        g.restore();
      },
      { rootMargin: "90px" },
    );
    observer.observe(c);
    return () => observer.disconnect();
  }, [id]);
  return <canvas width={200} height={104} ref={ref} aria-hidden />;
}
export function Gallery({ a, done }: { a: Studio; done: () => void }) {
  const [expanded, expand] = useState(false),
    [category, set] = useState("すべて"),
    file = useRef<HTMLInputElement>(null);
  function perform(action: (s: Session) => void) {
    a.edit(action);
    if (!a.warning) done();
  }
  async function upload(files: File[]) {
    if (!files.length) return;
    const key = a.p.id,
      page = a.page.id;
    try {
      if (files.length > 12) throw Error("一度に12枚まで登録できます");
      if (files.reduce((bytes, f) => bytes + f.size, 0) > 75000000)
        throw Error("一度に登録できる粒子は合計75MBまでです");
      const media = [];
      let pixels = 0;
      for (const f of files) {
        const m = await prepare(f, f.name, true);
        pixels += m.asset.width * m.asset.height;
        if (pixels > 25000000)
          throw Error(
            "一度の登録は合計2500万画素までです。分けて登録してください",
          );
        media.push(m);
      }
      if (key !== a.p.id || page !== a.page.id || a.busy) return;
      const ids = [...new Set(media.map((m) => m.asset.id))];
      for (const m of media) a.lib.set(m.asset.id, m);
      perform((s) => {
        for (const id of ids) {
          if (!s.project.assets.some((v) => v.id === id))
            s.project.assets.push(a.lib.get(id)!.asset);
          const list = (s.project.particles ??= []);
          if (!list.includes(id)) list.push(id);
        }
        add(
          s,
          "user",
          ids.map((asset) => ({ asset, weight: 50 })),
        );
      });
    } catch (e) {
      a.fail(e);
    }
  }
  const [query, search] = useState(""),
    [pins, pin] = useState(() => readList("pins"));
  const recent = readList("recent");
  const list = catalog.filter((d) => d.id !== "user");
  return (
    <details
      className="fx shelf"
      onToggle={(e) => expand(e.currentTarget.open)}
    >
      <summary>
        <Sparkles /> エフェクトを追加
      </summary>
      <label>
        カテゴリ
        <select
          aria-label="効果カテゴリ"
          value={category}
          onChange={(e) => set(e.target.value)}
        >
          {[
            "すべて",
            "お気に入り",
            "使用履歴",
            ...new Set(list.map((d) => d.category)),
          ].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      <label>
        検索
        <input
          aria-label="効果を検索"
          type="search"
          placeholder="名前・タグ・ID"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="tiles fxCards">
        {list
          .filter(
            (d) =>
              (category === "すべて" ||
                category === d.category ||
                (category === "お気に入り" && pins.includes(d.id)) ||
                (category === "使用履歴" && recent.includes(d.id))) &&
              [d.id, ...d.tags]
                .join(" ")
                .toLowerCase()
                .includes(query.trim().toLowerCase()),
          )
          .sort((a, b) =>
            category === "使用履歴"
              ? recent.indexOf(a.id) - recent.indexOf(b.id)
              : 0,
          )
          .map((d) => (
            <div key={d.id}>
              <button
                aria-pressed={
                  a.trial ? a.trial.key === d.id : a.single?.effect?.id === d.id
                }
                title={d.id + " " + d.tags.join("・")}
                onClick={() =>
                  audition(
                    a,
                    d.name,
                    (s) => add(s, d.id),
                    () => remember(d.id),
                  )
                }
              >
                {expanded && <Thumb id={d.id} />}
                {d.name}
              </button>
              <button
                className="fxPin"
                aria-label={d.name + "のお気に入り"}
                aria-pressed={pins.includes(d.id)}
                onClick={() => {
                  const next = pins.includes(d.id)
                    ? pins.filter((x) => x !== d.id)
                    : [...pins, d.id];
                  pin(next);
                  persist("pins", next);
                }}
              >
                {pins.includes(d.id) ? "★" : "☆"}
              </button>
            </div>
          ))}
      </div>
      <h3>組み合わせ</h3>
      <div className="tiles">
        {presets.map((d) => (
          <button
            key={d.name}
            aria-pressed={a.trial?.key === "FX:" + d.name}
            onClick={() =>
              audition(
                a,
                d.name,
                (s) => d.ids.forEach((id) => add(s, id, [], d.name)),
                () => d.ids.forEach(remember),
                true,
              )
            }
          >
            {d.name}
          </button>
        ))}
      </div>
      {a.p.sets?.map((d, i) => (
        <div className="line" key={i}>
          <button
            onClick={() =>
              audition(a, d.name, (s) => applySet(s, d), undefined, true)
            }
          >
            {d.name} · {d.layers.length}枚
          </button>
          <IconButton
            icon={Trash2}
            name={d.name + "を削除"}
            onClick={() => a.edit((s) => s.project.sets!.splice(i, 1))}
          />
        </div>
      ))}
      <h3>作品の粒子ライブラリ</h3>
      <p>
        静止画を複数選ぶと混合します。権利を確認してから作品ZIPを共有してください。
      </p>
      <input
        ref={file}
        hidden
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp"
        aria-label="粒子画像"
        onChange={(e) => {
          void upload(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
      <button className="dashed" onClick={() => file.current?.click()}>
        画像を粒子にする
      </button>
      {a.p.particles?.map((asset, i) => (
        <div className="line" key={asset}>
          <button
            onClick={() =>
              perform((s) => add(s, "user", [{ asset, weight: 50 }]))
            }
          >
            {a.lib.get(asset)?.asset.name}
          </button>
          <IconButton
            icon={Trash2}
            name="未使用粒子を削除"
            onClick={() => a.edit((s) => s.project.particles!.splice(i, 1))}
          />
        </div>
      ))}
    </details>
  );
}

export function EffectTools({ l, a }: { l: Layer; a: Studio }) {
  const f = l.effect!,
    initial = l.initial.effect!,
    d = material(f.id),
    k = d.source,
    pattern = d.rendererKind === "模様",
    grain = d.rendererKind === "質感",
    warp = k === "glitch",
    stamps = !pattern && !grain;
  const [includeHidden, setHidden] = useState(false);
  const [message, show] = useState(""),
    token = useRef({});
  function patch(v: Partial<FX>, g?: object) {
    const effect = { ...f, ...structuredClone(v) };
    if (effect.min > effect.max) {
      if (v.min != null) effect.max = effect.min;
      else effect.min = effect.max;
    }
    for (const key of ["hole", "region"] as const)
      if (v[key]) {
        const b = effect[key];
        b.w = Math.min(b.w, 100 - b.x);
        b.h = Math.min(b.h, 100 - b.y);
      }
    a.patch({ effect }, g);
  }
  function num(
    key: keyof FX,
    label: string,
    min = 0,
    max = 100,
    slider = true,
  ) {
    return (
      <NumberField
        label={label}
        value={f[key] as number}
        min={min}
        max={max}
        slider={slider}
        onValue={(n, g) => patch({ [key]: Math.round(n) }, g)}
        reset={() => patch({ [key]: initial[key] })}
      />
    );
  }
  function choice(key: keyof FX, label: string, opts: readonly string[]) {
    return (
      <label>
        {label}
        <select
          aria-label={label}
          value={String(f[key])}
          onChange={(e) => patch({ [key]: e.target.value })}
        >
          {opts.map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
    );
  }
  useEffect(
    () => () => {
      if (a.range?.id === l.id) a.range = null;
    },
    [l.id],
  );
  function rect(key: "region" | "hole") {
    return (
      <>
        <button
          className="dashed"
          aria-pressed={a.range?.key === key && !a.range.whole && !a.range.mask}
          onClick={() => {
            a.range =
              a.range?.key === key && !a.range.whole && !a.range.mask
                ? null
                : { id: l.id, key };
            a.notify();
          }}
        >
          {key === "hole" ? "除外" : "配置"}枠をプレビューで指定
        </button>
        {(["x", "y", "w", "h"] as const).map((v, i) => (
          <NumberField
            key={v}
            label={
              (key === "region" ? "配置" : "除外") +
              ["左", "上", "幅", "高"][i] +
              " %"
            }
            value={f[key][v]}
            min={i >= 2 ? 1 : 0}
            max={i < 2 ? 99 : 100}
            slider
            onValue={(n, g) => patch({ [key]: { ...f[key], [v]: n } }, g)}
            reset={() => patch({ [key]: { ...f[key], [v]: initial[key][v] } })}
          />
        ))}
      </>
    );
  }
  function reset(...keys: (keyof FX)[]) {
    return (
      <button
        onClick={() =>
          patch(Object.fromEntries(keys.map((v) => [v, initial[v]])))
        }
      >
        この項目をリセット
      </button>
    );
  }
  const position =
    f.placement !== "自由範囲" && (stamps || f.placement !== "全面");
  const color = !warp && (k !== "user" || f.tint);
  return (
    <div className="fx tuning">
      <div className="fxDirect">
        <strong>{l.name} だけを操作</strong>
        <button
          className="primary"
          aria-pressed={!!a.range?.whole}
          onClick={() => {
            a.range = a.range?.whole
              ? null
              : { id: l.id, key: "region", whole: true };
            a.notify();
          }}
        >
          効果全体を移動・拡縮
        </button>
        <p>
          指1本で移動、右下の矢印で拡縮。動かすと追従を解除します。2本指は画面の拡大です。
        </p>
        <p>
          配置枠は「配置パターン →
          自由範囲」で指定。枠内を移動、外側から囲み直し。除外枠は「配置・除外範囲」で指定します。
        </p>
      </div>
      <div className="line">
        <strong>
          {d.name} <small>{d.rendererKind}</small>
        </strong>
        <button
          className="shuffle"
          onClick={() =>
            patch({ seed: crypto.getRandomValues(new Uint32Array(1))[0] })
          }
        >
          <Shuffle />
          再配置
        </button>
      </div>
      <label>
        素材を差し替え
        <select
          aria-label="素材を差し替え"
          value={f.id}
          onChange={(e) => {
            const next = material(e.target.value);
            a.edit((s) => {
              const layer = descendants(
                roots(s.project.pages.find((pg) => pg.id === a.page.id)!),
              ).find((v) => v.id === l.id)!;
              for (const v of [layer, layer.initial, layer.template])
                if (v?.effect) {
                  const {
                    target,
                    placement,
                    region,
                    hole,
                    exclude,
                    masks,
                    feather,
                    fade,
                    strength,
                    edge,
                    x,
                    y,
                    width,
                    focus,
                  } = v.effect;
                  const isField =
                    next.rendererKind === "模様" ||
                    next.rendererKind === "質感";
                  v.effect = {
                    ...structuredClone(next.initial),
                    target,
                    placement,
                    region,
                    hole,
                    exclude:
                      isField && exclude !== "なし" ? "描画を抜く" : exclude,
                    masks: isField
                      ? masks?.map((m) =>
                          m.mode === "適用" ? m : { ...m, mode: "描画" },
                        )
                      : masks,
                    feather,
                    fade,
                    strength,
                    edge,
                    x,
                    y,
                    width,
                    focus,
                  };
                }
              layer.name = next.name;
            });
            remember(next.id);
          }}
        >
          {catalog
            .filter((v) => v.id !== "user" || v.id === f.id)
            .map((v) => (
              <option value={v.id} key={v.id}>
                {v.id} {v.name}
              </option>
            ))}
        </select>
      </label>
      <label>
        適用範囲
        <select
          aria-label="適用範囲"
          value={f.target}
          onChange={(e) => patch({ target: e.target.value })}
        >
          <option value="page">ページ全体</option>
          <option value="free">自由範囲・枠を操作</option>
          {a.page.blocks.map((b) => (
            <option value={b.id} key={b.id}>
              ブロック · {b.name}
            </option>
          ))}
          {roots(a.page)
            .filter((x) => x.type === "image")
            .map((x) => (
              <option key={x.id} value={x.id}>
                画像 · {x.name}
              </option>
            ))}
        </select>
      </label>
      <p>
        {f.target === "free"
          ? "枠をドラッグして移動・回転・拡縮。下の位置とサイズで数値調整できます。"
          : "対象の枠に追従中です。効果全体を移動すると自由範囲になります。"}
      </p>
      {warp && (
        <p>
          この下に描いた内容をずらして重ねます。画像の前面で使用してください。
        </p>
      )}
      {choice("placement", "配置パターン", placements)}
      {f.placement === "自由範囲" && rect("region")}
      {!pattern && num("count", "密度", 1, 500)}
      {num(
        "max",
        grain ? "粒度" : pattern ? "模様径" : warp ? "最大幅" : "最大径",
        pattern ? 12 : 1,
        grain ? 30 : 800,
      )}
      {k === "user" && (
        <>
          <h3>混合比率</h3>
          {a.p.particles?.map((asset) => {
            const m = f.mix.find((v) => v.asset === asset);
            return (
              <div key={asset}>
                <label>
                  {a.lib.get(asset)?.asset.name}
                  <input
                    type="checkbox"
                    checked={!!m}
                    disabled={!!m && f.mix.length === 1}
                    onChange={() =>
                      patch({
                        mix: m
                          ? f.mix.filter((v) => v !== m)
                          : [...f.mix, { asset, weight: 50 }],
                      })
                    }
                  />
                </label>
                {m && f.mix.length > 1 && (
                  <NumberField
                    label="比率"
                    value={m.weight}
                    min={1}
                    max={100}
                    slider
                    onValue={(weight, g) =>
                      patch(
                        {
                          mix: f.mix.map((v) =>
                            v === m ? { asset, weight } : v,
                          ),
                        },
                        g,
                      )
                    }
                  />
                )}
              </div>
            );
          })}
          <label>
            シルエット着色
            <input
              type="checkbox"
              checked={f.tint}
              onChange={() => patch({ tint: !f.tint })}
            />
          </label>
        </>
      )}
      {color && (
        <>
          {choice("palette", "配色", ["単色", "順番", "ランダム"])}
          <div className="swatches">
            {f.colors.slice(0, f.palette === "単色" ? 1 : 3).map((c, i) => (
              <span key={i}>
                <input
                  type="color"
                  key={i}
                  aria-label={"効果色" + (i + 1)}
                  value={c}
                  onPointerDown={() => (token.current = {})}
                  onChange={(e) =>
                    patch(
                      {
                        colors: f.colors.map((v, j) =>
                          i === j ? e.target.value : v,
                        ),
                      },
                      token.current,
                    )
                  }
                />
                <Sampler
                  target={"効果色" + (i + 1)}
                  apply={(c) =>
                    patch(
                      { colors: f.colors.map((v, j) => (i === j ? c : v)) },
                      {},
                    )
                  }
                />
              </span>
            ))}
            {reset("colors", "palette")}
          </div>
        </>
      )}
      <details>
        <summary>詳細設定・{d.rendererKind}とシード</summary>
        {stamps && (
          <>
            {num("min", "最小径", 1, 400)}
            {num("variation", "大小の差")}
            {num("scatter", "濃淡の差")}
            {k !== "powder" && k !== "bokeh" && num("spin", "角度の差", 0, 180)}
          </>
        )}
        {!grain &&
          k !== "powder" &&
          k !== "bokeh" &&
          num(
            "angle",
            warp ? "ずらす方向" : k === "splash" ? "飛散方向" : "角度",
            -180,
            180,
          )}
        {(grain || warp || d.rendererKind === "光源" || k === "mist") &&
          num("intensity", grain ? "濃淡" : warp ? "ずらし幅" : "強度", 1)}
        {(k === "mist" || d.rendererKind === "光源") &&
          num("soft", "柔らかさ", 1)}
        {["wave", "splash", "mist"].includes(k) &&
          num(
            "spread",
            pattern ? "間隔" : k === "splash" ? "拡散" : "広がり",
            1,
            180,
          )}
        {["wave", "seal", "glitch", "rays"].includes(k) &&
          num(
            "detail",
            pattern
              ? "反復"
              : warp
                ? "帯の高さ"
                : k === "seal"
                  ? "紋の数"
                  : "光条",
            1,
            32,
          )}
        {(k === "wave" ||
          k === "seal" ||
          f.id === "FX073" ||
          f.id === "FX070") &&
          num("stroke", "線幅", 1, 20)}
        {k === "seal" && (
          <label>
            破線
            <input
              type="checkbox"
              checked={f.dash}
              onChange={() => patch({ dash: !f.dash })}
            />
          </label>
        )}
        {num("blur", "ぼかし", 0, 32)}
        {num("glow", "発光", 0, 60)}
        {reset(
          "min",
          "max",
          "variation",
          "scatter",
          "spin",
          "angle",
          "intensity",
          "soft",
          "spread",
          "detail",
          "stroke",
          "dash",
          "blur",
          "glow",
          "count",
        )}
        <div className="seed">
          {num("seed", "シード", 0, 4294967295, false)}
          <button
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(String(f.seed));
                show("コピーしました");
              } catch {
                show("数値を選択してコピーしてください");
              }
            }}
          >
            シードをコピー
          </button>
          <output>{message}</output>
        </div>
      </details>
      <details>
        <summary>配置・除外範囲</summary>
        {position && (
          <>
            {num("x", "位置 X")}
            {num("y", "位置 Y")}
          </>
        )}
        {position && f.placement !== "全面" && (
          <>
            {num("width", "分布幅", 1)}
            {num("focus", "集中度")}
          </>
        )}
        {choice(
          "exclude",
          "除外",
          stamps
            ? ["なし", "中心を置かない", "描画を抜く", "両方"]
            : ["なし", "描画を抜く"],
        )}
        {f.exclude !== "なし" && (
          <>
            <p>
              左上からの位置と寸法を枠の比率で指定。中心を避けても粒子の端は入ります。描画を抜くと発光まで消えます。
            </p>
            {rect("hole")}
          </>
        )}
        {reset(
          "placement",
          "x",
          "y",
          "width",
          "focus",
          "region",
          "hole",
          "exclude",
          "target",
        )}
      </details>
      <MaskTools key={l.id + f.id} a={a} l={l} stamps={stamps} patch={patch} />
      <details>
        <summary>境界フェード</summary>
        {choice("edge", "減衰方式", ["透明", "背景色"])}
        <p>背景色はページの地色に近づけます。透過PNGでは透明に減衰します。</p>
        {["全周", "上", "右", "下", "左"].map((name, i) => (
          <NumberField
            key={i}
            label={name + " %"}
            min={0}
            max={100}
            slider
            value={i ? f.fade[i - 1] : Math.min(...f.fade)}
            onValue={(n, g) => {
              const fade = [...f.fade] as FX["fade"];
              if (i) fade[i - 1] = n;
              else fade.fill(n);
              patch({ fade }, g);
            }}
          />
        ))}
        {num("strength", "強度")}
        {reset("fade", "strength", "edge")}
      </details>
      <label>
        <input
          type="checkbox"
          checked={includeHidden}
          onChange={(e) => setHidden(e.target.checked)}
        />
        非表示の単独効果もセットに含める
      </label>
      <button
        className="dashed"
        onClick={() => {
          const name = prompt(
            "対象の単独効果レイヤーを重ね順で保存します。セット名を入力してください",
            "自作セット",
          );
          if (name?.trim())
            a.edit((s) => saveSet(s, name.trim(), includeHidden));
        }}
      >
        効果セットを作品に保存
      </button>
    </div>
  );
}

function MaskTools({
  a,
  l,
  stamps,
  patch,
}: {
  a: Studio;
  l: Layer;
  stamps: boolean;
  patch: (v: Partial<FX>) => void;
}) {
  const f = l.effect!,
    masks = f.masks ?? [];
  type Mode = (typeof masks)[number]["mode"];
  const [mode, set] = useState<Mode>("適用");
  const start = (box: boolean, index = masks.length) => {
    a.range = {
      id: l.id,
      key: "region",
      mask: { mode: masks[index]?.mode ?? mode, index, box },
    };
    a.notify();
  };
  return (
    <details>
      <summary>手描き・複数範囲（{masks.length}）</summary>
      <p>
        現在の配置から適用範囲内だけを残します。除外は中心・描画（発光を含む）・両方から選べます。プレビューを囲んで離すと確定します。
      </p>
      <label>
        範囲の種類
        <select
          aria-label="範囲の種類"
          value={mode}
          onChange={(e) => set(e.target.value as Mode)}
        >
          <option>適用</option>
          <option value="描画">除外・描画</option>
          {stamps && (
            <>
              <option value="中心">除外・中心</option>
              <option value="両方">除外・両方</option>
            </>
          )}
        </select>
      </label>
      <div className="line">
        <button disabled={masks.length >= 16} onClick={() => start(false)}>
          手描きで追加
        </button>
        <button disabled={masks.length >= 16} onClick={() => start(true)}>
          矩形で追加
        </button>
      </div>
      {masks.map((m, i) => (
        <div key={i} className="line">
          {i + 1} {m.mode}
          <button onClick={() => start(false, i)}>描き直す</button>
          <button onClick={() => start(true, i)}>矩形</button>
          <button
            onClick={() => patch({ masks: masks.filter((_, j) => i !== j) })}
          >
            削除
          </button>
        </div>
      ))}
      <NumberField
        label="範囲フェード %"
        min={0}
        max={15}
        value={f.feather ?? 0}
        onValue={(feather) => patch({ feather })}
        reset={() => patch({ feather: 0 })}
      />
    </details>
  );
}
