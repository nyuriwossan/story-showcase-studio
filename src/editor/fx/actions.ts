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
export function add(s: Session, id: string, mix: FX["mix"] = [], preset = "") {
  const d = material(id),
    p = current(s),
    h = layout(p).height;
  const effect = structuredClone({
    ...presetFX(preset, id),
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
export function saveSet(s: Session, name: string, hidden = false) {
  const ls = layout(current(s)).entries.filter(
    ({ l }) => (l.visible || hidden) && l.effect,
  );
  if (!ls.length || ls.length > 24)
    throw Error("保存対象の効果を1〜24枚にしてください");
  const layers = ls.map(
    ({
      l: {
        name,
        x,
        y,
        w,
        h,
        opacity,
        angle,
        blend,
        effect,
        mirrorX,
        mirrorY,
        visible,
      },
      dy,
    }) => {
      const v = makeLayer("effect", name, {
        x,
        y: y + dy,
        w,
        h,
        ...(mirrorX ? { mirrorX } : {}),
        ...(mirrorY ? { mirrorY } : {}),
        visible,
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

export function presetFX(name: string, id: string) {
  const f = structuredClone(material(id).initial);
  const schemes: Record<string, string[]> = {
    真紅の誓い: ["#ff3341", "#ff7381", "#c80036"],
    宵闇の誘惑: ["#9d61c4", "#ebcbff", "#593296"],
    深海の夢: ["#30abff", "#85ffff", "#3968fa"],
    禁忌の魔術: ["#64307e", "#3b1851", "#ab50ed"],
    春の訪れ: ["#fffadb", "#fff6b3", "#ffe3be"],
  };
  if (
    (id === "FX051" || id === "FX042" || id === "FX047" || id === "FX020") &&
    schemes[name]
  )
    f.colors = schemes[name];
  return f;
}
