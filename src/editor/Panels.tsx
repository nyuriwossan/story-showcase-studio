import { Appearance } from "./Appearance";
import { Sampler } from "./Sampler";
import { material as decorMaterial } from "./decor/catalog";
import { DecorGallery } from "./decor/Gallery";
import { DecorTools, SaveDecor } from "./decor/Tools";
import { descendants } from "./model";
import { Gallery, EffectTools } from "./fx/Tools";
import { Shapes, Sparkles } from "lucide-react";
import { TextTools } from "./type/Tools";
import { useRef } from "react";
import {
  ArrowDown,
  ArrowUp,
  AlignStartVertical,
  AlignEndVertical,
  AlignCenterVertical,
  AlignStartHorizontal,
  AlignEndHorizontal,
  AlignCenterHorizontal,
  Plus,
  ImagePlus,
  Image as ImageIcon,
  Type,
  Square,
  Circle,
  Triangle,
  Minus,
  Copy,
  Trash2,
  Blocks,
  Group,
  Ungroup,
  Lock,
  LockOpen,
  Eye,
  EyeOff,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  Check,
} from "lucide-react";
import { type Studio } from "./studio";
import {
  makeLayer,
  blockHeight,
  current,
  layout,
  scopeOf,
  parent,
  find,
  type Layer,
  type Values,
  type Page,
  type Block,
} from "./model";
import {
  insert,
  selected,
  focus,
  align,
  duplicate,
  drop,
  reorder,
  moveScope,
  swap,
  group,
  ungroup,
  newBlock,
  cloneBlock,
} from "./commands";
import { Picture } from "./Board";
import { IconButton, NumberField, TextField } from "./ui";

