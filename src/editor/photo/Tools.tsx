import { Sampler } from "../Sampler";
import { useState, useRef } from "react";
import type { Studio } from "../studio";
import type { Layer } from "../model";
import { NumberField } from "../ui";
import { arrange, layouts, band } from "./layouts";
import {
  blendLabels,
  composites,
  defaults,
  effects,
  fades,
  masks,
  presets,
  type Effects,
  type Photo,
} from "./settings";
import { Info } from "./Info";
import {
  Move,
  Crop,
  Blend,
  SlidersHorizontal,
  Sun,
  Scissors,
  Sparkles,
  Scan,
} from "lucide-react";
const accept = "image/png,image/jpeg,image/webp,image/gif";
export function Assets({ a, done }: { a: Studio; done: () => void }) {
  const [kind, set] = useState(0);
  const assets = a.p.assets;
  return (
    <>
      <div className="bands">
        <button
          onClick={() => {
            a.edit((s) => band(s, false));
            done();
          }}
        >
          半透明帯
        </button>
        <button
          onClick={() => {
            a.edit((s) => band(s, true));
            done();
          }}
        >
          グラデーション帯
        </button>
      </div>
      <details className="assetPanel">
        <summary>画像素材・レイアウト　{assets.length}</summary>
        <p>
          PNG・JPEG・WebP・GIF（先頭）。複数選択、ドロップ、貼り付けに対応。HEICはPNGかJPEGへ変換してください。
        </p>
        {!!assets.length && (
          <>
            <div className="assetList">
              {assets.map((x, i) => (
                <button
                  key={x.id}
                  onClick={() => {
                    a.reuse(x);
                    done();
                  }}
                  title={x.name}
                >
                  {i + 1}　{x.name}
                </button>
              ))}
            </div>
            <label>
              配置
              <select
                aria-label="画像レイアウト"
                value={kind}
                onChange={(e) => set(+e.target.value)}
              >
                {layouts.map((v, i) => (
                  <option value={i} key={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="wide"
              onClick={() => {
                a.edit((s) => arrange(s, kind, assets));
                done();
              }}
            >
              レイアウトを追加
            </button>
            <p>
              作品の画像を上から順に配置します。不足分は同じ素材を使い、枠ごとに編集できます。各枠の「差し替え」で変更できます。
            </p>
          </>
        )}
      </details>
    </>
  );
}
const tabs = [
  ["内部", Move],
  ["マスク", Crop],
  ["フェード", Blend],
  ["切り抜き", Scissors],
  ["色調", SlidersHorizontal],
  ["質感", Sun],
  ["縁と影", Scan],
  ["特殊", Sparkles],
] as const;
type Numeric = [keyof Effects, string, number?, number?];
const sections: Numeric[][] = [
  [
    ["brightness", "明るさ", -100],
    ["contrast", "コントラスト", -100],
    ["saturation", "彩度", -100],
    ["hue", "色相", -180, 180],
    ["temperature", "色温度", -100],
    ["tint", "色かぶり", -100],
    ["mono", "モノクロ"],
    ["sepia", "セピア"],
    ["duo", "二色化"],
    ["invert", "色反転"],
  ],
  [
    ["blur", "ぼかし", 0, 48],
    ["partial", "部分ぼかし", 0, 48],
    ["sharpen", "シャープ"],
    ["soft", "ソフトフォーカス"],
    ["vignette", "ビネット"],
    ["grain", "フィルム粒子"],
  ],
  [
    ["shadow", "影の濃さ"],
    ["shadowX", "影の横位置", -120, 120],
    ["shadowY", "影の縦位置", -120, 120],
    ["shadowBlur", "影ぼかし", 0, 60],
    ["stroke", "輪郭線", 0, 50],
    ["glow", "外側発光", 0, 70],
  ],
  [
    ["reflection", "鏡面反射"],
    ["echo", "残像"],
    ["shift", "色ずれ", 0, 50],
    ["glitch", "グリッチ"],
    ["silhouette", "影絵"],
    ["mosaic", "モザイク"],
    ["scratch", "フィルム傷"],
    ["local", "部分着色"],
  ],
];
const zones: Numeric[] = [
  ["cx", "部分の中心X"],
  ["cy", "部分の中心Y"],
  ["radius", "部分の半径"],
];
const base = defaults();
export function ImageTools({ a, l }: { a: Studio; l: Layer }) {
  const [tab, setTab] = useState(-1),
    file = useRef<HTMLInputElement>(null),
    [name, setName] = useState("");
  const ph = l.photo ?? base;
  function update(part: keyof Photo, patch: object, t?: object) {
    a.photo((p) => Object.assign(p[part], patch), t);
  }
  function reset(part: "content" | "mask" | "cut" | "fade" | "double") {
    a.photo((p) => Object.assign(p, { [part]: defaults()[part] }));
  }
  function number<
    T extends "content" | "mask" | "fade" | "cut" | "fx" | "double",
  >(part: T, key: keyof Photo[T], label: string, min = 0, max = 100, step = 1) {
    return (
      <NumberField
        key={part + String(key)}
        label={label}
        min={min}
        max={max}
        slider
        step={step}
        value={Number(ph[part][key])}
        reset={() => update(part, { [key]: base[part][key] })}
        onValue={(v, g) => update(part, { [key]: v }, g)}
      />
    );
  }
  function check(part: "content" | "mask" | "cut", key: string, label: string) {
    const value = !!Reflect.get(ph[part], key);
    return (
      <label>
        {label}
        <input
          type="checkbox"
          checked={value}
          onChange={() => update(part, { [key]: !value })}
        />
      </label>
    );
  }
  function color(key: keyof Effects | "color", label: string) {
    const part = key === "color" ? "cut" : "fx";
    return (
      <label>
        {label}
        <input
          type="color"
          aria-label={label}
          value={key === "color" ? ph.cut.color : String(ph.fx[key])}
          onChange={(e) => update(part, { [key]: e.target.value })}
        />
        <Sampler target={label} apply={(c) => update(part, { [key]: c })} />
      </label>
    );
  }
  function select(
    part: "content" | "mask" | "fade" | "fx" | "double",
    key: string,
    label: string,
    opts: readonly string[],
    names: readonly string[] = opts,
  ) {
    return (
      <label>
        {label}
        <select
          aria-label={label}
          value={Reflect.get(ph[part], key) as string}
          onChange={(e) =>
            update(part, {
              [key]: e.target.value,
              ...(part === "mask" && key === "kind"
                ? { vector: undefined }
                : {}),
            })
          }
        >
          {opts.map((v, i) => (
            <option key={v} value={v}>
              {names[i]}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function tool(t: Studio["tool"], name: string) {
    return (
      <button
        type="button"
        aria-pressed={a.toolMode === t}
        onClick={() => a.setTool(a.toolMode === t ? "frame" : t)}
      >
        {name}
      </button>
    );
  }
  function source(part: "mask" | "double", title: string) {
    return (
      <label>
        {title}
        <select
          aria-label={title}
          value={ph[part].asset || ""}
          onChange={(e) => update(part, { asset: e.target.value || undefined })}
        >
          <option value="">なし</option>
          {a.p.assets.map((v) => (
            <option key={v.id} value={v.id}>
              {v.name}
            </option>
          ))}
        </select>
      </label>
    );
  }
  function clear() {
    if (tab < 4) {
      reset((["content", "mask", "fade", "cut"] as const)[tab]);
      a.setTool("frame");
      return;
    }
    a.photo((p) => {
      const keys = sections[tab - 4].map((x) => x[0]);
      if (tab === 4) keys.push("dark", "light");
      if (tab === 5 || tab === 7) keys.push("cx", "cy", "radius", "seed");
      if (tab === 6) keys.push("shadowColor", "strokeColor", "glowColor");
      if (tab === 7) {
        keys.push("localColor", "silhouetteColor");
        p.double = defaults().double;
      }
      for (const key of keys) Object.assign(p.fx, { [key]: base.fx[key] });
    });
  }
  const transform = tab === 0 ? "content" : "mask";
  return (
    <section className="imageTools">
      <div className="switchImage">
        <Info a={a} l={l} />
        <button onClick={() => file.current?.click()}>差し替え</button>
        <input
          type="file"
          ref={file}
          hidden
          accept={accept}
          aria-label="差し替え画像"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (
              f &&
              confirm(
                "マスク・内部配置・加工を保って画像を差し替えます。比率が違うと余白や切り抜きが変わります。続けますか？",
              )
            )
              await a.addImages([f], l.id);
          }}
        />
      </div>
      <div className="bands placement">
        <button onClick={() => a.positionImage(true)}>原寸で配置</button>
        <button onClick={() => a.positionImage(false)}>
          {a.page.blocks.some((b) => b.layers.includes(l))
            ? "ブロックに収める"
            : "ページに収める"}
        </button>
      </div>
      <small>比率を保ち中央に配置し、回転と内部配置を戻します。</small>
      <div className="imageTabs">
        {tabs.map(([name, Icon], i) => (
          <button
            key={name}
            aria-pressed={tab === i}
            onClick={(e) => {
              const el = e.currentTarget.parentElement!;
              setTab(tab === i ? -1 : i);
              a.setTool("frame");
              if (i !== tab && matchMedia("(max-width:860px)").matches)
                requestAnimationFrame(() =>
                  el.scrollIntoView({ block: "start" }),
                );
            }}
          >
            <Icon />
            {name}
          </button>
        ))}
      </div>
      {tab >= 0 && (
        <div className="photoFields">
          <h3>
            {tabs[tab][0]}
            <button onClick={clear}>カテゴリをリセット</button>
          </h3>
          {tab < 2 && (
            <>
              <div className="bands">
                {tool(
                  transform,
                  tab ? "マスクを直接操作" : "内部画像を直接操作",
                )}
                {tool("frame", "枠を操作")}
              </div>
              {tab === 0 ? (
                <>
                  {select("content", "fit", "収め方", [
                    "全体",
                    "切り抜き",
                    "伸縮",
                  ])}
                  {number("content", "zoom", "内部倍率", 1, 2000)}
                  {!ph.legacy && (
                    <details>
                      <summary>詳細設定 ・ 縮小時の補間</summary>
                      {check(
                        "content",
                        "detail",
                        "細線の縞を抑える（Lanczos3）",
                      )}
                      <p>
                        強い縮小時に適用します。標準は面積平均です。輪郭に薄い縁が出る場合はオフにしてください。
                      </p>
                    </details>
                  )}
                  {ph.legacy && (
                    <button
                      className="wide"
                      onClick={() => a.photo((p) => (p.legacy = false))}
                    >
                      旧版の補間から面積平均に変更
                    </button>
                  )}
                </>
              ) : (
                <>
                  {ph.mask.vector ? (
                    <button
                      onClick={() => update("mask", { vector: undefined })}
                    >
                      図形マスク「{ph.mask.vector.shape}」を解除
                    </button>
                  ) : (
                    select("mask", "kind", "マスク形状", masks)
                  )}
                  {number("mask", "width", "マスク幅", 1, 500)}
                  {number("mask", "height", "マスク高", 1, 500)}
                  {ph.mask.kind === "角丸" &&
                    number("mask", "round", "角丸半径")}
                  {["台形", "平行四辺形", "斜めカット"].includes(
                    ph.mask.kind,
                  ) && number("mask", "slant", "傾き", -80, 80)}
                  {number("mask", "feather", "輪郭ぼかし", 0, 64)}
                  {source("mask", "画像のαで交差")}
                </>
              )}
              {number(transform, "x", tab ? "マスクX" : "内部X", -500, 500)}
              {number(transform, "y", tab ? "マスクY" : "内部Y", -500, 500)}
              {number(
                transform,
                "angle",
                tab ? "マスク角度" : "内部角度",
                -180,
                180,
              )}
              <div className="line">
                {check(transform, "flipX", "左右反転")}
                {check(transform, "flipY", "上下反転")}
              </div>
              <p>
                位置と寸法は枠に対する％、角度は度。枠の外側は切り抜きます。
              </p>
            </>
          )}
          {tab === 2 && (
            <>
              {select("fade", "direction", "方向", fades)}
              {select("fade", "method", "方式", ["透明度", "背景色"])}
              {number("fade", "start", "開始位置")}
              {number("fade", "range", "範囲", 1)}
              {number("fade", "strength", "強度")}
              <details>
                <summary>詳細設定 ・ カーブと保護範囲</summary>
                {number("fade", "curve", "カーブ", 0.2, 4, 0.1)}
                {number("fade", "protect", "保護半径")}
                {!!ph.fade.protect && (
                  <>
                    {number("fade", "x", "保護X")}
                    {number("fade", "y", "保護Y")}
                  </>
                )}
              </details>
              <p>
                {ph.fade.method === "透明度"
                  ? "下のレイヤーが透けて見えます。"
                  : "画像の色をページ背景色に近づけます。透明度は保ちます。"}
              </p>
            </>
          )}
          {tab === 3 && (
            <>
              <div className="bands">
                {tool("erase", "消しゴム")}
                {tool("restore", "復元ブラシ")}
                {tool("polygon", "自由形状")}
              </div>
              <p>
                選んだ後、画像の上をなぞります。自由形状は囲った内側を残します。復元ブラシは消しゴムの範囲を戻します。
              </p>
              <NumberField
                label="ブラシ径"
                slider
                min={1}
                max={100}
                value={a.brushSize}
                onValue={(v) => {
                  a.brushSize = v;
                  a.notify();
                }}
                reset={() => {
                  a.brushSize = 8;
                  a.notify();
                }}
              />
              {check("cut", "key", "指定色を透明化")}
              {color("color", "指定色")}
              {number("cut", "tolerance", "色差の許容範囲")}
              {number("cut", "softness", "境界のなじみ")}
            </>
          )}
          {tab >= 4 && (
            <>
              {sections[tab - 4]
                .slice(0, 3)
                .map(([key, name, min, max]) =>
                  number("fx", key, name, min, max),
                )}
              {tab === 4 && (
                <>
                  <div className="presetGrid">
                    {Object.entries(presets).map(([name, patch]) => (
                      <button
                        key={name}
                        onClick={() =>
                          a.photo((p) => (p.fx = effects.parse(patch)))
                        }
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                  <p>
                    プリセットは色調・質感・縁と影・特殊の数値と色をまとめて変更します。
                  </p>
                  <div className="line">
                    <input
                      placeholder="自作設定の名前"
                      aria-label="自作設定名"
                      maxLength={60}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                    <button
                      disabled={!name.trim()}
                      onClick={() => {
                        a.edit((s) =>
                          s.project.looks.push({
                            name: name.trim(),
                            fx: structuredClone(ph.fx),
                          }),
                        );
                        setName("");
                      }}
                    >
                      作品に保存
                    </button>
                  </div>
                  {a.p.looks.map((o, i) => (
                    <div className="line" key={i}>
                      <button
                        onClick={() =>
                          a.photo((p) => (p.fx = structuredClone(o.fx)))
                        }
                      >
                        {o.name}
                      </button>
                      <button
                        onClick={() =>
                          a.edit((s) => s.project.looks.splice(i, 1))
                        }
                      >
                        設定を削除
                      </button>
                    </div>
                  ))}
                  {select("fx", "order", "加工順序", [
                    "色調 → 質感 → 特殊",
                    "特殊 → 質感 → 色調",
                    "質感 → 色調 → 特殊",
                  ])}
                </>
              )}
              {tab === 7 && (
                <>
                  {source("double", "二重露光")}
                  {ph.double.asset && (
                    <>
                      {number("double", "opacity", "露光の強さ")}
                      {select(
                        "double",
                        "blend",
                        "露光の合成",
                        composites,
                        blendLabels,
                      )}
                    </>
                  )}
                </>
              )}
              <details key={tab}>
                <summary>
                  詳細設定 ・{" "}
                  {sections[tab - 4]
                    .slice(3)
                    .map((x) => x[1])
                    .join("、")}
                </summary>
                {sections[tab - 4]
                  .slice(3)
                  .map(([key, name, min, max]) =>
                    number("fx", key, name, min, max),
                  )}
                {tab === 4 && (
                  <>
                    {color("dark", "暗部色")}
                    {color("light", "明部色")}
                  </>
                )}
                {tab === 6 && (
                  <>
                    {color("shadowColor", "影の色")}
                    {color("strokeColor", "輪郭色")}
                    {color("glowColor", "発光色")}
                    <button
                      className="wide"
                      onClick={() =>
                        update("fx", {
                          stroke: 12,
                          strokeColor: "#ffffff",
                          shadow: 52,
                        })
                      }
                    >
                      ステッカーにする
                    </button>
                  </>
                )}
                {tab === 7 && (
                  <>
                    {color("silhouetteColor", "影絵の色")}
                    {color("localColor", "部分着色の色")}
                  </>
                )}
                {(tab === 5 || tab === 7) && (
                  <>
                    {zones.map(([key, name]) => number("fx", key, name))}
                    {number("fx", "seed", "乱数シード", 1, 999999)}
                  </>
                )}
              </details>
            </>
          )}
          <button
            className="wide"
            onClick={(e) =>
              e.currentTarget
                .closest(".imageTools")
                ?.querySelector(".imageTabs")
                ?.scrollIntoView({ block: "start" })
            }
          >
            加工メニューに戻る
          </button>
        </div>
      )}
    </section>
  );
}
