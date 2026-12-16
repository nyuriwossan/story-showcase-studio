import {
  current,
  makeLayer,
  roots,
  scopeOf,
  layout,
  type Session,
  type Project,
} from "../model";
import { insert } from "../commands";
import { material, type FX } from "./catalog";
export type SetData = NonNullable<Project["sets"]>[number];
export function add(s: Session, id: string, mix: FX["mix"] = []) {
  const d = material(id),
    p = current(s),
    h = layout(p).height;
  const effect = structuredClone({
    ...d.initial,
    target: s.scope ?? "page",
    mix,
  });
  const l = makeLayer("effect", d.name, {
    effect,
    x: p.width / 2,
    y: h / 2,
    w: p.width,
    h,
    opacity: d.opacity,
  });
  insert(s, l);
  return l;
}
export function saveSet(s: Session, name: string) {
  const ls = layout(current(s)).entries.filter(
    ({ l }) => l.visible && l.effect,
  );
  if (!ls.length || ls.length > 24)
    throw Error("表示中の効果を1〜24枚にしてください");
  const layers = ls.map(
    ({ l: { name, x, y, w, h, opacity, angle, blend, effect }, dy }) => {
      const v = makeLayer("effect", name, {
        x,
        y: y + dy,
        w,
        h,
        opacity,
        angle,
        blend,
      });
      return { ...v.initial, name, effect: structuredClone(effect!) };
    },
  );
  (s.project.sets ??= []).push({ name, layers });
}
export function applySet(s: Session, set: SetData) {
  const p = current(s);
  for (const v of structuredClone(set.layers)) {
    const k = v.effect.target;
    if (
      k !== "page" &&
      k !== "free" &&
      !scopeOf(p, k) &&
      !roots(p).some((l) => l.type === "image" && l.id === k)
    )
      v.effect.target = "free";
    const { name, ...props } = v;
    props.y -= layout(p).offsets.get(s.scope ?? "") ?? 0;
    insert(s, makeLayer("effect", name, props));
  }
}
