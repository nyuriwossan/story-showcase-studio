import type { Studio } from "./studio";
import { current, roots, type Session, type Layer } from "./model";
import { selected, drop, normalize } from "./commands";
import { material } from "./fx/catalog";
import { material as decoration } from "./decor/catalog";

type Apply = (s: Session) => void;
type Match = { base: Session; ids: string[] };
const batches = new WeakMap<Studio, Match>();
export type Trial = {
  base: Session;
  view: Session;
  label: string;
  key: string;
  apply: Apply;
  after: () => void;
  targets: string[];
  replace: boolean;
};

function inherit(layer: Layer, prior: Layer) {
  const { id, x, y, w, h, angle, opacity, blend, visible } = prior;
  const a = prior.decor,
    b = layer.decor;
  if (a && b) {
    const { target, anchor, dx, dy, follow, margin, flipX, flipY } = a;
    Object.assign(b, { target, anchor, dx, dy, follow, margin, flipX, flipY });
    if (decoration(a.id).kind === decoration(b.id).kind) {
      b.corners = a.corners;
      if (prior.rich && layer.rich) {
        layer.text = prior.text;
        layer.rich = prior.rich;
        layer.fontSize = prior.fontSize;
      }
    }
  }
  if (layer.effect && prior.effect) {
    const {
      target,
      placement,
      x,
      y,
      width,
      focus,
      region,
      hole,
      exclude,
      masks,
      feather,
      fade,
      strength,
      edge,
    } = prior.effect;
    const field = ["模様", "質感"].includes(
      material(layer.effect.id).rendererKind,
    );
    Object.assign(layer.effect, {
      target,
      placement,
      x,
      y,
      width,
      focus,
      region,
      hole,
      exclude: field && exclude !== "なし" ? "描画を抜く" : exclude,
      masks: field
        ? masks?.map((m) => (m.mode === "適用" ? m : { ...m, mode: "描画" }))
        : masks,
      feather,
      fade,
      strength,
      edge,
    });
  }
  Object.assign(layer, { id, x, y, w, h, angle, opacity, blend, visible });
  Object.assign(
    layer.initial,
    structuredClone({
      x,
      y,
      w,
      h,
      angle,
      opacity,
      blend,
      visible,
      decor: layer.decor,
      effect: layer.effect,
      text: layer.text,
      rich: layer.rich,
      fontSize: layer.fontSize,
    }),
  );
}
// Operate only on a scratch session or Studio.edit's isolated next session.
function build(s: Session, apply: Apply, targets: string[]) {
  const page = current(s),
    old = new Set(roots(page).map((l) => l.id));
  const slots = targets.map((id) => roots(page).find((l) => l.id === id)!);
  apply(s);
  const additions = roots(page).filter((l) => !old.has(l.id));
  if (!additions.length) throw Error("候補に素材がありません");
  const ids = additions.map((l) => l.id);
  const count = Math.min(slots.length, additions.length);
  if (count) {
    s.selection = ids.slice(0, count).concat(targets.slice(count));
    drop(s);
    for (let i = 0; i < count; i++) {
      const l = additions[i],
        slot = slots[i];
      inherit(l, slot);
      ids[i] = slot.id;
      for (const key of [
        "decor",
        "effect",
        "rich",
        "template",
        "mark",
        "slot",
      ] as const)
        delete slot[key];
      Object.assign(slot, l);
    }
  }
  s.selection = [ids.at(-1)!];
  return ids;
}
// Only the displayed page can be changed by a candidate. Asset bytes live
// separately in the library. Studio.edit validates the full project on commit.
function preview(base: Session, apply: Apply, targets: string[]) {
  const view = structuredClone({
    ...base,
    project: { ...base.project, pages: [current(base)] },
  });
  const ids = build(view, apply, targets);
  normalize(view);
  return { view, ids };
}
export function audition(
  a: Studio,
  label: string,
  apply: Apply,
  after = () => {},
  set = false,
) {
  if (a.busy) return;
  try {
    const { view, ids } = preview(a.s, apply, []);
    const added = roots(current(view)).find((l) => l.id === ids[0])!;
    const group = batches.get(a);
    const choice =
      set && group?.base === a.s
        ? group.ids.map((id) => roots(a.page).find((l) => l.id === id)!)
        : selected(a.s);
    const targets =
      (set || choice.length === 1) &&
      choice.every(
        (l) =>
          !l.locked &&
          l.visible &&
          !!l.effect === !!added.effect &&
          !!l.decor === !!added.decor,
      )
        ? choice.map((l) => l.id)
        : [];
    const key = set
      ? (added.effect ? "FX:" : "DC:") + label
      : (added.effect?.id ?? added.decor!.id);
    const t: Trial = {
      base: a.s,
      view,
      label,
      key,
      apply,
      after,
      targets,
      replace: false,
    };
    if (a.direct) {
      commit(a, t, false);
      return;
    }
    if (a.trial?.replace && targets.length) {
      t.view = preview(a.s, apply, targets).view;
      t.replace = true;
    }
    a.typeTrial = null;
    a.trial = t;
    a.notify();
  } catch (e) {
    a.fail(e);
  }
}
function commit(a: Studio, t: Trial, replace: boolean) {
  if (t.base !== a.s || a.busy) return false;
  let ids: string[] = [];
  a.edit((s) => {
    ids = build(s, t.apply, replace ? t.targets : []);
  });
  if (a.s === t.base) return false;
  batches.set(a, { base: a.s, ids });
  a.trial = null;
  t.after();
  a.notify();
  return true;
}
export function TrialBar({ a, done }: { a: Studio; done: () => void }) {
  const t = a.trial;
  if (!t) return null;
  return (
    <div className="trial">
      <div role="status">
        試し表示 · {t.label}　{t.replace ? "差し替え候補" : "追加候補"}
        （未保存）
      </div>
      {t.targets.length > 0 && (
        <button
          aria-pressed={t.replace}
          onClick={() => {
            try {
              const { view } = preview(
                a.s,
                t.apply,
                t.replace ? [] : t.targets,
              );
              a.trial = { ...t, view, replace: !t.replace };
              a.notify();
            } catch (e) {
              a.fail(e);
            }
          }}
        >
          {t.replace ? "追加で試す" : "差し替えて試す"}
        </button>
      )}
      <div className="trialActions">
        <button
          className="primary"
          aria-label="素材を追加"
          onClick={() => commit(a, t, false)}
        >
          追加
        </button>
        <button disabled={!t.targets.length} onClick={() => commit(a, t, true)}>
          差し替え
        </button>
        <button
          aria-label="確定して編集"
          onClick={() => {
            if (commit(a, t, t.replace)) done();
          }}
        >
          編集
        </button>
        <button
          onClick={() => {
            a.trial = null;
            a.notify();
          }}
        >
          キャンセル
        </button>
      </div>
    </div>
  );
}
