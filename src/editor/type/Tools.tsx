import { direction, formatOf, scaled } from "./transform";
import { useRef, useState } from "react";
import type { Studio } from "../studio";
import type { Layer } from "../model";
import { NumberField } from "../ui";
import {
  snap,
  revise,
  defaults,
  overlaps,
  clearRange,
  plates,
  paths,
  style,
  type Range,
  type Rich,
  type Ruby,
  type Run,
} from "./settings";
import { FontSelect, Fonts } from "./Fonts";
import { Effects, Color } from "./Effects";
import { warnings, prepareFonts } from "./fonts";
import { compose } from "./layout";
import { samples } from "./presets";
import { convert } from "./markdown";
import "./tools.css";
type Props = { a: Studio; l: Layer };
type Patch = (v: Partial<Rich>, g?: object) => void;
const initial = defaults();
function Values({
  r,
  set,
  fields,
}: {
  r: Rich;
  set: Patch;
  fields: [keyof Rich, string, number, number, number?][];
}) {
  return (
    <>
      {fields.map(([key, label, min, max, step]) => (
        <NumberField
          key={key}
          label={label}
          value={r[key] as number}
          min={min}
          max={max}
          step={step}
          slider
          onValue={(n, g) => set({ [key]: n }, g)}
          reset={() => set({ [key]: initial[key] })}
        />
      ))}
    </>
  );
}
function choice(
  label: string,
  options: readonly string[],
  value: string,
  change: (s: string) => void,
) {
  return (
    <label>
      {label}
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}
function Partial({ range, l, set }: { range: Range; l: Layer; set: Patch }) {
  const r = l.rich ?? { ...defaults(), ja: l.font, latin: l.font },
    old = r.rubies.find((b) => overlaps(b, range));
  const [b, ruby] = useState<Ruby>(
    old ?? {
      ...range,
      font: r.ja,
      color: l.fill,
      gap: 2,
      size: 0.5,
      reading: "",
    },
  );
  const [run, update] = useState<Run>({ ...range });
  const runPatch = (p: Partial<Run>) => update({ ...run, ...p });
  const add = (v: Partial<Run>) =>
    set({ runs: [...r.runs, { ...range, ...v }] });
  const apply = (p: Partial<Ruby>) => ruby({ ...b, ...p });
  const text = l.text.slice(range.start, range.end);
  if (!text)
    return <p>「文字内容」で親文字・装飾したい範囲を選択してください。</p>;
  return (
    <>
      <p className="typeTarget">選択中　{text}</p>
      <div className="typeGrid">
        <button onClick={() => add({ weight: 700 })}>太字にする</button>
        <button onClick={() => add({ italic: true })}>斜体にする</button>
        <button
          disabled={/[\r\n]/.test(text)}
          onClick={() =>
            set({ tcy: [...r.tcy.filter((v) => !overlaps(v, range)), range] })
          }
        >
          縦中横を指定
        </button>
        <button onClick={() => set(clearRange(r, range))}>
          選択範囲を解除
        </button>
      </div>
      <details open>
        <summary>ルビ・傍点</summary>
        <label>
          読み
          <input
            maxLength={200}
            value={b.reading}
            onChange={(e) => apply({ reading: e.target.value })}
          />
        </label>
        <FontSelect
          label="ルビ書体"
          value={b.font}
          set={(font) => apply({ font })}
        />
        <Color
          label="ルビ色"
          value={b.color}
          set={(color) => apply({ color })}
        />
        <NumberField
          label="ルビ倍率"
          min={0.15}
          max={1}
          step={0.05}
          slider
          value={b.size}
          onValue={(size) => apply({ size })}
          reset={() => apply({ size: 0.5 })}
        />
        <NumberField
          label="ルビ間隔"
          min={0}
          max={80}
          slider
          value={b.gap}
          onValue={(gap) => apply({ gap })}
          reset={() => apply({ gap: 2 })}
        />
        <div className="typeGrid">
          <button
            disabled={!b.reading || /[\r\n]/.test(text)}
            onClick={() =>
              set({
                rubies: [
                  ...r.rubies.filter((v) => !overlaps(v, range)),
                  { ...b, ...range },
                ],
              })
            }
          >
            ルビを適用
          </button>
          <button
            onClick={() =>
              set({ rubies: r.rubies.filter((v) => !overlaps(v, range)) })
            }
          >
            ルビを解除
          </button>
          {(["●", "○", "﹅", "・", "なし"] as const).map((mark) => (
            <button key={mark} onClick={() => add({ mark })}>
              傍点 {mark}
            </button>
          ))}
        </div>
        <small>
          重なるルビは置換し、傍点はルビを優先して隠します。親文字は改行をまたげません。
        </small>
      </details>
      <details>
        <summary>範囲の色・文字・装飾</summary>
        <Color
          label="選択色"
          value={run.color ?? l.fill}
          set={(color) => runPatch({ color })}
        />
        <FontSelect
          label="選択書体"
          value={run.font ?? ""}
          none
          set={(font) => runPatch({ font: font || undefined })}
        />
        <NumberField
          label="選択倍率"
          value={run.size ?? 1}
          min={0.2}
          max={5}
          step={0.1}
          slider
          onValue={(size) => runPatch({ size })}
          reset={() => runPatch({ size: undefined })}
        />
        <NumberField
          label="選択ウェイト"
          value={run.weight ?? r.weight}
          min={100}
          max={900}
          step={100}
          slider
          onValue={(weight) => runPatch({ weight })}
          reset={() => runPatch({ weight: undefined })}
        />
        <NumberField
          label="選択不透明度"
          value={run.opacity ?? 1}
          min={0}
          max={1}
          step={0.01}
          slider
          onValue={(opacity) => runPatch({ opacity })}
          reset={() => runPatch({ opacity: undefined })}
        />
        <Effects fx={run.fx ?? []} set={(fx) => runPatch({ fx })} />
        <button className="applyType" onClick={() => add(run)}>
          選択範囲へ適用
        </button>
      </details>
    </>
  );
}
function Markdown({ a, l }: Props) {
  const [source, write] = useState(l.text);
  return (
    <>
      <textarea
        aria-label="Markdown原文"
        value={source}
        onChange={(e) => write(e.target.value)}
        rows={6}
      />
      <p>
        現在のレイヤーを残し、自動高さのブロックをページ末尾に追加します。表は外側も
        | で囲みます。未対応部分は原文で保持します。
      </p>
      <button
        onClick={() => {
          let notices: string[] = [];
          a.edit((s) => {
            notices = convert(s, source);
          });
          if (notices.length)
            a.fail("未対応の記法を原文で保持した行 " + notices.join("、"));
        }}
      >
        ブロックに変換
      </button>
      {a.p.publication.markdown?.map((m, i) => (
        <button key={i} onClick={() => write(m)}>
          保存した原文 {i + 1} を表示
        </button>
      ))}
    </>
  );
}
export function TextTools({ a, l }: Props) {
  const [draft, write] = useState<string>(),
    [range, select] = useState<Range>({ start: 0, end: 0 });
  const composing = useRef(false),
    token = useRef({}),
    before = useRef<Range | undefined>(undefined);
  const r = l.rich ?? { ...defaults(), ja: l.font, latin: l.font };
  const set: Patch = (patch, g) => {
    const layer = a.single;
    if (!layer || layer.id !== l.id) return;
    const rich = { ...formatOf(layer), ...patch };
    a.patch(direction(layer, rich, a.page), g);
  };
  const k = l.textScale ?? 1;
  const [tab, open] = useState("基本"),
    [name, title] = useState("");
  const box = l.rich ? compose(l) : null;
  const warn = warnings(l);
  const capture = (e: HTMLTextAreaElement) => {
    if (!composing.current)
      select(snap(e.value, e.selectionStart, e.selectionEnd));
  };
  function commit(el: HTMLTextAreaElement) {
    const text = el.value;
    if (text.length > 2000) {
      write(text);
      before.current = undefined;
      return;
    }
    const layer = a.single;
    if (layer && layer.id === l.id && text !== layer.text)
      a.patch(
        {
          text,
          ...(layer.rich
            ? { rich: revise(layer.text, text, layer.rich, before.current) }
            : {}),
        },
        token.current,
      );
    before.current = undefined;
    write(undefined);
    capture(el);
  }
  function reset(keys: (keyof Rich)[]) {
    set(Object.fromEntries(keys.map((k) => [k, initial[k]])));
  }
  return (
    <section className="typography">
      <div className="typeTarget">編集対象　{l.name}</div>
      <textarea
        rows={2}
        aria-label="文字内容"
        value={draft ?? l.text}
        aria-invalid={!!draft && draft.length > 2000}
        onFocus={() => {
          token.current = {};
          before.current = undefined;
        }}
        onSelect={(e) => capture(e.currentTarget)}
        onBeforeInput={(e) => {
          if (!composing.current)
            before.current = {
              start: e.currentTarget.selectionStart,
              end: e.currentTarget.selectionEnd,
            };
        }}
        onCompositionStart={(e) => {
          composing.current = true;
          token.current = {};
          before.current = {
            start: e.currentTarget.selectionStart,
            end: e.currentTarget.selectionEnd,
          };
        }}
        onCompositionEnd={(e) => {
          composing.current = false;
          commit(e.currentTarget);
        }}
        onChange={(e) => {
          if (composing.current || (e.nativeEvent as InputEvent).isComposing)
            write(e.target.value);
          else commit(e.target);
        }}
        onBlur={(e) => {
          if (!composing.current) capture(e.currentTarget);
        }}
      />
      <div className="direction typeGrid">
        {[false, true].map((vertical) => (
          <button
            key={+vertical}
            aria-pressed={r.vertical === vertical}
            onClick={() => r.vertical !== vertical && set({ vertical })}
          >
            {vertical ? "縦書き" : "横書き"}
          </button>
        ))}
      </div>
      <NumberField
        label="文字サイズ"
        value={l.fontSize}
        min={4}
        max={600}
        slider
        steppers
        onValue={(fontSize, g) => a.patch({ fontSize, rich: formatOf(l) }, g)}
        reset={() => a.reset(["fontSize"])}
      />
      {draft && draft.length > 2000 && (
        <p role="alert">
          上限2,000文字を超えたため、この入力は未反映・未保存です。原文をコピーし、分けて入力してください。
        </p>
      )}
      {box && (
        <small>
          実寸 {(box.size * k).toFixed(1)} px ・ 枠 {Math.ceil(box.w * k)} ×{" "}
          {Math.ceil(box.h * k)} ・ {box.lines.length}
          {r.vertical ? "列" : "行"}
        </small>
      )}
      {box?.over && (
        <p role="alert">
          枠からはみ出しています。枠や文字サイズを調整してください。
        </p>
      )}
      {r.path !== "標準" && !box?.path && (
        <p role="alert">
          特殊配置はルビなしの横書き1行で有効です。標準配置を表示中。
        </p>
      )}
      {warn.length > 0 && (
        <p role="alert">
          {warn
            .slice(0, 4)
            .map(
              (w) =>
                a.p.fonts?.reduce((v, f) => v.replace(f.id, f.name), w) ?? w,
            )
            .join(" / ")}{" "}
          <button onClick={() => void prepareFonts([l], true)}>再確認</button>
        </p>
      )}
      {!l.rich && (
        <p>
          旧書式です。方向・サイズの編集で組版が有効になります。
          <button onClick={() => set({})}>文字組版を有効化</button>
        </p>
      )}
      <nav className="typeGrid">
        {[
          "基本",
          "フォント",
          "文字枠・変形",
          "部分・ルビ",
          "組版・枠",
          "文字装飾",
          "背面",
          "特殊配置",
          "スタイル",
          "Markdown",
        ].map((t) => (
          <button
            key={t}
            aria-pressed={t === tab}
            onClick={() => {
              open(t);
            }}
          >
            {t}
          </button>
        ))}
      </nav>
      {(tab === "文字枠・変形" || tab === "基本") && (
        <div className="frameFields">
          <strong>文字枠の寸法（px）</strong>
          {(["w", "h"] as const).map((key) => (
            <NumberField
              key={key}
              label={key === "w" ? "幅" : "高さ"}
              min={1}
              max={32000}
              value={l[key]}
              onValue={(v, g) => a.patch({ [key]: v, rich: formatOf(l) }, g)}
              reset={() => a.reset([key])}
            />
          ))}
          <NumberField
            label="文字全体の倍率"
            min={1}
            max={10000}
            unit="%"
            value={100 * k}
            onValue={(v, g) => a.patch(scaled(l, v / (100 * k)), g)}
            reset={() => a.patch(scaled(l, (l.initial.textScale ?? 1) / k))}
          />
          {tab === "文字枠・変形" &&
            choice("文字枠", ["固定", "自動拡張", "自動縮小"], r.fit, (fit) =>
              set({ fit: fit as Rich["fit"] }),
            )}
          {r.fit !== "固定" && (
            <small>
              {r.fit === "自動縮小"
                ? "自動縮小中は枠に合わせて文字の実寸が変わります。"
                : "自動拡張中は入力した寸法を下限として広がります。"}
            </small>
          )}
          <small>
            ● 四隅で文字と枠を拡縮　■
            辺で枠だけ変更。通常のピンチは表示倍率を変更します。「文字ピンチ」で選択文字を拡縮できます。
          </small>
        </div>
      )}
      {tab === "基本" && (
        <>
          <Color
            label="文字色"
            value={l.binding === "linked" ? a.p.theme.ink : l.fill}
            set={(fill, g) => a.patch({ fill, binding: "fixed" }, g)}
          />
          {choice(
            r.vertical ? "列内（上から）" : "行内（左から）",
            ["先頭", "中央", "末尾", "両端"],
            r.align,
            (align) => set({ align: align as Rich["align"] }),
          )}
          {choice(
            r.vertical ? "列配置（右から）" : "行配置（上から）",
            ["先頭", "中央", "末尾"],
            r.cross,
            (cross) => set({ cross: cross as Rich["cross"] }),
          )}

          <Values
            r={r}
            set={set}
            fields={[
              ["weight", "ウェイト", 100, 900, 100],
              ["tracking", "字間", -10, 100, 0.5],
              ["leading", "行間倍率", 1, 4, 0.05],
            ]}
          />
          <button
            onClick={() => reset(["vertical", "weight", "tracking", "leading"])}
          >
            基本組版を初期化
          </button>
        </>
      )}
      {tab === "組版・枠" && (
        <>
          {choice("文字枠", ["固定", "自動拡張", "自動縮小"], r.fit, (fit) =>
            set({ fit: fit as Rich["fit"] }),
          )}
          <label>
            自動折り返し
            <input
              type="checkbox"
              checked={r.wrap}
              onChange={() => set({ wrap: !r.wrap })}
            />
          </label>
          {choice(
            r.vertical ? "列内（上から）" : "行内（左から）",
            ["先頭", "中央", "末尾", "両端"],
            r.align,
            (align) => set({ align: align as Rich["align"] }),
          )}
          {choice(
            r.vertical ? "列配置（右から）" : "行配置（上から）",
            ["先頭", "中央", "末尾"],
            r.cross,
            (cross) => set({ cross: cross as Rich["cross"] }),
          )}
          <Values
            r={r}
            set={set}
            fields={[
              ["min", "縮小下限", 4, 600],
              ["paragraph", "段落間隔", 0, 400],
              ["indent", "字下げ", 0, 500],
              ["scaleX", "横倍率", 0.2, 3, 0.05],
              ["scaleY", "縦倍率", 0.2, 3, 0.05],
              ["slant", "傾斜", -60, 60],
              ["rotation", "文字回転", -180, 180],
            ]}
          />
          <button
            onClick={() =>
              reset([
                "fit",
                "min",
                "wrap",
                "align",
                "cross",
                "paragraph",
                "indent",
                "scaleX",
                "scaleY",
                "slant",
                "rotation",
              ])
            }
          >
            組版・枠を初期化
          </button>
        </>
      )}
      {tab === "部分・ルビ" && (
        <Partial
          key={range.start + ":" + range.end}
          l={l}
          set={set}
          range={range}
        />
      )}
      {tab === "フォント" && <Fonts r={r} set={set} fail={a.fail} />}
      {tab === "文字装飾" && (
        <Effects fx={r.fx} set={(fx, g) => set({ fx }, g)} />
      )}
      {tab === "背面" && (
        <>
          {choice("背面の種類", plates, r.plate, (plate) =>
            set({ plate: plate as Rich["plate"] }),
          )}
          <Color
            label="地色"
            value={r.paper}
            set={(paper, g) => set({ paper }, g)}
          />
          <Color
            label="枠色"
            value={r.edge}
            set={(edge, g) => set({ edge }, g)}
          />
          <Values
            r={r}
            set={set}
            fields={[
              ["pad", "余白", 0, 300],
              ["radius", "角丸", 0, 200],
              ["border", "枠線", 0, 60],
              ["alpha", "背面不透明度", 0, 1, 0.01],
            ]}
          />
          {r.plate === "すりガラス" && (
            <Values r={r} set={set} fields={[["frost", "ぼかし半径", 1, 50]]} />
          )}
          <button
            onClick={() =>
              reset([
                "plate",
                "paper",
                "edge",
                "pad",
                "radius",
                "border",
                "alpha",
                "frost",
              ])
            }
          >
            背面を初期化
          </button>
        </>
      )}
      {tab === "特殊配置" && (
        <>
          {choice("配置", paths, r.path, (path) =>
            set({ path: path as Rich["path"] }),
          )}
          <label>
            文字を接線に沿わせる
            <input
              type="checkbox"
              checked={r.tangent}
              onChange={() => set({ tangent: !r.tangent })}
            />
          </label>
          <Values
            r={r}
            set={set}
            fields={[
              ["curve", "曲率・振幅", 1, 360],
              ["startAngle", "開始角度", -360, 360],
              ["tracking", "字間", -10, 100, 0.5],
            ]}
          />
          <button
            onClick={() => reset(["path", "curve", "startAngle", "tangent"])}
          >
            特殊配置を初期化
          </button>
        </>
      )}
      {tab === "スタイル" && (
        <>
          <div className="typeGrid">
            {[...samples, ...(a.p.styles ?? [])].map((s, i) => (
              <button
                key={i}
                onClick={() =>
                  a.patch({
                    ...direction(
                      l,
                      {
                        ...r,
                        ...s.style,
                        ...("fontSize" in s
                          ? {}
                          : {
                              vertical: r.vertical,
                              align: r.align,
                              cross: r.cross,
                              fit: r.fit,
                              min: r.min,
                              wrap: r.wrap,
                            }),
                        runs: r.runs,
                        rubies: r.rubies,
                        tcy: r.tcy,
                      },
                      a.page,
                    ),
                    fill: s.fill,
                    binding: "fixed",
                    ...("fontSize" in s ? { fontSize: s.fontSize } : {}),
                  })
                }
              >
                {s.name}
              </button>
            ))}
          </div>
          <label>
            スタイル名
            <input
              value={name}
              maxLength={80}
              onChange={(e) => title(e.target.value)}
            />
          </label>
          <button
            disabled={!name.trim()}
            onClick={() => {
              const { runs, rubies, tcy, ...settings } = r;
              a.edit((s) => {
                (s.project.styles ??= []).push({
                  name,
                  style: style.parse(settings),
                  fontSize: l.fontSize,
                  fill: l.binding === "linked" ? a.p.theme.ink : l.fill,
                });
              });
              title("");
            }}
          >
            この作品に保存
          </button>
        </>
      )}
      {tab === "Markdown" && <Markdown a={a} l={l} />}
    </section>
  );
}
