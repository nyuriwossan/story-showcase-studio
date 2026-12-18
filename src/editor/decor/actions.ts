import { flattenDecor } from "./link";
import { material, geometry, presets } from "./catalog";
import {
  blockHeight,
  current,
  find,
  layout,
  makeLayer,
  scopeOf,
  turn,
  type Session,
  type Layer,
  type Project,
  type Values,
} from "../model";
import { insert } from "../commands";
import { defaults as photo } from "../photo/settings";
import { defaults as text } from "../type/settings";
import { parseSVG } from "./svg";

export function create(id: string, theme?: Project["theme"], source = "") {
  const m = material(id),
    card = m.kind === "card",
    badge = m.kind === "badge";
  const decor = structuredClone({ ...m.initial, source });
  if (theme)
    Object.assign(decor, {
      color: theme.background,
      ink: theme.ink,
      second: theme.ink,
      accent: theme.background,
      txt: theme.ink,
    });
  const v: Partial<Values> = {
    w: m.w,
    h: m.h,
    decor,
    opacity: m.kind === "pattern" ? 0.46 : 1,
  };
  if (card || badge)
    Object.assign(v, {
      text: m.text,
      rich: { ...text(), fit: card ? "自動拡張" : "自動縮小" },
      fontSize: card ? 34 : 52,
    });
  return makeLayer(m.kind === "shape" ? "shape" : "decoration", m.name, v);
}
function center(s: Session) {
  const page = current(s),
    b = scopeOf(page, s.scope);
  return { w: page.width, h: b ? blockHeight(b) : layout(page).height };
}
export function add(s: Session, id: string, theme = false, source = "") {
  const l = create(id, theme ? s.project.theme : undefined, source),
    { w, h } = center(s);
  if (source) {
    const a = s.project.art!.find((a) => a.id === source)!;
    const image = s.project.assets.find((v) => v.id === source);
    const [W, H] = a.raw
      ? parseSVG(a.raw).view.slice(2)
      : [image!.width, image!.height];
    const k = 380 / Math.max(W, H);
    l.w = Math.max(1, W * k);
    l.h = Math.max(1, H * k);
    l.name = a.name;
  }
  const k = Math.min(1, (0.94 * w) / l.w, (0.94 * h) / l.h);
  const box = {
    x: w / 2,
    y: h / 2,
    w: Math.max(1, l.w * k),
    h: Math.max(1, l.h * k),
  };
  Object.assign(l, box);
  Object.assign(l.initial, box);
  insert(s, l);
  return l;
}
export function placeSet(s: Session, index: number, theme = false) {
  const { w, h } = center(s),
    ps = presets[index],
    ls = ps.ids.map((id) => add(s, id, theme));
  ls.forEach((l, i) => {
    const poses = [
      [
        [0.5, 0.5, 1],
        [0.5, 0.17, 0.52],
        [0.5, 0.65, 0.92],
        [0.5, 0.51, 0.76],
      ],
      [
        [0.5, 0.5, 1],
        [0.53, 0.38, 0.68],
        [0.68, 0.7, 0.53],
        [0.5, 0.56, 0.83],
      ],
      [
        [0.5, 0.5, 1],
        [0.26, 0.28, 0.82],
        [0.5, 0.43, 0.6],
        [0.5, 0.68, 1],
      ],
      [
        [0.5, 0.34, 0.8],
        [0.5, 0.56, 0.85],
        [0.5, 0.7, 0.86],
      ],
      [
        [0.5, 0.5, 1],
        [0.5, 0.38, 0.99],
        [0.5, 0.64, 1],
      ],
      [
        [0.5, 0.61, 1],
        [0.33, 0.36, 0.86],
        [0.69, 0.73, 0.44],
      ],
      [
        [0.5, 0.5, 1],
        [0.38, 0.46, 0.48],
        [0.58, 0.49, 0.92],
      ],
      [
        [0.5, 0.5, 1],
        [0.5, 0.5, 0.93],
        [0.5, 0.3, 0.67],
      ],
      [
        [0.5, 0.5, 1],
        [0.5, 0.6, 0.9],
        [0.5, 0.37, 0.96],
      ],
      [
        [0.5, 0.5, 1],
        [0.5, 0.39, 1],
        [0.5, 0.68, 1],
      ],
      [
        [0.5, 0.34, 0.65],
        [0.5, 0.55, 1],
        [0.5, 0.68, 0.98],
      ],
      [
        [0.5, 0.5, 1],
        [0.5, 0.64, 0.8],
        [0.5, 0.35, 0.87],
      ],
      [
        [0.5, 0.5, 0.95],
        [0.5, 0.18, 0.8],
        [0.43, 0.62, 0.79],
      ],
      [
        [0.5, 0.5, 1],
        [0.5, 0.77, 1],
        [0.5, 0.23, 0.58],
      ],
      [
        [0.5, 0.5, 1],
        [0.5, 0.5, 0.92],
        [0.5, 0.3, 0.86],
      ],
      [
        [0.5, 0.5, 1],
        [0.5, 0.38, 1],
        [0.5, 0.5, 0.72],
      ],
      [
        [0.5, 0.5, 1],
        [0.4, 0.5, 0.97],
        [0.65, 0.34, 0.72],
      ],
      [
        [0.37, 0.29, 1],
        [0.64, 0.71, 0.53],
        [0.61, 0.42, 0.91],
      ],
      [
        [0.5, 0.56, 1],
        [0.25, 0.42, 0.66],
        [0.72, 0.66, 0.64],
      ],
      [
        [0.5, 0.43, 1],
        [0.5, 0.25, 0.53],
        [0.5, 0.65, 0.95],
      ],
      [
        [0.5, 0.4, 1],
        [0.5, 0.26, 0.9],
        [0.5, 0.59, 0.87],
      ],
      [
        [0.5, 0.3, 1],
        [0.5, 0.51, 0.94],
        [0.5, 0.72, 0.95],
      ],
      [
        [0.36, 0.39, 0.72],
        [0.5, 0.59, 0.89],
        [0.5, 0.5, 0.96],
      ],
      [
        [0.5, 0.4, 1],
        [0.5, 0.62, 1],
        [0.68, 0.32, 0.62],
      ],
      [
        [0.5, 0.32, 0.98],
        [0.5, 0.57, 0.95],
        [0.5, 0.75, 0.51],
      ],
      [
        [0.5, 0.38, 0.98],
        [0.5, 0.64, 0.8],
        [0.36, 0.68, 0.56],
      ],
    ];
    const [x, y, scale] =
      index >= 4
        ? poses[index - 4][i]
        : [
            [
              [0.47, 0.38, 1],
              [0.58, 0.36, 0.31],
              [0.5, 0.59, 1],
            ],
            [
              [0.63, 0.33, 0.31],
              [0.36, 0.34, 0.48],
              [0.5, 0.53, 1],
            ],
            [
              [0.42, 0.24, 1],
              [0.6, 0.47, 1],
              [0.42, 0.7, 1],
            ],
            [
              [0.5, 0.5, 1],
              [0.5, 0.37, 0.85],
              [0.5, 0.26, 0.93],
            ],
          ][index][i];
    const b = {
      x: w * x,
      y: h * y,
      w: Math.max(1, l.w * scale),
      h: Math.max(1, l.h * scale),
    };
    Object.assign(l, b);
    Object.assign(l.initial, b);
  });
}
export function mask(s: Session, l: Layer, id: string) {
  const d = l.decor!,
    img = find(current(s), id);
  if (!img || img.locked || img.type !== "image")
    throw Error("対象画像のロックを解除してください");
  const { shape, sides, radius, sweep, bend, depth, points } = d;
  const ph = (img.photo ??= photo());
  ph.mask = {
    ...ph.mask,
    vector: {
      ...geometry.parse({ shape, sides, radius, sweep, bend, depth, points }),
      stroke: d.width,
    },
    flipX: d.flipX,
    flipY: d.flipY,
  };
  s.selection = [id];
}
export function saveSet(s: Session, name: string) {
  const p = current(s),
    result: NonNullable<Project["decorSets"]>[number]["layers"] = [];
  function collect(
    l: Layer,
    x: number,
    y: number,
    k: number,
    a: number,
    alpha: number,
  ) {
    const v = turn(l.x * k, l.y * k, a);
    const angle = ((l.angle + a + 540) % 360) - 180;
    if (l.decor) {
      const copy = structuredClone(l);
      flattenDecor(copy, k);
      const decor = { ...copy.decor!, target: "" };
      result.push({
        ...copy.initial,
        decor,
        ...(copy.rich ? { rich: copy.rich } : {}),
        text: l.text,
        fontSize: copy.fontSize,
        visible: true,
        locked: false,
        blend: l.blend,
        name: l.name,
        x: x + v.x,
        y: y + v.y,
        w: l.w * k,
        h: l.h * k,
        angle,
        opacity: alpha * l.opacity,
      });
    }
    for (const child of l.children ?? [])
      collect(
        child,
        x + v.x,
        y + v.y,
        (k * l.w) / l.initial.w,
        angle,
        alpha * l.opacity,
      );
  }
  const entries = layout(p).entries.filter((v) => s.selection.includes(v.l.id));
  for (const { l, dy } of entries) collect(l, 0, dy, 1, 0, 1);
  if (!result.length || result.length > 40)
    throw Error("装飾を1〜40件選んでください");
  (s.project.decorSets ??= []).push({ name, layers: result });
}
export function reuse(s: Session, index: number) {
  const dy = layout(current(s)).offsets.get(s.scope ?? "") ?? 0;
  for (const { name, ...v } of structuredClone(
    s.project.decorSets![index].layers,
  )) {
    v.y -= dy;
    insert(
      s,
      makeLayer(
        material(v.decor.id).kind === "shape" ? "shape" : "decoration",
        name,
        v,
      ),
    );
  }
}
