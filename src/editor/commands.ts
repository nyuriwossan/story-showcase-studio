import { syncLinks, detachMissing, flattenDecor } from "./decor/link";
import { frame } from "./type/layout";
import {
  resolveEffect,
  descendants,
  angle,
  blockHeight,
  bounds,
  current,
  find,
  identity,
  layout,
  makeLayer,
  now,
  parent,
  roots,
  scopeOf,
  turn,
  type Block,
  type Layer,
  type Page,
  type Session,
} from "./model";
export const selected = (s: Session) =>
  s.selection.map((k) => find(current(s), k)!).filter(Boolean);
export const editable = (s: Session) => selected(s).filter((l) => !l.locked);
export function focus(s: Session, k: string | null) {
  s.camera = { zoom: 1, x: 0, y: 0 };
  s.pageId = k || s.project.pages[0].id;
  s.selection = [];
  s.scope = null;
}
export function insert(s: Session, l: Layer) {
  const p = current(s),
    b = scopeOf(p, s.scope);
  (b || p).layers.push(l);
  if (!b) p.order.push(l.id);
  s.selection = [l.id];
}
function remove(p: Page, l: Layer) {
  const target = parent(p, l) || p;
  target.layers = target.layers.filter((x) => x !== l);
  p.order = p.order.filter((k) => k !== l.id);
}
export function drop(s: Session) {
  for (const l of editable(s)) remove(current(s), l);
  s.selection = selected(s).map((l) => l.id);
}
function cloneLayer(l: Layer, map: Map<string, string>): Layer {
  const copy = { ...structuredClone(l), ...identity() };
  map.set(l.id, copy.id);
  if (l.children) copy.children = l.children.map((c) => cloneLayer(c, map));
  return copy;
}
function remap(ls: Layer[], map: Map<string, string>) {
  for (const l of descendants(ls))
    for (const v of [l, l.initial, l.template]) {
      if (v?.decor?.target && map.has(v.decor.target))
        v.decor.target = map.get(v.decor.target)!;
      const f = v?.effect;
      if (f && map.has(f.target)) f.target = map.get(f.target)!;
    }
}
export function cloneBlock(b: Block, map = new Map<string, string>()): Block {
  const c = {
    ...b,
    ...identity(),
    layers: b.layers.map((l) => cloneLayer(l, map)),
  };
  map.set(b.id, c.id);
  remap(c.layers, map);
  return c;
}
export function clonePage(p: Page): Page {
  p = structuredClone(p);
  const m = new Map<string, string>();
  const copy = {
    ...p,
    ...identity(),
    name: p.name.slice(0, 170) + " のコピー",
    blocks: p.blocks.map((b) => cloneBlock(b, m)),
    layers: p.layers.map((l) => cloneLayer(l, m)),
  };
  remap(roots(copy), m);
  copy.order = p.order.map((k) => m.get(k)!);
  return copy;
}
export function duplicate(s: Session) {
  const list = editable(s),
    p = current(s);
  s.selection = [];
  const copies = new Map<string, string>();
  for (const l of list) {
    const v = cloneLayer(l, copies);
    delete v.mark;
    delete v.slot;
    v.name = v.name.slice(0, 170) + " コピー";
    v.x += 20;
    v.y += 20;
    const b = parent(p, l);
    (b || p).layers.push(v);
    if (!b) p.order.push(v.id);
    s.selection.push(v.id);
  }
  remap(selected(s), copies);
}
export function swap<T>(a: T[], i: number, d: number) {
  if (i < 0 || i + d < 0 || i + d >= a.length) return;
  [a[i], a[i + d]] = [a[i + d], a[i]];
}
export function reorder(p: Page, l: Layer, d: number) {
  const b = parent(p, l);
  if (b) swap(b.layers, b.layers.indexOf(l), d);
  else swap(p.order, p.order.indexOf(l.id), d);
}
export function moveScope(s: Session, to: string | null) {
  const p = current(s),
    ls = editable(s),
    { offsets } = layout(p);
  for (const l of ls) {
    const origin = parent(p, l);
    if ((origin?.id ?? null) === to) continue;
    const dy = offsets.get(origin?.id || "") || 0;
    remove(p, l);
    const b = scopeOf(p, to);
    const delta = dy - (layout(p).offsets.get(to || "") || 0);
    l.y += delta;
    l.initial.y += delta;
    l.updatedAt = now();
    (b || p).layers.push(l);
    if (!b) p.order.push(l.id);
  }
  s.scope = to;
}
export function group(s: Session) {
  const p = current(s),
    ls = layout(p)
      .entries.map((v) => v.l)
      .filter((l) => s.selection.includes(l.id));
  if (ls.length < 2 || ls.some((l) => l.locked))
    throw Error("ロックされていないレイヤーを2つ以上選択してください");
  if (
    ls.some(
      (l) =>
        l.effect &&
        [l.effect, l.initial.effect].some((f) => f?.target !== "free"),
    )
  )
    throw Error("追従する効果はグループの外に配置してください");
  const b = parent(p, ls[0]);
  if (ls.some((l) => parent(p, l) !== b))
    throw Error("同じ配置先に移してからグループ化してください");
  const { x, y, w, h } = bounds(ls.map(frame));
  const g = makeLayer("group", "グループ", { x, y, w, h });
  const arr = b ? b.layers : p.order;
  const at =
    arr.findLastIndex((v) => ls.some((l) => v === l || v === l.id)) -
    ls.length +
    1;
  g.children = ls;
  for (const l of ls) {
    remove(p, l);
    l.x -= x;
    l.y -= y;
    l.updatedAt = now();
  }
  if (b) b.layers.splice(at, 0, g);
  else {
    p.layers.push(g);
    p.order.splice(at, 0, g.id);
  }
  s.selection = [g.id];
  s.scope = b?.id ?? null;
}
export function ungroup(s: Session) {
  const [g] = editable(s);
  if (!g?.children) return;
  const p = current(s),
    b = parent(p, g),
    at = b ? b.layers.indexOf(g) : p.order.indexOf(g.id),
    k = g.w / g.initial.w;
  const children = g.children;
  remove(p, g);
  for (const c of children) {
    const v = turn(
      c.x * k * (g.mirrorX ? -1 : 1),
      c.y * k * (g.mirrorY ? -1 : 1),
      g.angle,
    );
    if (!!g.mirrorX !== !!g.mirrorY) c.angle = -c.angle;
    if (g.mirrorX) c.mirrorX = !c.mirrorX;
    if (g.mirrorY) c.mirrorY = !c.mirrorY;
    c.x = g.x + v.x;
    c.y = g.y + v.y;
    c.w *= k;
    c.h *= k;
    flattenDecor(c, k);
    if (c.type === "text") c.textScale = (c.textScale ?? 1) * k;
    c.angle = angle(c.angle + g.angle);
    c.opacity *= g.opacity;
    c.visible = c.visible && g.visible;
    c.updatedAt = now();
  }
  if (b) b.layers.splice(at, 0, ...children);
  else {
    p.layers.push(...children);
    p.order.splice(at, 0, ...children.map((l) => l.id));
  }
  s.selection = children.map((l) => l.id);
}
export function align(s: Session, axis: "x" | "y", side: number) {
  const ls = editable(s),
    p = current(s),
    { entries, height } = layout(p),
    world = entries
      .filter((v) => ls.includes(v.l))
      .map(({ l, dy }) => frame({ ...l, y: l.y + dy }));
  const box =
    ls.length === 1
      ? { x: p.width / 2, y: height / 2, w: p.width, h: height }
      : bounds(world);
  const span = axis === "x" ? "w" : "h";
  for (const v of world) {
    const l = find(p, v.id)!;
    l[axis] +=
      box[axis] - v[axis] + (side * (box[span] - bounds([v])[span])) / 2;
    l.updatedAt = now();
  }
}
export function newBlock(s: Session) {
  const p = current(s),
    total = p.blocks.reduce((sum, b) => sum + blockHeight(b), 0);
  const block: Block = {
    ...identity(),
    name: "ブロック " + (p.blocks.length + 1),
    height: Math.max(64, Math.round(p.height / 2)),
    mode: "fixed",
    layers: [],
  };
  p.blocks.push(block);
  p.order.push(block.id);
  if (total + block.height > p.height) p.mode = "auto";
  s.scope = block.id;
  s.selection = [];
}
export function normalize(s: Session) {
  const p = current(s);
  if (!p) throw Error("ページが見つかりません");
  const pub = s.project.publication;
  if (
    !pub.station &&
    pub.pages.join() !== s.project.pages.map((p) => p.id).join()
  )
    pub.station = settings(s.project);
  if (pub.station) {
    pub.station.prints = pub.station.prints.filter((x) =>
      s.project.pages.some((q) => q.id === x.id),
    );
    pub.station.stream = pub.station.stream.filter(
      (x) => !("page" in x) || s.project.pages.some((q) => q.id === x.page),
    );
    for (const q of s.project.pages)
      if (!pub.station.stream.some((x) => "page" in x && x.page === q.id))
        pub.station.stream.push({ page: q.id });
  }
  s.project.publication.pages = s.project.pages.map((p) => p.id);
  s.selection = [...new Set(s.selection)].filter((k) =>
    roots(p).some((l) => l.id === k),
  );
  for (const set of s.project.sets ?? [])
    for (const { effect } of set.layers) {
      const k = effect.target;
      if (
        k !== "page" &&
        k !== "free" &&
        !s.project.pages.some(
          (pg) => scopeOf(pg, k) || find(pg, k)?.type === "image",
        )
      )
        effect.target = "free";
    }
  detachMissing(p, false);
  syncLinks(p);
  if (roots(p).some((l) => l.effect)) {
    const area = layout(p);
    for (const l of roots(p))
      if (l.effect) {
        for (const v of [l, l.initial, l.template]) {
          const f = v?.effect,
            k = f?.target;
          if (
            f &&
            k &&
            k !== "page" &&
            k !== "free" &&
            !scopeOf(p, k) &&
            find(p, k)?.type !== "image"
          )
            f.target = "free";
        }
        Object.assign(l, resolveEffect(p, l, area));
      }
  }
  if (!scopeOf(p, s.scope)) s.scope = null;
}
import { settings } from "./publication";
