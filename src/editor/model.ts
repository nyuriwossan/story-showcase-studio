import { markup, palette, plan, brief, groups } from "./design/schema";
import { decorSchema, material } from "./decor/catalog";
import { parseSVG } from "./decor/svg";
import { targets as decorTargets } from "./decor/link";
import { effectSchema } from "./fx/catalog";
import { rich, preset, validate } from "./type/settings";
import { frame } from "./type/layout";
import { photoSchema, effects, composites } from "./photo/settings";
import { z } from "zod";

export const uid = () => crypto.randomUUID();
export const now = () => new Date().toISOString();
const id = z.string().regex(/^[A-Za-z0-9_-]{1,80}$/);
const stamp = z.string().datetime();
const name = z.string().max(180);
const color = z.string().regex(/^#[a-fA-F0-9]{6}$/);
const meta = { id, createdAt: stamp, updatedAt: stamp };
export const identity = () => ({
  id: uid(),
  createdAt: now(),
  updatedAt: now(),
});
const size = z.number().min(1).max(32000);
const coord = z.number().min(-100000).max(100000);
const pixels = z.int().min(64).max(8192);
const mode = z.enum(["fixed", "auto"]);
const box = z.strictObject({
  x: coord,
  y: coord,
  w: size,
  h: size,
  angle: z.number().min(-360).max(360),
  opacity: z.number().min(0).max(1),
});
export type Box = z.infer<typeof box>;
const values = box.extend({
  mirrorX: z.boolean().optional(),
  mirrorY: z.boolean().optional(),
  decor: decorSchema.optional(),
  effect: effectSchema.optional(),
  fill: color,
  rich: rich.optional(),
  textScale: z.number().min(0.01).max(100).optional(),
  text: z.string().max(2000),
  fontSize: z.number().min(4).max(600),
  font: z.enum(["serif", "sans-serif"]),
  shape: z.enum(["rect", "ellipse", "triangle", "line"]),
  blend: z.enum(composites),
  visible: z.boolean(),
  locked: z.boolean(),
});
export type Values = z.infer<typeof values>;
export const types = [
  "background",
  "image",
  "text",
  "effect",
  "shape",
  "decoration",
  "filter",
  "group",
] as const;
const base = values.extend({
  mark: markup.optional(),
  slot: z.int().min(0).max(149).optional(),
  ...meta,
  type: z.enum(types),
  filterMode: z.literal("grayscale").optional(),
  name,
  assetId: id.optional(),
  photo: photoSchema.optional(),
  isolate: z.boolean().optional(),
  gradient: z.boolean().optional(),
  binding: z.enum(["fixed", "linked"]),
  initial: values,
  template: values.optional(),
});
export type Layer = z.infer<typeof base> & { children?: Layer[] };
export type Group = Layer & { type: "group"; children: Layer[] };
const layer: z.ZodType<Layer> = base.extend({
  // Removal of the target of a linked decoration can leave one isolated child.
  children: z.lazy(() => z.array(layer).min(1).max(300)).optional(),
});
const block = z.strictObject({
  ...meta,
  name,
  height: pixels,
  mode,
  layers: z.array(layer).max(300),
});
export type Block = z.infer<typeof block>;
import { station } from "./publication";
const page = z.strictObject({
  hidden: z.boolean().optional(),
  skip: z.boolean().optional(),
  fadeTop: z.int().min(0).max(8192).optional(),
  fadeBottom: z.int().min(0).max(8192).optional(),
  fixBackground: z.boolean().optional(),
  transparent: z.boolean().optional(),
  design: palette.optional(),
  grid: plan.optional(),
  pins: z.array(z.enum(groups)).max(8).optional(),
  person: z.int().min(0).max(49).optional(),
  ...meta,
  name,
  width: pixels,
  height: pixels,
  mode,
  background: color,
  linked: z.boolean(),
  blocks: z.array(block).max(50),
  layers: z.array(layer).max(300),
  order: z.array(id).max(350),
});
export type Page = z.infer<typeof page>;
const asset = z.strictObject({
  ...meta,
  name,
  hash: z.string().regex(/^[a-f0-9]{64}$/),
  bytes: z.int().positive().max(20000000),
  mime: z.enum(["image/png", "image/jpeg", "image/webp", "image/gif"]),
  width: z.int().positive().max(16384),
  height: z.int().positive().max(16384),
});
export type Asset = z.infer<typeof asset>;
const project = z.strictObject({
  brief: brief.optional(),
  ...meta,
  kind: z.literal("story-showcase-studio"),
  schemaVersion: z.literal(6),
  rendererVersion: z.literal(6),
  name,
  pages: z.array(page).min(1).max(50),
  art: z
    .array(z.strictObject({ id, name, raw: z.string().max(160000).optional() }))
    .max(80)
    .optional(),
  decorSets: z
    .array(
      z.strictObject({
        name,
        layers: z
          .array(values.extend({ name, decor: decorSchema }))
          .min(1)
          .max(40),
      }),
    )
    .max(30)
    .optional(),
  particles: z.array(id).max(100).optional(),
  sets: z
    .array(
      z.strictObject({
        name,
        layers: z
          .array(values.extend({ name, effect: effectSchema }))
          .min(1)
          .max(24),
      }),
    )
    .max(30)
    .optional(),
  looks: z
    .array(z.strictObject({ name, fx: effects }))
    .max(50)
    .default([]),
  assets: z.array(asset).max(300),
  theme: z.strictObject({ ...meta, background: color, ink: color }),
  fonts: z
    .array(
      z.strictObject({ id: z.string().regex(/^local_[a-f0-9]{64}$/), name }),
    )
    .max(300)
    .optional(),
  styles: z.array(preset).max(50).optional(),
  publication: z.strictObject({
    station: station.optional(),
    ...meta,
    markdown: z.array(z.string().max(30000)).max(50).optional(),
    pages: z.array(id),
    profile: name,
  }),
});
export type Project = z.infer<typeof project>;
export type Theme = Project["theme"];
export type Publication = Project["publication"];
export const cameraSchema = z.strictObject({
  zoom: z.number().min(0.3).max(8),
  x: z.number(),
  y: z.number(),
});
export const fitCamera = () => ({ x: 0, y: 0, zoom: 1 });
export type Version = {
  id: string;
  createdAt: string;
  updatedAt: string;
  revision: number;
  projectId: string;
  assetIds: string[];
  snapshot: Project;
  pageId: string;
  selection: string[];
  scope: string | null;
  camera: z.infer<typeof cameraSchema>;
  method: "Blob" | "ArrayBuffer";
};
export type Session = {
  project: Project;
  pageId: string;
  selection: string[];
  scope: string | null;
  camera: z.infer<typeof cameraSchema>;
};
export const initialState = (p: Project): Session => ({
  project: p,
  pageId: p.pages[0].id,
  selection: [],
  scope: null,
  camera: fitCamera(),
});
export const current = (s: Session) =>
  s.project.pages.find((p) => p.id === s.pageId)!;
export function blankPage(
  title = "ページ 1",
  width = 800,
  height = 1120,
): Page {
  return {
    ...identity(),
    name: title,
    width,
    height,
    mode: "fixed",
    linked: true,
    background: "#ffffff",
    layers: [],
    blocks: [],
    order: [],
  };
}
export function blank(name = "無題の作品"): Project {
  const p = blankPage();
  return {
    ...identity(),
    kind: "story-showcase-studio",
    schemaVersion: 6,
    rendererVersion: 6,
    name,
    theme: { ...identity(), background: "#ffffff", ink: "#16394c" },
    pages: [p],
    assets: [],
    looks: [],
    publication: { ...identity(), profile: "default", pages: [p.id] },
  };
}
export function makeLayer(
  type: Layer["type"],
  name: string,
  props: Partial<Values> = {},
  assetId?: string,
): Layer {
  const initial: Values = {
    x: 400,
    y: 560,
    w: 360,
    h: 200,
    angle: 0,
    opacity: 1,
    fill: "#158777",
    text: "テキスト",
    fontSize: 54,
    font: "serif",
    shape: "rect",
    blend: "source-over",
    visible: true,
    locked: false,
    ...props,
  };
  return {
    ...identity(),
    type,
    name,
    ...initial,
    ...(type === "filter" ? { filterMode: "grayscale" as const } : {}),
    initial: { ...initial },
    ...(assetId ? { assetId } : {}),
    binding: "fixed",
  };
}
export const roots = (p: Page) => [
  ...p.layers,
  ...p.blocks.flatMap((b) => b.layers),
];
export const find = (p: Page, k: string) => roots(p).find((l) => l.id === k);
export const parent = (p: Page, l: Layer) =>
  p.blocks.find((b) => b.layers.includes(l));
export const scopeOf = (p: Page, key: string | null) =>
  p.blocks.find((b) => b.id === key);
export const turn = (x: number, y: number, a: number) => {
  const r = (a * Math.PI) / 180;
  return {
    x: x * Math.cos(r) - y * Math.sin(r),
    y: x * Math.sin(r) + y * Math.cos(r),
  };
};
export const angle = (v: number) => (((v % 360) + 540) % 360) - 180;
export function bounds(ls: Pick<Box, "x" | "y" | "w" | "h" | "angle">[]) {
  const points = ls.flatMap((l) =>
    [-1, 1].flatMap((i) =>
      [-1, 1].map((j) => {
        const v = turn((l.w * i) / 2, (l.h * j) / 2, l.angle);
        return { x: l.x + v.x, y: l.y + v.y };
      }),
    ),
  );
  const xs = points.map((v) => v.x),
    ys = points.map((v) => v.y);
  const left = Math.min(...xs),
    right = Math.max(...xs),
    top = Math.min(...ys),
    bottom = Math.max(...ys);
  return {
    x: (left + right) / 2,
    y: (top + bottom) / 2,
    w: right - left,
    h: bottom - top,
    left,
    right,
    top,
    bottom,
  };
}
export const unbound = (l: Layer) =>
  !l.decor?.target && (!l.effect || l.effect.target === "free");
export const blockHeight = (b: Block) =>
  b.mode === "fixed"
    ? b.height
    : Math.max(
        b.height,
        Math.ceil(
          bounds(
            b.layers.filter((l) => !l.mark?.parked && unbound(l)).map(frame),
          ).bottom,
        ),
      );
export function layout(p: Page) {
  let total = 0;
  const offsets = new Map<string, number>();
  for (const b of p.blocks) {
    offsets.set(b.id, total);
    total += blockHeight(b);
  }
  const entries = p.order.flatMap((k) => {
    const b = scopeOf(p, k);
    return b
      ? b.layers.map((l) => ({ l, dy: offsets.get(k)! }))
      : [{ l: p.layers.find((l) => l.id === k)!, dy: 0 }];
  });
  return {
    entries,
    offsets,
    height:
      p.mode === "auto"
        ? Math.max(
            p.height,
            total,
            Math.ceil(
              bounds(
                p.layers
                  .filter((l) => !l.mark?.parked && unbound(l))
                  .map(frame),
              ).bottom,
            ),
          )
        : p.height,
  };
}
export function descendants(ls: Layer[]): Layer[] {
  return ls.flatMap((l) => [l, ...descendants(l.children || [])]);
}
function sameKeys(keys: string[], ids: string[]) {
  return (
    keys.length === ids.length &&
    new Set(keys).size === keys.length &&
    ids.every((k) => keys.includes(k))
  );
}
export const used = (p: Project) =>
  new Set([
    ...(p.particles ?? []),
    ...(p.brief?.cast.flatMap((c) => (c.portrait ? [c.portrait] : [])) ?? []),
    ...(p.art ?? []).filter((a) => !a.raw).map((a) => a.id),
    ...p.pages.flatMap((page) =>
      descendants(roots(page)).flatMap((l) =>
        [l.assetId, l.photo?.mask.asset, l.photo?.double.asset].filter(
          (id): id is string => !!id,
        ),
      ),
    ),
  ]);
// Anchored effects do not contribute to automatic height. Resolve in the owner's
// space, independently of the target's position in the painting order.
export function resolveEffect(p: Page, l: Layer, area = layout(p)) {
  const k = l.effect?.target;
  if (!k || k === "free") return l;
  const local = area.offsets.get(parent(p, l)?.id ?? "") ?? 0;
  const img = area.entries.find((e) => e.l.id === k && e.l.type === "image");
  if (img) {
    const { x, y, w, h, angle } = img.l;
    return { ...l, x, y: y + img.dy - local, w, h, angle };
  }
  const b = scopeOf(p, k);
  if (k !== "page" && !b) return l;
  const h = b ? blockHeight(b) : area.height;
  return {
    ...l,
    w: p.width,
    h,
    x: p.width / 2,
    y: (area.offsets.get(k) ?? 0) + h / 2 - local,
    angle: 0,
  };
}
export function verifyProject(raw: unknown): Project {
  if ((raw as Project)?.schemaVersion !== 6)
    throw Error("対応していないデータ版です。元データを保管してください。");
  // Limit recursive input before schema parsing.
  const stack: [[unknown, number]] = [[raw, 0]];
  let count = 0;
  while (stack.length) {
    const [v, d] = stack.pop()!;
    if (d > 28 || ++count > 150000) throw Error("データが大きすぎます");
    if (v && typeof v === "object")
      for (const x of Object.values(v)) stack.push([x, d + 1]);
  }
  const result = project.safeParse(raw);
  if (!result.success)
    throw Error(
      "作品形式が不正です（" + result.error.issues[0].path.join(".") + "）",
    );
  const p = result.data,
    seen = new Set<string>(),
    assets = new Set(p.assets.map((a) => a.id));
  function check(obj: { id: string }) {
    if (seen.has(obj.id)) throw Error("IDが重複しています");
    seen.add(obj.id);
  }
  [p, p.theme, p.publication, ...p.assets].forEach(check);
  const pub = p.publication.station;
  if (pub) {
    const ids = pub.stream.flatMap((x) => ("page" in x ? [x.page] : []));
    if (
      !pub.profiles[pub.active] ||
      new Set(ids).size !== p.pages.length ||
      ids.length !== p.pages.length ||
      ids.some((id) => !p.pages.some((q) => q.id === id))
    )
      throw Error("掲載構成が不正です");
  }
  if (p.publication.pages.join() !== p.pages.map((x) => x.id).join())
    throw Error("掲載ページ参照が不正です");
  if (p.brief?.cast.some((c) => c.portrait && !assets.has(c.portrait)))
    throw Error("人物画像がありません");
  const library = new Set(p.particles);
  if (
    library.size !== (p.particles ?? []).length ||
    [...library].some(
      (k) =>
        !assets.has(k) ||
        p.assets.find((a) => a.id === k)?.mime === "image/gif",
    )
  )
    throw Error("粒子ライブラリの参照が不正です");
  function checkMix(v: Values) {
    if (v.effect?.mix.some((m) => !library.has(m.asset)))
      throw Error("粒子素材がありません");
  }
  const targets = new Set([
    "page",
    "free",
    ...p.pages.flatMap((pg) =>
      [...pg.blocks, ...roots(pg).filter((v) => v.type === "image")].map(
        (v) => v.id,
      ),
    ),
  ]);
  for (const set of p.sets ?? [])
    for (const v of set.layers) {
      checkMix(v);
      if (!targets.has(v.effect.target))
        throw Error("セットの効果対象がありません");
    }
  const art = new Set<string>();
  for (const a of p.art ?? []) {
    if (art.has(a.id)) throw Error("装飾素材の重複");
    art.add(a.id);
    if (a.raw !== undefined) {
      if (!a.id.startsWith("svg_")) throw Error("SVG参照が不正です");
      parseSVG(a.raw);
    } else if (
      !p.assets.some(
        (v) => v.id === a.id && ["image/png", "image/webp"].includes(v.mime),
      )
    )
      throw Error("装飾の原本がありません");
  }
  function checkDecor(v: Values) {
    const d = v.decor!;
    if (d.source && !art.has(d.source)) throw Error("装飾の参照が不正です");
    if (["badge", "card"].includes(material(d.id).kind) !== !!v.rich)
      throw Error("装飾の文字参照が不正です");
    if (v.rich) validate(v.text, v.rich);
  }
  for (const set of p.decorSets ?? [])
    for (const v of set.layers) {
      checkDecor(v);
      if (v.decor.target || v.effect)
        throw Error("セットは独立した装飾のみ使用できます");
    }
  for (const pg of p.pages) {
    [pg, ...pg.blocks].forEach(check);
    if (
      !sameKeys(
        pg.order,
        [...pg.layers, ...pg.blocks].map((x) => x.id),
      )
    )
      throw Error("重ね順が不正です");
    const ls = descendants(roots(pg));
    if (ls.length > 300) throw Error("ページの上限は300レイヤーです");
    const allowed = decorTargets(pg);
    for (const l of ls) {
      check(l);
      for (const v of [l, l.initial, l.template])
        if (v?.decor) {
          checkDecor(v);
          if (
            v.decor.id !== l.decor?.id ||
            (v.decor.target &&
              (!allowed.has(v.decor.target) || v.decor.target === l.id)) ||
            l.type !==
              (material(v.decor.id).kind === "shape" ? "shape" : "decoration")
          )
            throw Error("装飾の連動先・種類が不正です");
        } else if (v && l.decor) throw Error("装飾設定がありません");
        else if (v?.rich) {
          if (l.type !== "text") throw Error("文字設定の参照が不正です");
          validate(v.text, v.rich);
        }
      if (
        l.photo &&
        (l.type !== "image" ||
          [l.photo.mask.asset, l.photo.double.asset].some(
            (k) => k && !assets.has(k),
          ))
      )
        throw Error("画像参照が不正です");
      for (const v of [l, l.initial, l.template])
        if (v) {
          if (
            !!v.effect !== (l.type === "effect") ||
            v.effect?.id !== l.effect?.id
          )
            throw Error("効果設定が不正です");
          checkMix(v);
          const k = v.effect?.target;
          if (
            k !== undefined &&
            k !== "free" &&
            (!roots(pg).includes(l) ||
              (k !== "page" &&
                !scopeOf(pg, k) &&
                find(pg, k)?.type !== "image"))
          )
            throw Error("効果対象がありません");
        }
      if (l.type === "decoration" && !l.decor)
        throw Error("装飾設定がありません");
      if ((l.type === "filter") !== !!l.filterMode)
        throw Error("フィルター設定が不正です");
      if ((l.type === "group") !== !!l.children)
        throw Error("グループ構造が不正です");
      if (
        l.type === "image" ? !l.assetId || !assets.has(l.assetId) : !!l.assetId
      )
        throw Error("画像参照が不正です");
      if (
        l.type === "group" &&
        Math.abs(l.w / l.initial.w - l.h / l.initial.h) > 0.001
      )
        throw Error("グループの比率が不正です");
    }
    if (layout(pg).height > 16384) throw Error("自動高さが16,384pxを超えます");
  }
  const refs = used(p);
  if (p.assets.some((a) => a.id !== "img_" + a.hash || !refs.has(a.id)))
    throw Error("素材IDと参照情報が一致しません");
  return p;
}