import { ImageTools, Assets } from "./photo/Tools";
import { composites, blendLabels } from "./photo/settings";
type Props = { a: Studio; done: () => void };
export function Add({ a, done }: Props) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className="part add">
      <h2>素材を追加</h2>
      <input
        type="file"
        hidden
        ref={ref}
        multiple
        accept="image/png,image/jpeg,image/webp,image/gif"
        aria-label="画像ファイル"
        onChange={async (e) => {
          const f = Array.from(e.target.files ?? []);
          e.target.value = "";
          if (f.length) {
            await a.addImages(f);
            done();
          }
        }}
      />
      <div className="bigAdd">
        <button onClick={() => ref.current?.click()}>
          <ImagePlus />
          画像を追加
        </button>
        <button
          onClick={() => {
            a.add("text");
            done();
          }}
        >
          <Type />
          文字を追加
        </button>
      </div>
      <label className="direct">
        <input
          type="checkbox"
          checked={a.direct}
          onChange={(e) => {
            a.direct = e.target.checked;
            a.trial = null;
            a.notify();
          }}
        />
        選んだ素材をすぐ追加
      </label>
      <small>
        通常は作品上で比較できます。「編集」は候補を確定して設定を開きます。
      </small>
      <Gallery a={a} done={done} />
      <DecorGallery a={a} done={done} />
      <h3>基本図形（簡易）</h3>
      <div className="shapes">
        {(
          [
            ["rect", "長方形", Square],
            ["ellipse", "楕円", Circle],
            ["triangle", "三角形", Triangle],
            ["line", "直線", Minus],
          ] as const
        ).map(([kind, label, Icon]) => (
          <button
            key={kind}
            title={label + "を追加"}
            onClick={() => {
              a.add(kind);
              done();
            }}
          >
            <Icon />
            {label}
          </button>
        ))}
      </div>
      <div className="line">
        {(["background", "filter"] as const).map((kind, i) => {
          const title = i ? "白黒フィルター" : "背景レイヤー";
          return (
            <button
              key={kind}
              onClick={() => {
                a.edit((s) => {
                  const q = current(s),
                    b = scopeOf(q, s.scope),
                    w = q.width,
                    h = b ? blockHeight(b) : layout(q).height;
                  const layer = makeLayer(kind, title, {
                    w,
                    h,
                    x: w / 2,
                    y: h / 2,
                    fill: q.linked ? s.project.theme.background : q.background,
                  });
                  insert(s, layer);
                  if (!i) {
                    if (b) b.layers.unshift(b.layers.pop()!);
                    else q.order.unshift(q.order.pop()!);
                  }
                });
                done();
              }}
            >
              {title}を追加
            </button>
          );
        })}
      </div>
      <Assets a={a} done={done} />
      {a.page.blocks.length > 0 && (
        <label>
          追加先
          <select
            aria-label="追加先"
            value={a.s.scope || ""}
            onChange={(e) => a.target(e.target.value || null)}
          >
            <option value="">ページ直下</option>
            {a.page.blocks.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
      )}
    </div>
  );
}
function BlockItem({ a, b, i }: { a: Studio; b: Block; i: number }) {
  const active = a.s.scope === b.id;
  const change = (patch: Partial<Block>) =>
    a.edit((s) => Object.assign(scopeOf(current(s), b.id)!, patch));
  return (
    <div className={"block" + (active ? " active" : "")}>
      <div className="line">
        <button
          aria-pressed={active}
          onClick={() => a.target(active ? null : b.id)}
        >
          <Blocks />
          {b.name} · {blockHeight(b)}px
        </button>
        <IconButton
          icon={ChevronUp}
          name={b.name + "を上へ"}
          disabled={!i}
          onClick={() => a.edit((s) => swap(current(s).blocks, i, -1))}
        />
        <IconButton
          icon={ChevronDown}
          name={b.name + "を下へ"}
          disabled={i === a.page.blocks.length - 1}
          onClick={() => a.edit((s) => swap(current(s).blocks, i, 1))}
        />
      </div>
      {active && (
        <>
          <TextField
            label="ブロック名"
            value={b.name}
            commit={(name) => change({ name: name || b.name })}
          />
          <div className="line">
            <select
              value={b.mode}
              aria-label="ブロックの高さ"
              onChange={(e) =>
                change({ mode: e.target.value as Block["mode"] })
              }
            >
              <option value="fixed">固定</option>
              <option value="auto">自動</option>
            </select>
            <IconButton
              icon={Copy}
              name="ブロックを複製"
              onClick={() =>
                a.edit((s) => {
                  const p = current(s),
                    v = cloneBlock(b);
                  v.name = v.name.slice(0, 170) + " コピー";
                  p.blocks.splice(i + 1, 0, v);
                  p.order.splice(p.order.indexOf(b.id) + 1, 0, v.id);
                  p.mode = "auto";
                  s.scope = v.id;
                  s.selection = [];
                })
              }
            />
            <IconButton
              icon={Trash2}
              name="ブロックを削除"
              onClick={() => {
                if (confirm("ブロックと中のレイヤーを削除しますか？"))
                  a.edit((s) => {
                    const p = current(s);
                    p.blocks.splice(i, 1);
                    p.order = p.order.filter((k) => k !== b.id);
                  });
              }}
            />
          </div>
          <NumberField
            label={b.mode === "auto" ? "最小の高さ" : "ブロック高"}
            value={b.height}
            reset={() =>
              change({ height: Math.max(64, Math.round(a.page.height / 2)) })
            }
            min={64}
            max={8192}
            onValue={(v, g) =>
              a.edit((s) => {
                current(s).blocks[i].height = Math.round(v);
              }, g)
            }
          />
          <p>
            このブロックに素材を追加します。
            {b.mode === "fixed"
              ? "枠からはみ出た部分も描画します。"
              : "内容に応じて下へ広がります。"}
          </p>
        </>
      )}
    </div>
  );
}
export function Pages({ a, publish }: Props & { publish: () => void }) {
  const p = a.page,
    ps = a.p.pages,
    i = ps.indexOf(p);
  const update = (v: Partial<Page>, g?: object) =>
    a.edit((s) => Object.assign(current(s), v), g);
  return (
    <>
      <div className="part">
        <h2>
          ページ <em>{ps.length}</em>
          <IconButton
            name="ページを追加"
            icon={Plus}
            onClick={() => a.pageAdd()}
          />
        </h2>
        <button className="wide" onClick={publish}>
          掲載構成・ページ一括設定
        </button>
        <div className="pages">
          {ps.map((v, j) =>
            v.hidden && v !== p ? null : (
              <button
                key={v.id}
                aria-pressed={p === v}
                onClick={() => a.navigate(v.id)}
              >
                <Picture a={a} page={v} limit={100} />
                <span>
                  {j + 1}　{v.name}
                  <small>
                    {v.width} × {layout(v).height} px
                  </small>
                </span>
                {v === p && <Check />}
              </button>
            ),
          )}
        </div>
        <div className="line pageActions">
          <IconButton
            name="前のページへ移動"
            icon={ArrowUp}
            disabled={!i}
            onClick={() => a.edit((s) => swap(s.project.pages, i, -1))}
          />
          <IconButton
            name="後のページへ移動"
            icon={ArrowDown}
            disabled={i === ps.length - 1}
            onClick={() => a.edit((s) => swap(s.project.pages, i, 1))}
          />
          <IconButton
            name="ページを複製"
            icon={Copy}
            onClick={() => a.pageAdd(true)}
          />
          <IconButton
            name="ページを削除"
            icon={Trash2}
            disabled={ps.length === 1}
            onClick={() => {
              if (confirm("このページを削除しますか？"))
                a.edit((s) => {
                  s.project.pages.splice(i, 1);
                  focus(s, s.project.pages[Math.max(0, i - 1)].id);
                });
            }}
          />
        </div>
        <details>
          <summary>ページ設定</summary>
          <button
            className="mobileSnap"
            aria-pressed={a.snap}
            onClick={() => {
              a.snap = !a.snap;
              a.notify();
            }}
          >
            中央にスナップ
          </button>
          <TextField
            label="ページ名"
            value={p.name}
            commit={(name) => update({ name: name || p.name })}
          />
          <label>
            高さ
            <select
              aria-label="高さの方式"
              value={p.mode}
              onChange={(e) => update({ mode: e.target.value as Page["mode"] })}
            >
              <option value="fixed">固定</option>
              <option value="auto">自動で伸長</option>
            </select>
          </label>
          <NumberField
            label="ページ幅"
            min={64}
            max={8192}
            value={p.width}
            reset={() => update({ width: 800 })}
            onValue={(n, g) => update({ width: Math.round(n) }, g)}
            unit="px"
          />
          <NumberField
            label={p.mode === "auto" ? "最小高" : "ページ高"}
            min={64}
            max={8192}
            value={p.height}
            reset={() => update({ height: 1120 })}
            onValue={(n, g) => update({ height: Math.round(n) }, g)}
            unit="px"
          />
          <p>
            初期値は800 ×
            1120px。左上を基準にサイズを変更します。枠外の部分は出力に含まれません。
          </p>
          <label>
            透明背景
            <input
              type="checkbox"
              checked={!!p.transparent}
              onChange={() => update({ transparent: !p.transparent })}
            />
          </label>
          <label>
            共通背景を使う
            <input
              type="checkbox"
              checked={p.linked}
              onChange={() =>
                update({
                  linked: !p.linked,
                  background: p.linked ? a.p.theme.background : p.background,
                })
              }
            />
          </label>
          <Color
            label={p.linked ? "共通の背景色" : "ページ背景色"}
            value={p.linked ? a.p.theme.background : p.background}
            set={(color, g) =>
              a.edit((s) => {
                if (p.linked) s.project.theme.background = color;
                else current(s).background = color;
              }, g)
            }
          />
          <Color
            label="共通の文字・図形色"
            value={a.p.theme.ink}
            set={(color, g) =>
              a.edit((s) => {
                s.project.theme.ink = color;
              }, g)
            }
          />
          <button className="danger" onClick={a.clear}>
            <RotateCcw />
            全体リセット
          </button>
        </details>
      </div>
      <div className="part">
        <h2>
          ブロック <em>{p.blocks.length}</em>
          <IconButton
            icon={Plus}
            name="ブロックを追加"
            onClick={() => a.edit(newBlock)}
          />
        </h2>
        {p.blocks.length === 0 ? (
          <button className="dashed" onClick={() => a.edit(newBlock)}>
            <Plus />
            ブロックを追加
          </button>
        ) : (
          <>
            <button
              className="scope"
              aria-pressed={!a.s.scope}
              onClick={() => a.target(null)}
            >
              ページ直下
            </button>
            {p.blocks.map((b, i) => (
              <BlockItem key={b.id} a={a} b={b} i={i} />
            ))}
          </>
        )}
      </div>
    </>
  );
}
function Color({
  label,
  value,
  set,
}: {
  label: string;
  value: string;
  set: (v: string, g: object) => void;
}) {
  const gesture = useRef({});
  return (
    <label className="color">
      {label}
      <span>{value.toUpperCase()}</span>
      <input
        aria-label={label}
        type="color"
        value={value}
        onPointerDown={() => (gesture.current = {})}
        onChange={(e) => set(e.target.value, gesture.current)}
      />
      <Sampler target={label} apply={(c) => set(c, {})} />
    </label>
  );
}

