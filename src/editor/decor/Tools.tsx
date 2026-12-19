import { Sampler } from "../Sampler";
import { useRef, useState } from "react";
import {
  outlineOnly,
  anchors,
  material,
  openShape,
  paints,
  type Decor,
} from "./catalog";
import { eligible } from "./link";
import { cornerSize } from "./ornaments";
import { mask, saveSet } from "./actions";
import { frame } from "../type/layout";
import { catalog as fonts } from "../type/fonts";
import { revise } from "../type/settings";
import { descendants, roots, type Layer } from "../model";
import type { Studio } from "../studio";
import { NumberField, TextField } from "../ui";

function Points({
  d,
  patch,
}: {
  d: Decor;
  patch: (v: Partial<Decor>, g?: object) => void;
}) {
  const dragging = useRef<{ index: number } | null>(null);
  const [index, select] = useState(0),
    at = Math.min(index, d.points.length - 1);
  function move(x: number, y: number, t: object, i = at) {
    const points = structuredClone(d.points);
    points[i] = [x, y];
    patch({ points }, t);
  }
  return (
    <>
      <p>点をドラッグして形を変更。下の座標は選択した頂点の位置です。</p>
      <svg
        className="vertices"
        viewBox="0 0 120 120"
        aria-label="自由形状の頂点"
        onPointerMove={(e) => {
          if (!dragging.current) return;
          const b = e.currentTarget.getBoundingClientRect();
          const pct = (n: number) =>
            Math.max(0, Math.min(100, Math.round(n * 120 - 10)));
          move(
            pct((e.clientX - b.left) / b.width),
            pct((e.clientY - b.top) / b.height),
            dragging.current,
            dragging.current.index,
          );
        }}
        onPointerUp={() => (dragging.current = null)}
        onPointerCancel={() => (dragging.current = null)}
      >
        <polygon
          fill="#b6e2db"
          stroke="#126f64"
          points={d.points
            .map(([x, y]) => [x + 10, y + 10].join(","))
            .join(" ")}
        />
        {d.points.map(([x, y], i) => (
          <g
            key={i}
            onPointerDown={(e) => {
              select(i);
              dragging.current = { index: i };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
          >
            <circle cx={x + 10} cy={y + 10} r={9} fill="transparent" />
            <circle
              cx={x + 10}
              cy={y + 10}
              r={3.6}
              fill={at === i ? "#e5743b" : "#126f64"}
            />
          </g>
        ))}
      </svg>
      {["X", "Y"].map((u, i) => (
        <NumberField
          label={"頂点 " + u}
          value={d.points[at][i]}
          key={u}
          min={0}
          max={100}
          onValue={(v, g) =>
            move(i ? d.points[at][0] : v, i ? v : d.points[at][1], g)
          }
        />
      ))}
      <div className="line">
        <button
          disabled={d.points.length >= 150}
          onClick={() => {
            const points = structuredClone(d.points),
              p = points[at],
              q = points[(at + 1) % points.length];
            points.splice(at + 1, 0, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]);
            patch({ points });
            select(at + 1);
          }}
        >
          頂点を追加
        </button>
        <button
          disabled={d.points.length <= 3}
          onClick={() => patch({ points: d.points.filter((_, i) => i !== at) })}
        >
          頂点を削除
        </button>
      </div>
    </>
  );
}
export function SaveDecor({ a }: { a: Studio }) {
  return (
    <button
      className="dashed"
      onClick={() => {
        const name = prompt(
          "選択した図形・装飾を現在の位置で保存します。再利用時は独立したレイヤーになります。",
          "自作装飾",
        );
        if (name?.trim()) a.edit((s) => saveSet(s, name.trim()));
      }}
    >
      装飾セットに保存
    </button>
  );
}
export function DecorTools({ l, a }: { l: Layer; a: Studio }) {
  const d = l.decor!,
    init = l.initial.decor!,
    m = material(d.id),
    k = m.kind;
  const shape = k === "shape",
    card = k === "card",
    badge = k === "badge",
    rule = k === "rule",
    frameKind = k === "frame",
    corner = k === "corner",
    pattern = k === "pattern",
    asset = k === "asset",
    open = shape && openShape(d.shape);
  const editableFill = !(
    asset ||
    pattern ||
    corner ||
    rule ||
    open ||
    outlineOnly(d.id)
  );
  const edgeOptional = shape || frameKind || card || k === "ribbon";
  const token = useRef({});
  const patch = (v: Partial<Decor>, gesture?: object) =>
    a.patch({ decor: { ...d, ...v } }, gesture);
  const num = (
    key: keyof Decor,
    label: string,
    min = 0,
    max = 100,
    step = 1,
  ) => (
    <NumberField
      label={label}
      min={min}
      max={max}
      value={d[key] as number}
      step={step}
      slider
      onValue={(n, g) =>
        patch({ [key]: key === "sides" ? Math.round(n) : n }, g)
      }
      reset={() => patch({ [key]: init[key] })}
    />
  );
  const color = (key: keyof Decor, label: string) => (
    <label>
      {label}
      <input
        type="color"
        aria-label={label}
        value={String(d[key])}
        onPointerDown={() => (token.current = {})}
        onChange={(e) => patch({ [key]: e.target.value }, token.current)}
      />
      <Sampler target={label} apply={(c) => patch({ [key]: c }, {})} />
    </label>
  );
  const choice = (
    key: keyof Decor,
    label: string,
    opts: readonly string[],
    names: readonly string[] = opts,
  ) => (
    <label>
      {label}
      <select
        aria-label={label}
        value={String(d[key])}
        onChange={(e) => patch({ [key]: e.target.value })}
      >
        {opts.map((v, i) => (
          <option key={v} value={v}>
            {names[i]}
          </option>
        ))}
      </select>
    </label>
  );
  const flag = (key: keyof Decor, label: string) => (
    <label>
      {label}
      <input
        type="checkbox"
        checked={!!d[key]}
        onChange={() => patch({ [key]: !d[key] })}
      />
    </label>
  );
  function reset(...keys: (keyof Decor)[]) {
    return (
      <button
        onClick={() => patch(Object.fromEntries(keys.map((k) => [k, init[k]])))}
      >
        この区分をリセット
      </button>
    );
  }
  const images = roots(a.page).filter((v) => v.type === "image" && !v.locked);
  const list = descendants(roots(a.page)).filter(
    (v) => v.id !== l.id && eligible(v),
  );
  const target = list.find((v) => v.id === d.target);
  const fillPattern = d.paint === "星柄" || d.paint === "市松";
  const parts = (frameKind && d.id !== "DC013") || corner;
  const marks = ["なし", "丸", "菱形", "月", "星"];
  const size = frame(l);
  const stroke = d.edge !== "なし" && !asset && !pattern;
  return (
    <div className="dc edit">
      <div className="dcTitle">
        <strong>{m.name}</strong>
        <small>
          {m.id}　{Math.round(size.w)} × {Math.round(size.h)}
        </small>
      </div>
      {l.rich && (
        <>
          <label>{card ? "セリフ" : "中心文字・イニシャル"}</label>
          <TextField
            label={card ? "セリフ" : "中心文字"}
            value={l.text}
            multiline
            commit={(text, g) =>
              a.patch({ text, rich: revise(l.text, text, l.rich!) }, g)
            }
          />
          <NumberField
            label="文字サイズ"
            min={4}
            max={300}
            value={l.fontSize}
            slider
            onValue={(fontSize, g) => a.patch({ fontSize }, g)}
            reset={() => a.reset(["fontSize"])}
          />
          {color("txt", "文字色")}
          {(["ja", "latin"] as const).map((key) => (
            <label key={key}>
              {key === "ja" ? "日本語書体" : "欧文書体"}
              <select
                value={l.rich![key]}
                onChange={(e) =>
                  a.patch({ rich: { ...l.rich!, [key]: e.target.value } })
                }
              >
                {fonts.map((f) => (
                  <option value={f.id} key={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
          {card && (
            <>
              <label>
                揃え
                <select
                  value={l.rich.align}
                  onChange={(e) =>
                    a.patch({
                      rich: { ...l.rich!, align: e.target.value as "中央" },
                    })
                  }
                >
                  {["先頭", "中央", "末尾", "両端"].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <p>文章量に合わせて下へ伸びます。高さは最小寸法です。</p>
              {num("pad", "内側余白", 0, 150)}
              {choice("tail", "尻尾の向き", ["下", "上", "左", "右", "なし"])}
              {d.tail !== "なし" && (
                <>
                  {num("at", "尻尾の位置")}
                  {num("part", "尻尾サイズ", 2, 180)}
                </>
              )}
            </>
          )}
          {badge && (
            <>
              <label>周囲文字</label>
              <TextField
                label="周囲文字"
                value={d.around}
                commit={(around) =>
                  around.length > 48
                    ? a.fail("周囲文字は48文字以内にしてください")
                    : patch({ around })
                }
              />
              {choice("symbol", "シンボル", ["なし", "王冠", "月", "星", "花"])}
              {flag("rim", "外枠")}
              {flag("band", "リボン")}
            </>
          )}
        </>
      )}
      {badge && (
        <p>
          中心は短い文字向けです。周囲は48文字まで。長い場合は文字の重なりをご確認ください。
        </p>
      )}
      <details open={frameKind || corner || pattern}>
        <summary>
          連動先　
          {d.target
            ? (target?.name ??
              a.page.blocks.find((v) => v.id === d.target)?.name ??
              "ページ")
            : "なし"}
        </summary>
        <label>
          連動対象
          <select
            aria-label="連動対象"
            value={d.target}
            onChange={(e) => patch({ target: e.target.value })}
          >
            <option value="">なし・連動解除</option>
            <option value="page">ページ</option>
            {a.page.blocks.map((v) => (
              <option key={v.id} value={v.id}>
                ブロック · {v.name}
              </option>
            ))}
            {list.map((v) => (
              <option key={v.id} value={v.id}>
                {v.type === "image"
                  ? "画像"
                  : v.type === "text"
                    ? "文字"
                    : "図形"}{" "}
                · {v.name}
              </option>
            ))}
          </select>
        </label>
        {d.target && (
          <>
            {choice("follow", "追従", [
              "移動とサイズ",
              "移動のみ",
              "サイズのみ",
            ])}
            {d.follow === "サイズのみ" &&
              (["x", "y", "angle"] as const).map((key) => (
                <NumberField
                  key={key}
                  label={
                    key === "angle" ? "固定角度" : "固定 " + key.toUpperCase()
                  }
                  value={l[key]}
                  min={key === "angle" ? -180 : -100000}
                  max={key === "angle" ? 180 : 100000}
                  onValue={(value, g) => a.patch({ [key]: value }, g)}
                />
              ))}
            {d.follow !== "サイズのみ" && (
              <>
                {choice("anchor", "アンカー", anchors)}
                {num("dx", "ずらし X", -2000, 2000)}
                {num("dy", "ずらし Y", -2000, 2000)}
              </>
            )}
            {d.follow !== "移動のみ" ? (
              num("margin", "追従余白", -500, 500)
            ) : (
              <>
                <NumberField
                  label="固定幅"
                  min={1}
                  max={32000}
                  value={l.w}
                  onValue={(w, g) => a.patch({ w }, g)}
                />
                <NumberField
                  label="固定高"
                  min={1}
                  max={32000}
                  value={l.h}
                  onValue={(h, g) => a.patch({ h }, g)}
                />
              </>
            )}
            <button onClick={() => patch({ target: "" })}>
              現在位置で固定・連動解除
            </button>
            {reset("target", "follow", "anchor", "dx", "dy", "margin")}
          </>
        )}
      </details>
      {(frameKind || corner) && (
        <>
          {num("pad", "枠の余白", 0, 180)}
          {parts && stroke && (
            <>
              {num("part", "コーナーサイズ", 2, 500)}
              {cornerSize(d, l.w, l.h) < d.part && (
                <p role="status">
                  枠が小さいため角を {Math.round(cornerSize(d, l.w, l.h))} px
                  に制限中。余白も調整できます。
                </p>
              )}
              <div className="combos">
                {["四隅", "上両隅", "下両隅", "対角", "逆対角"].map((v, i) => (
                  <button
                    key={v}
                    onClick={() =>
                      patch({
                        corners: [0, 1, 2, 3].map((n) =>
                          ["0123", "01", "23", "02", "13"][i].includes(
                            String(n),
                          ),
                        ) as Decor["corners"],
                      })
                    }
                  >
                    {v}
                  </button>
                ))}
              </div>
              <div className="corners">
                {["左上", "右上", "右下", "左下"].map((v, i) => (
                  <button
                    key={v}
                    aria-pressed={d.corners[i]}
                    onClick={() => {
                      const corners = [...d.corners] as Decor["corners"];
                      corners[i] = !corners[i];
                      patch({ corners });
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}
      {rule && (
        <>
          {!d.target && (
            <NumberField
              label="罫線の長さ"
              min={1}
              max={32000}
              value={l.w}
              onValue={(w, g) => a.patch({ w }, g)}
              reset={() => a.reset(["w"])}
            />
          )}
          {choice("mid", "中央", marks)}
          {choice("start", "左端", marks)}
          {choice("end", "右端", marks)}
          {num("part", "パーツ径", 2, 300)}
        </>
      )}
      {(rule || (frameKind && parts && stroke)) && (
        <>
          {flag("repeat", "反復")}
          {d.repeat && num("gap", "反復間隔", 0, 300)}
        </>
      )}
      {(d.shape === "角丸四角形" ||
        frameKind ||
        (card && d.id !== "DC154") ||
        d.id === "DC079") &&
        num("radius", "角丸", 0, 240)}
      {d.id === "DC072" && num("part", "折り返し", 2, 300)}
      {(["星", "多角形", "波線"].includes(d.shape) || k === "gear") &&
        num(
          "sides",
          k === "gear" ? "歯の数" : d.shape === "波線" ? "波の数" : "頂点数",
          3,
          32,
        )}
      {["星", "リング", "三日月", "十字", "矢印"].includes(d.shape) &&
        num("depth", "内側比率", 5, 95)}
      {["曲線", "波線"].includes(d.shape) && num("bend", "曲がり", -100, 100)}
      {d.shape === "扇形" && num("sweep", "開き角", 1, 359)}
      {d.shape === "自由形状" && <Points d={d} patch={patch} />}
      {!(pattern || asset) &&
        reset(
          "sides",
          "depth",
          "bend",
          "sweep",
          "points",
          "radius",
          "part",
          "gap",
          "pad",
          "tail",
          "at",
          "start",
          "end",
          "mid",
          "repeat",
          "corners",
          "symbol",
          "rim",
          "band",
          "around",
        )}
      {editableFill &&
        choice(
          "paint",
          "塗り",
          shape
            ? paints
            : paints.slice(
                k === "gem" || k === "gear" || k === "fan" ? 1 : 0,
                4,
              ),
        )}
      {((editableFill && d.paint !== "なし") || pattern) && (
        <>
          {color("color", "塗り色")}
          {(pattern || d.paint !== "単色") && color("second", "塗り色 2")}
          {!pattern && num("fillOpacity", "塗り濃度")}
        </>
      )}
      {edgeOptional && choice("edge", "線", paints.slice(open ? 1 : 0, 4))}
      {!edgeOptional &&
        !pattern &&
        !asset &&
        choice("edge", "線", paints.slice(1, 4))}
      {stroke && (
        <>
          {color("ink", "線色")}
          {(d.edge !== "単色" || ["DC159", "DC160"].includes(d.id)) &&
            color("accent", "線色 2")}
          {num("width", "線幅", 0.25, 60, 0.25)}
          {(shape || rule) &&
            choice("line", "線種", ["実線", "点線", "破線", "二重線"])}
          {open &&
            d.line !== "点線" &&
            choice(
              "cap",
              "端点",
              ["butt", "round", "square"],
              ["平形", "丸形", "角形"],
            )}
        </>
      )}
      {(pattern || fillPattern) && (
        <>
          {num("part", "模様サイズ", 2, 400)}
          {num("gap", "模様間隔", 0, 400)}
          {num("ox", "オフセット X", -500, 500)}
          {num("oy", "オフセット Y", -500, 500)}
        </>
      )}
      {(pattern ||
        fillPattern ||
        ["グラデーション", "金属光沢"].some(
          (v) => v === d.paint || v === d.edge,
        )) &&
        num("direction", "色・模様角度", -180, 180)}
      {!asset &&
        reset(
          "color",
          "second",
          "ink",
          "accent",
          "edge",
          "paint",
          "fillOpacity",
          "width",
          "direction",
          "line",
          "cap",
          "ox",
          "oy",
          ...(pattern ? ["gap" as const, "part" as const] : []),
        )}
      <details>
        <summary>発光・影・ぼかし・反転</summary>
        {num("glow", "発光", 0, 80)}
        {d.glow > 0 && color("light", "光の色")}
        {num("shade", "影", 0, 80)}
        {d.shade > 0 && color("dark", "影の色")}
        {num("blur", "ぼかし", 0, 32)}
        {flag("flipX", "左右反転")}
        {flag("flipY", "上下反転")}
        {reset("glow", "shade", "blur", "dark", "light", "flipX", "flipY")}
      </details>
      {shape && (
        <details>
          <summary>画像マスクに転用</summary>
          <p>
            形を画像のマスク枠へコピーします。元図形は残ります。既存のぼかし・マスク位置は維持します。
          </p>
          {!images.length && <p>画像を追加するかロックを解除してください。</p>}
          {images.map((v) => (
            <button key={v.id} onClick={() => a.edit((s) => mask(s, l, v.id))}>
              {v.name} に適用
            </button>
          ))}
        </details>
      )}
    </div>
  );
}
