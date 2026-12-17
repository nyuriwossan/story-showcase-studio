import { anchors } from "./catalog";
import {
  angle,
  turn,
  roots,
  descendants,
  layout,
  blockHeight,
  type Page,
  type Layer,
} from "../model";
import { frame } from "../type/layout";
type Pose = Pick<Layer, "x" | "y" | "w" | "h" | "angle">;
type Space = { x: number; y: number; angle: number; k: number };
const root = { x: 0, y: 0, angle: 0, k: 1 };
function world(p: Space, l: Pose) {
  const v = turn(l.x * p.k, l.y * p.k, p.angle);
  return {
    x: p.x + v.x,
    y: p.y + v.y,
    w: l.w * p.k,
    h: l.h * p.k,
    angle: angle(l.angle + p.angle),
  };
}
export const eligible = (l: Layer) =>
  l.type === "text" ||
  l.type === "image" ||
  (l.type === "shape" && !l.decor?.target);
export function targets(page: Page) {
  return new Set([
    "page",
    ...page.blocks.map((b) => b.id),
    ...descendants(roots(page))
      .filter(eligible)
      .map((l) => l.id),
  ]);
}
export function resolveLinks(page: Page) {
  const out = new Map<string, Pose>();
  if (!descendants(roots(page)).some((l) => l.decor?.target)) return out;
  const area = layout(page),
    poses = new Map<string, Pose>(),
    owners = new Map<Layer, Space>();
  function visit(l: Layer, p: Space) {
    const b = world(p, frame(l));
    if (eligible(l)) poses.set(l.id, b);
    if (l.decor?.target) owners.set(l, p);
    for (const child of l.children ?? [])
      visit(child, { ...b, k: b.w / l.initial.w });
  }
  for (const { l, dy } of area.entries) visit(l, { ...root, y: dy });
  function rect(key: string, h: number, top = 0) {
    poses.set(key, {
      x: page.width / 2,
      y: top + h / 2,
      w: page.width,
      h,
      angle: 0,
    });
  }
  rect("page", area.height);
  for (const b of page.blocks)
    rect(b.id, blockHeight(b), area.offsets.get(b.id));
  for (const [l, p] of owners) {
    const d = l.decor!,
      b = poses.get(d.target);
    if (!b) continue;
    const size = d.follow !== "移動のみ",
      move = d.follow !== "サイズのみ";
    const w = size ? Math.max(1, b.w / p.k + 2 * d.margin) : l.w,
      h = size ? Math.max(1, b.h / p.k + 2 * d.margin) : l.h;
    const i = anchors.indexOf(d.anchor),
      offset = turn(
        ((b.w - w * p.k) * ((i % 3) - 1)) / 2 + d.dx * p.k,
        ((b.h - h * p.k) * (Math.floor(i / 3) - 1)) / 2 + d.dy * p.k,
        b.angle,
      );
    const v = turn(b.x + offset.x - p.x, b.y + offset.y - p.y, -p.angle);
    out.set(l.id, {
      w,
      h,
      x: move ? v.x / p.k : l.x,
      y: move ? v.y / p.k : l.y,
      angle: move ? angle(b.angle - p.angle) : l.angle,
    });
  }
  return out;
}
export function syncLinks(page: Page) {
  const map = resolveLinks(page);
  if (map.size)
    for (const l of descendants(roots(page)))
      if (map.has(l.id)) Object.assign(l, map.get(l.id));
}
export function missingLinks(page: Page) {
  const valid = targets(page);
  return descendants(roots(page)).filter(
    (l) => l.decor?.target && !valid.has(l.decor.target),
  );
}
export function detachMissing(page: Page, remove: boolean) {
  const missing = new Set(missingLinks(page));
  if (!missing.size) return;
  function prune(list: Layer[]) {
    for (const l of list) {
      if (missing.has(l) && l.decor) l.decor.target = "";
      if (l.children) {
        l.children = prune(l.children);
        if (!l.children.length) missing.add(l);
      }
    }
    return list.filter((l) => !remove || !missing.has(l));
  }
  page.layers = prune(page.layers);
  for (const b of page.blocks) b.layers = prune(b.layers);
  page.order = page.order.filter(
    (id) => ![...missing].some((l) => remove && l.id === id),
  );
}

// Flatten the inherited scale only when leaving a group or saving its parts.
// Resizing a frame directly must keep these logical lengths unchanged.
export function flattenDecor(l: Layer, k: number) {
  if (!l.decor || k === 1) return;
  const d = { ...l.decor };
  for (const key of [
    "width",
    "pad",
    "part",
    "gap",
    "radius",
    "ox",
    "oy",
    "shade",
    "glow",
    "blur",
    "dx",
    "dy",
    "margin",
  ] as const) {
    const limits = {
      width: [0.25, 90],
      pad: [0, 500],
      part: [2, 800],
      gap: [0, 500],
      radius: [0, 500],
      ox: [-500, 500],
      oy: [-500, 500],
      shade: [0, 80],
      glow: [0, 80],
      blur: [0, 32],
      dx: [-32000, 32000],
      dy: [-32000, 32000],
      margin: [-1000, 1000],
    };
    const [lo, hi] = limits[key];
    d[key] = Math.min(hi, Math.max(lo, d[key] * k));
  }
  l.decor = d;
  if (l.rich) l.fontSize = Math.max(4, Math.min(600, l.fontSize * k));
}