function Row({ a, l, nested }: { a: Studio; l: Layer; nested: boolean }) {
  const Icon =
    l.type === "text"
      ? Type
      : l.type === "group"
        ? Group
        : l.type === "image"
          ? ImageIcon
          : l.decor
            ? Shapes
            : l.effect
              ? Sparkles
              : Square;
  return (
    <div
      className={"layerRow" + (nested ? " nested" : "")}
      data-id={l.id}
      data-active={a.s.selection.includes(l.id)}
    >
      <button
        className="name"
        title={l.name}
        aria-pressed={a.s.selection.includes(l.id)}
        onClick={(e) => a.select(l.id, e.shiftKey || a.multi)}
      >
        <Icon />
        <span>
          {l.mark?.parked ? "未配置 · " : ""}
          {l.name}
          {l.type === "group" ? " (" + l.children?.length + ")" : ""}
        </span>
      </button>
      <IconButton
        name={l.name + (l.visible ? "を非表示" : "を表示")}
        icon={l.visible ? Eye : EyeOff}
        disabled={l.locked}
        onClick={() => a.toggle(l.id, "visible")}
      />
      <IconButton
        name={l.name + (l.locked ? "のロック解除" : "をロック")}
        icon={l.locked ? Lock : LockOpen}
        onClick={() => a.toggle(l.id, "locked")}
      />
    </div>
  );
}
export function LayersPane({ a }: Props) {
  const p = a.page;
  return (
    <div className="part layers">
      <h2>
        レイヤー <em>{layout(p).entries.length}</em>
        <button
          className="micro"
          aria-pressed={a.multi}
          onClick={() => {
            a.multi = !a.multi;
            a.notify();
          }}
        >
          複数選択
        </button>
      </h2>
      <div className="stack">
        {p.order
          .slice()
          .reverse()
          .map((k) => {
            const b = scopeOf(p, k);
            if (!b) return <Row key={k} a={a} l={find(p, k)!} nested={false} />;
            return (
              <div key={k}>
                <div className="line stackBlock">
                  <button onClick={() => a.target(b.id)}>
                    <Blocks />
                    {b.name}
                  </button>
                  {[-1, 1].map((d) => (
                    <IconButton
                      key={d}
                      icon={d === 1 ? ArrowUp : ArrowDown}
                      name={b.name + (d === 1 ? "を前面へ" : "を背面へ")}
                      disabled={!p.order[p.order.indexOf(k) + d]}
                      onClick={() =>
                        a.edit((s) =>
                          swap(current(s).order, p.order.indexOf(k), d),
                        )
                      }
                    />
                  ))}
                </div>
                {b.layers
                  .slice()
                  .reverse()
                  .map((l) => (
                    <Row key={l.id} a={a} l={l} nested />
                  ))}
              </div>
            );
          })}
      </div>
      {!p.order.length && (
        <p>画像・文字・図形を追加するとここに表示されます。</p>
      )}
      <Tools a={a} />
    </div>
  );
}
function Tools({ a }: { a: Studio }) {
  const l = a.single,
    p = a.page,
    all = a.chosen,
    disabled = !all.length || all.some((v) => v.locked);
  const b = l && parent(p, l),
    arr = b ? b.layers.map((v) => v.id) : p.order;
  return (
    <div className="line tools">
      {[1, -1].map((d) => (
        <IconButton
          key={d}
          name={d === 1 ? "前面へ" : "背面へ"}
          icon={d === 1 ? ArrowUp : ArrowDown}
          disabled={disabled || !l || !arr[arr.indexOf(l.id) + d]}
          onClick={() =>
            a.edit((s) => reorder(current(s), find(current(s), l!.id)!, d))
          }
        />
      ))}
      <IconButton
        name="複製"
        icon={Copy}
        disabled={disabled}
        onClick={() => a.edit(duplicate)}
      />
      <IconButton
        name={l?.type === "group" ? "グループ解除" : "グループ化"}
        icon={l?.type === "group" ? Ungroup : Group}
        disabled={disabled || (all.length < 2 && l?.type !== "group")}
        onClick={() => a.edit(l?.type === "group" ? ungroup : group)}
      />
      <IconButton
        name="削除"
        icon={Trash2}
        disabled={disabled}
        onClick={() => a.edit(drop)}
      />
    </div>
  );
}
export function Inspector({
  a,
  detail,
  toggle,
}: Props & { detail: boolean; toggle: () => void }) {
  const l = a.single,
    p = a.page,
    all = a.chosen,
    blocked = all.some((v) => v.locked);
  const field = (
    key: "x" | "y" | "w" | "h" | "angle" | "opacity" | "fontSize",
    label: string,
    min: number,
    max: number,
    unit = "",
    slider = false,
  ) => {
    const mult = key === "opacity" ? 100 : 1;
    return (
      <NumberField
        key={key}
        label={label}
        min={min}
        max={max}
        value={l![key] * mult}
        unit={unit}
        slider={slider}
        onValue={(v, g) => a.patch({ [key]: v / mult }, g)}
        reset={() => a.reset([key])}
      />
    );
  };
  const canColor =
    l && !l.decor && ["text", "shape", "background"].includes(l.type);
  return (
    <div className="part inspect" key={l?.id ?? "many"}>
      <h2>
        {all.length > 1 ? all.length + "件を選択" : "プロパティ"}
        {l && (
          <em>
            {
              (
                {
                  background: "背景",
                  filter: "白黒フィルター",
                  text: "テキスト",
                  image: "画像",
                  group: "グループ",
                  shape: "図形",
                  effect: "エフェクト",
                  decoration: "装飾",
                } as Record<string, string>
              )[l.type]
            }
          </em>
        )}
      </h2>
      {l && a.warningLayer && <WarningTarget a={a} root={l} />}
      {l?.type === "image" && !blocked && (
        <div className="direct8">
          {(["frame", "content", "mask"] as const).map((t, i) => (
            <button
              key={t}
              aria-pressed={a.toolMode === t}
              onClick={() => a.setTool(t)}
            >
              {["外枠", "切り抜き位置", "マスク"][i]}
            </button>
          ))}
        </div>
      )}
      {!all.length ? (
        <p>キャンバスか一覧でレイヤーを選択してください。</p>
      ) : blocked ? (
        <button
          className="dashed"
          onClick={() =>
            a.edit((s) => {
              for (const v of selectedLocked(s)) {
                v.locked = false;
                v.updatedAt = new Date().toISOString();
              }
            })
          }
        >
          <LockOpen />
          ロックを解除
        </button>
      ) : (
        <>
          {l?.type === "shape" && !l.decor && (
            <button
              className="dashed"
              onClick={() =>
                a.edit((s) => {
                  const v = selected(s)[0];
                  const name = {
                    rect: "SH001",
                    triangle: "SH005",
                    ellipse: "SH004",
                    line: "SH001",
                  }[v.shape];
                  const decor = {
                    ...decorMaterial(name).initial,
                    color:
                      v.binding === "linked" ? s.project.theme.ink : v.fill,
                    paint: "単色" as const,
                    edge: "なし" as const,
                  };
                  v.decor = decor;
                  v.initial.decor = structuredClone(decor);
                  if (v.template) v.template.decor = structuredClone(decor);
                  v.binding = "fixed";
                })
              }
            >
              図形の詳細編集・マスクに切り替え
            </button>
          )}
          {l?.type === "background" && (
            <label>
              <input
                type="checkbox"
                checked={!!l.gradient}
                onChange={() =>
                  a.edit((s) => {
                    selected(s)[0].gradient = !l.gradient;
                  })
                }
              />
              上端から透明グラデーション
            </label>
          )}
          {l?.type === "filter" && (
            <p>
              枠の内側で背後に描かれた色を白黒にします。不透明度で強さを調整できます。隔離グループ内ではグループの背景だけが対象です。
            </p>
          )}
          {l?.decor && <DecorTools l={l} a={a} />}
          {descendants(all).some((v) => v.decor) && <SaveDecor a={a} />}
          {l?.effect && <EffectTools l={l} a={a} />}
          {l?.type === "image" && <ImageTools key={l.id} l={l} a={a} />}
          {l?.type === "group" && (
            <label>
              グループの透明度
              <select
                aria-label="グループの透明度"
                value={l.isolate ? "isolate" : "children"}
                onChange={(e) =>
                  a.edit((s) => {
                    const item = find(current(s), l.id)!;
                    item.isolate = e.target.value === "isolate";
                    item.updatedAt = new Date().toISOString();
                  })
                }
              >
                <option value="children">子ごとに適用</option>
                <option value="isolate">合成後に適用</option>
              </select>
            </label>
          )}
          {l?.type === "text" && <TextTools a={a} l={l} />}
          {canColor && (l.type !== "text" || !l.rich) && (
            <div className="line styleLine">
              {l.type === "text" && !l.rich && (
                <select
                  aria-label="書体"
                  value={l.font}
                  onChange={(e) =>
                    a.patch({ font: e.target.value as Values["font"] })
                  }
                >
                  <option value="serif">明朝体</option>
                  <option value="sans-serif">ゴシック体</option>
                </select>
              )}
              {l.type !== "text" && (
                <Color
                  label="色"
                  value={l.binding === "linked" ? a.p.theme.ink : l.fill}
                  set={(fill, g) => a.patch({ fill, binding: "fixed" }, g)}
                />
              )}
            </div>
          )}

          {!all.some(
            (x) => x.decor?.target || (x.effect && x.effect.target !== "free"),
          ) && (
            <div className="line alignTools">
              {(
                [
                  ["x", -1, "左揃え", AlignStartVertical],
                  ["x", 0, "左右中央", AlignCenterVertical],
                  ["x", 1, "右揃え", AlignEndVertical],
                  ["y", -1, "上揃え", AlignStartHorizontal],
                  ["y", 0, "上下中央", AlignCenterHorizontal],
                  ["y", 1, "下揃え", AlignEndHorizontal],
                ] as const
              ).map(([axis, side, label, icon]) => (
                <IconButton
                  key={label}
                  icon={icon}
                  name={label}
                  onClick={() => a.edit((s) => align(s, axis, side))}
                />
              ))}
            </div>
          )}
          {l && (
            <>
              {detail &&
                !l.decor?.target &&
                (!l.effect || l.effect.target === "free") && (
                  <>
                    <h3>
                      位置とサイズ
                      <button
                        onClick={() =>
                          a.reset(["x", "y", "w", "h", "angle", "textScale"])
                        }
                      >
                        一括リセット
                      </button>
                    </h3>
                    <div className="coords">
                      {field("x", "X", -100000, 100000)}
                      {field("y", "Y", -100000, 100000)}
                      {l.type !== "text" && field("w", "幅", 1, 32000)}
                      {l.type !== "text" && field("h", "高さ", 1, 32000)}
                    </div>
                    {field("angle", "回転", -180, 180, "°", true)}
                  </>
                )}
              <h3>
                外観
                <button
                  onClick={() =>
                    a.reset([
                      "opacity",
                      "fill",
                      "fontSize",
                      "font",
                      "blend",
                      "mirrorX",
                      "mirrorY",
                    ])
                  }
                >
                  一括リセット
                </button>
              </h3>
              {field("opacity", "不透明度", 0, 100, "%", true)}
              {l.type !== "filter" && (
                <div className="direct8">
                  {(["mirrorX", "mirrorY"] as const).map((key, i) => (
                    <button
                      key={key}
                      aria-pressed={!!l[key]}
                      disabled={l.locked}
                      onClick={() => a.patch({ [key]: !l[key] })}
                    >
                      {i ? "枠ごと上下反転" : "枠ごと左右反転"}
                    </button>
                  ))}
                </div>
              )}
              {l.type !== "group" && l.type !== "filter" && (
                <label>
                  合成
                  <select
                    aria-label="合成"
                    value={l.blend}
                    onChange={(e) =>
                      a.patch({ blend: e.target.value as Values["blend"] })
                    }
                  >
                    {composites.map((v, i) => (
                      <option value={v} key={v}>
                        {blendLabels[i]}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              {canColor && (
                <label>
                  共通色に連動
                  <input
                    type="checkbox"
                    checked={l.binding === "linked"}
                    onChange={() =>
                      a.patch(
                        l.binding === "linked"
                          ? { binding: "fixed", fill: a.p.theme.ink }
                          : { binding: "linked" },
                      )
                    }
                  />
                </label>
              )}
              <label>
                レイヤー名
                <TextField
                  label="レイヤー名"
                  value={l.name}
                  commit={(name) => a.patch({ name: name || l.name })}
                />
              </label>
            </>
          )}
          {p.blocks.length > 0 && (
            <label>
              配置先
              <select
                value={l ? parent(p, l)?.id || "" : "?"}
                aria-label="配置先"
                onChange={(e) =>
                  a.edit((s) => moveScope(s, e.target.value || null))
                }
              >
                {!l && (
                  <option disabled value="?">
                    まとめて移動
                  </option>
                )}
                <option value="">ページ直下</option>
                {p.blocks.map((b) => (
                  <option value={b.id} key={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {l && <Appearance a={a} l={l} />}
          <button className="dashed" onClick={() => a.reset()}>
            <RotateCcw />
            選択レイヤーをリセット
          </button>
        </>
      )}
      <label className="precision">
        <input type="checkbox" checked={detail} onChange={toggle} />
        内部パラメータを表示
      </label>
    </div>
  );
}

function selectedLocked(s: Parameters<typeof selected>[0]) {
  return selected(s).filter((l) => l.locked);
}

function WarningTarget({ a, root }: { a: Studio; root: Layer }) {
  const l = descendants([root]).find((t) => t.id === a.warningLayer);
  if (!l) return null;
  const blocked = descendants([root]).some(
    (t) => t.locked && descendants([t]).includes(l),
  );
  return (
    <section
      tabIndex={-1}
      className="warningFocus"
      style={{ padding: 12, background: "#fff4d8" }}
    >
      <strong>
        掲載前チェック → {root === l ? l.name : root.name + " 内の " + l.name}
      </strong>
      {blocked && <p>ロック中です</p>}
      {root !== l && !blocked && (
        <>
          <p>対象のグループ内座標を編集します。</p>
          {(
            [
              "x",
              "y",
              ...(l.type === "text" ? ["fontSize" as const] : []),
            ] as const
          ).map((k, i) => (
            <NumberField
              key={k}
              label={["グループ内 X", "グループ内 Y", "対象の文字サイズ"][i]}
              min={i === 2 ? 4 : -100000}
              max={i === 2 ? 600 : 100000}
              value={l[k]}
              onValue={(v, g) => {
                if (!blocked)
                  a.edit((s) => {
                    const r = find(current(s), root.id)!;
                    const t = descendants([r]).find((t) => t.id === l.id)!;
                    t[k] = v;
                  }, g);
              }}
              reset={() => {
                if (!blocked)
                  a.edit((s) => {
                    const r = find(current(s), root.id)!;
                    const t = descendants([r]).find((t) => t.id === l.id)!;
                    t[k] = l.initial[k];
                  });
              }}
            />
          ))}
        </>
      )}
      <button
        onClick={() => {
          a.warningLayer = "";
          a.notify();
        }}
      >
        確認を終了
      </button>
    </section>
  );
}
