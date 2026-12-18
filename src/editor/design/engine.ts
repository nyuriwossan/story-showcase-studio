import {
  identity,
  blank,
  blankPage,
  makeLayer,
  roots,
  descendants,
  used,
  verifyProject,
  type Page,
  type Layer,
  type Project,
  type Values,
} from "../model";
import { create } from "../decor/actions";
import { material } from "../fx/catalog";
import { defaults as photo, presets } from "../photo/settings";
import { defaults, revise } from "../type/settings";
import { samples } from "../type/presets";
import {
  groups,
  type Brief,
  type Palette,
  type Plan,
  type Role,
  type Slot,
} from "./schema";
import { code, themes } from "./themes";
import type { Library } from "../storage";
export type Part = (typeof groups)[number];
const keys: Record<Part, (keyof Palette)[]> = {
  配色: ["main", "sub", "body", "accent"],
  書体: ["title", "heading", "copy", "latin"],
  文字装飾: ["style"],
  画像加工: ["tone"],
  効果: ["fx"],
  "飾り枠・罫線": ["frame", "rule"],
  背景模様: ["pattern"],
  "余白・間隔": ["space", "gap"],
};
export const empty: Brief = { title: "", intro: "", cast: [] };
export const labels: Record<Role, string> = {
  題: "作品名",
  見: "見出し",
  文: "紹介文",
  名: "人物名",
  人: "プロフィール",
  台: "セリフ",
  画: "画像",
  問: "質問",
  答: "回答",
  線: "罫線",
  帯: "タイトル帯",
  関: "関係",
  欄: "カード",
};
export function value(b: Brief, r: Role, i: number) {
  const c = b.cast[i];
  return (
    (
      {
        題: b.title,
        文: b.intro,
        見: b.heading,
        問: b.questions?.split("\n")[i],
        答: b.answers?.split("\n")[i],
        関: b.relations?.split("\n")[i],
        名: c?.name,
        人: c?.fields.join("\n"),
        台: c?.quote,
      } as Partial<Record<Role, string>>
    )[r] || labels[r]
  );
}
export function synchronize(p: Project, next: Brief) {
  const prev = p.brief ?? empty;
  for (const pg of p.pages)
    for (const l of descendants(roots(pg))) {
      const m = l.mark;
      if (!m?.role || m.fixed || m.private || l.locked) continue;
      const i = m.index ?? 0,
        r = m.role;
      if (l.type === "image") {
        const id = next.cast[i]?.portrait;
        if (id && prev.cast[i]?.portrait === l.assetId) l.assetId = id;
        continue;
      }
      if (l.type !== "text") continue;
      const t = value(next, r, i);
      if (value(prev, r, i) !== t && l.text === value(prev, r, i)) {
        if (l.rich) l.rich = revise(l.text, t, l.rich);
        l.text = t;
      }
    }
  p.brief = structuredClone(next);
}
function snapshot(l: Layer) {
  const v = { ...l.initial };
  for (const k of Object.keys(v) as (keyof Values)[])
    Object.assign(v, { [k]: l[k] });
  if (l.rich) v.rich = l.rich;
  l.template = structuredClone(v);
}
function colorize(l: Layer, d: Palette) {
  if (l.decor)
    Object.assign(l.decor, {
      color: d.accent,
      ink: d.accent,
      second: d.sub,
      accent: d.main,
    });
  if (l.mark?.role === "帯" || l.mark?.role === "欄")
    l.fill = l.mark.role === "帯" ? d.bg : d.accent;
  if (l.type === "text") {
    l.binding = "fixed";
    const role = l.mark?.role ?? "文";
    l.fill = "題名".includes(role)
      ? d.main
      : "見問関".includes(role)
        ? d.sub
        : d.body;
    if (l.rich) Object.assign(l.rich, { paper: d.bg, edge: d.accent });
  }
}
function style(l: Layer, d: Palette, parts: readonly Part[]) {
  if (l.locked || l.mark?.fixed) return;
  const role = l.mark?.role ?? "文";
  if (
    l.type === "text" &&
    (parts.includes("書体") || parts.includes("文字装飾"))
  ) {
    const rich = (l.rich ??= defaults());
    if (parts.includes("書体"))
      Object.assign(rich, {
        ja:
          role === "題"
            ? d.title
            : "名見問関".includes(role)
              ? d.heading
              : d.copy,
        latin: d.latin,
        weight: 400,
      });
    if (parts.includes("文字装飾") && "題見名".includes(role)) {
      const preset = samples[d.style - 1]?.style;
      rich.fx = structuredClone(preset?.fx ?? []);
      rich.tracking = preset?.tracking ?? 0;
      rich.plate = preset?.plate ?? "なし";
    }
  }
  if (parts.includes("配色") && (l.mark || l.type === "text")) colorize(l, d);
  if (parts.includes("画像加工") && l.type === "image") {
    const ph = (l.photo ??= photo());
    const fx = photo().fx;
    for (const k of new Set(
      Object.values(presets).flatMap((v) => Object.keys(v)),
    ))
      Object.assign(ph.fx, { [k]: fx[k as keyof typeof fx] });
    Object.assign(ph.fx, Object.values(presets)[d.tone]);
  }
  if (parts.length && (l.mark || l.type === "text" || l.type === "image"))
    snapshot(l);
}
function remove(pg: Page, ls: Layer[]) {
  const ids = new Set(ls.map((l) => l.id));
  pg.layers = pg.layers.filter((l) => !ids.has(l.id));
  pg.order = pg.order.filter((id) => !ids.has(id));
}
function add(pg: Page, l: Layer, back = false) {
  pg.layers.push(l);
  if (back) pg.order.unshift(l.id);
  else pg.order.push(l.id);
}
function surround(
  pg: Page,
  d: Palette,
  owner: "pattern" | "fx" | "frame",
  n: number,
) {
  const existing = pg.layers.filter((l) => l.mark?.owner === owner);
  if (existing.some((l) => l.locked || l.mark?.fixed)) return;
  remove(pg, existing);
  if (!n) return;
  const l =
    owner === "fx"
      ? makeLayer("effect", material(code("FX", n)).name, {
          effect: structuredClone(material(code("FX", n)).initial),
        })
      : create(code("DC", n));
  const frame = owner === "frame";
  Object.assign(l, {
    x: pg.width / 2,
    y: pg.height / 2,
    w: pg.width * (frame ? 0.97 : 1),
    h: pg.height * (frame ? 0.97 : 1),
    opacity: frame ? 0.85 : owner === "fx" ? 0.43 : 0.085,
  });
  l.mark = { owner };
  colorize(l, d);
  snapshot(l);
  add(pg, l, !frame);
}
export function applyTheme(
  pg: Page,
  theme: Palette,
  parts: readonly Part[] = groups,
) {
  const active = parts.filter((k) => !pg.pins?.includes(k));
  if (!active.length) return;
  const d = (pg.design = { ...(pg.design ?? themes[1].values) });
  for (const part of active)
    for (const k of keys[part]) Object.assign(d, { [k]: theme[k] });
  d.bg = pg.background;
  if (active.includes("背景模様")) surround(pg, d, "pattern", d.pattern);
  if (active.includes("効果")) surround(pg, d, "fx", d.fx);
  if (active.includes("飾り枠・罫線")) {
    surround(pg, d, "frame", d.frame);
    for (const l of pg.layers)
      if (l.mark?.owner === "rule" && !l.mark.fixed && !l.locked) {
        const rule = create(code("DC", d.rule));
        l.decor = rule.decor;
        l.name = rule.name;
        l.initial.decor = rule.initial.decor;
        colorize(l, d);
      }
  }
  for (const l of descendants(roots(pg))) style(l, d, active);
  if (active.includes("余白・間隔") && pg.grid)
    for (const l of pg.layers) {
      const s = pg.grid.slots[l.slot ?? -1];
      if (s && !l.locked && !l.mark?.fixed && !l.mark?.parked) {
        position(pg, l, s, d);
        snapshot(l);
      }
    }
}
function position(pg: Page, l: Layer, s: Slot, d: Palette) {
  const u = Math.min(pg.width, pg.height) / 100,
    pad = u * d.space,
    gap = u * d.gap;
  const w = (pg.width - 2 * pad) / 100,
    h = (pg.height - 2 * pad) / 100;
  Object.assign(l, {
    x: pad + (s.x + s.w / 2) * w,
    y: pad + (s.y + s.h / 2) * h,
    w: Math.max(1, s.w * w - gap),
    h: Math.max(1, s.h * h - gap),
    angle: s.a,
  });
  if (s.mode === "円") l.w = l.h = Math.min(l.w, l.h);
  if (l.type === "text") {
    const r = (l.rich ??= defaults());
    l.fontSize = Math.max(
      4,
      Math.min(
        600,
        u *
          (s.r === "題"
            ? 10
            : "名見".includes(s.r)
              ? 6
              : s.r === "台"
                ? 4.7
                : 3.8),
        l.h * 0.68,
      ),
    );
    r.min = Math.max(4, l.fontSize * 0.49);
    r.pad = Math.min(u, 25);
  }
}
export function place(pg: Page, l: Layer, s: Slot, d: Palette) {
  position(pg, l, s, d);
  if (l.type === "image") {
    const ph = (l.photo ??= photo());
    ph.content.fit = s.mode === "全" ? "全体" : "切り抜き";
    ph.mask.kind =
      (
        {
          円: "円",
          斜: "斜めカット",
          門: "アーチ",
          角: "角丸",
          紙: "破れた紙",
          花: "花形",
          菱: "菱形",
        } as const
      )[s.mode as "円"] ?? "長方形";
  }
  if (l.rich) {
    const prose = "文人答".includes(s.r);
    Object.assign(l.rich, {
      vertical: s.mode === "縦",
      path: s.mode === "弧" ? "円弧" : "標準",
      fit: s.mode === "流" ? "自動拡張" : "自動縮小",
      align: prose ? "先頭" : "中央",
      cross: prose ? "先頭" : "中央",
    });
    if (["吹き出し", "古紙"].includes(l.rich.plate)) l.rich.plate = "なし";
    if (s.mode === "吹" || s.mode === "紙")
      l.rich.plate = s.mode === "吹" ? "吹き出し" : "古紙";
  }
}
export function park(l: Layer) {
  if (!l.mark?.parked) {
    l.mark = { ...l.mark, parked: true, prior: l.visible };
    l.visible = false;
  }
  delete l.slot;
}
export function unpark(l: Layer) {
  if (l.mark?.parked) {
    l.visible = l.mark.prior ?? true;
    delete l.mark.parked;
    delete l.mark.prior;
  }
}
export function arrange(
  pg: Page,
  grid: Plan,
  b: Brief = empty,
  images: string[] = [],
) {
  const d = pg.design ?? { ...themes[1].values, bg: pg.background };
  if (
    grid.auto &&
    grid.slots.length === 3 &&
    grid.slots.every((s) => s.r === "欄") &&
    !pg.blocks.length
  ) {
    for (const [i, s] of grid.slots.entries()) {
      const block = {
        ...identity(),
        name: "自由枠 " + (i + 1),
        height: Math.max(64, Math.round((pg.height * s.h) / 100)),
        mode: "auto" as const,
        layers: [],
      };
      pg.blocks.push(block);
      pg.order.push(block.id);
    }
  }
  const movable = pg.layers.filter((l) => !l.locked && !l.mark?.fixed);
  for (const l of pg.layers) if (!movable.includes(l)) delete l.slot;
  remove(
    pg,
    movable.filter((l) => ["structure", "rule"].includes(l.mark?.owner ?? "")),
  );
  const pool = movable.filter(
    (l) => !l.mark?.owner && (l.type === "image" || l.type === "text"),
  );
  remove(pg, pool);
  const count = new Map<Role, number>();
  pg.grid = structuredClone(grid);
  pg.mode = grid.auto ? "auto" : "fixed";
  for (const [slot, s] of grid.slots.entries()) {
    const r = s.r,
      i = count.get(r) ?? 0;
    count.set(r, i + 1);
    const index = (pg.person ?? 0) + i;
    let l: Layer;
    if (r === "線" || r === "欄" || r === "帯") {
      l =
        r === "線"
          ? create(code("DC", d.rule))
          : makeLayer("shape", labels[r], {
              opacity: r === "帯" ? 0.88 : 0.15,
            });
      l.mark = { role: r, owner: r === "線" ? "rule" : "structure" };
    } else {
      const k = pool.findIndex((v) => v.mark?.role === r);
      const match =
        k >= 0
          ? k
          : pool.findIndex(
              (v) =>
                !v.mark?.role && v.type === (r === "画" ? "image" : "text"),
            );
      const fixed = pg.layers.find(
        (v) =>
          (v.mark?.fixed || v.locked) &&
          v.mark?.role === r &&
          v.mark.index === index,
      );
      if (fixed) {
        fixed.slot = slot;
        continue;
      }
      if (match >= 0) {
        l = pool.splice(match, 1)[0];
        unpark(l);
        l.mark = { ...l.mark, role: r, index: l.mark?.index ?? index };
        l.slot = slot;
        place(pg, l, s, d);
        snapshot(l);
        add(pg, l);
        continue;
      }
      if (r === "画") {
        const id =
          (grid.slots.some((s) => "名人".includes(s.r)) &&
            b.cast[index]?.portrait) ||
          images.shift();
        if (!id) continue;
        l = makeLayer("image", labels[r], {}, id);
        l.photo = photo();
      } else
        l = makeLayer("text", labels[r], {
          text: value(b, r, index),
          rich: defaults(),
        });
      l.mark = { role: r, index };
    }
    l.slot = slot;
    style(l, d, groups);
    place(pg, l, s, d);
    snapshot(l);
    add(pg, l);
  }
  for (const l of pool) {
    park(l);
    add(pg, l);
  }
  for (const id of images) {
    const l = makeLayer(
      "image",
      "未配置画像",
      {
        x: pg.width / 2,
        y: pg.height / 2,
        w: pg.width * 0.7,
        h: pg.height * 0.7,
      },
      id,
    );
    l.photo = photo();
    l.mark = { role: "画" };
    park(l);
    add(pg, l);
  }
  // Frames stay in front, with user layers retaining their own relative order.
  const frame = pg.layers.find((l) => l.mark?.owner === "frame");
  if (frame) pg.order = [...pg.order.filter((id) => id !== frame.id), frame.id];
}
export type Sheet = {
  name: string;
  plan: Plan;
  person?: number;
  design?: Palette;
  transparent?: boolean;
};
export function build(
  w: number,
  h: number,
  bg: string,
  transparent: boolean,
  b: Brief,
  sheets: Sheet[],
  d: Palette,
  lib: Library,
  original = false,
  ownBackground = false,
) {
  const p = blank(b.title || "無題の作品");
  p.brief = structuredClone(b);
  p.theme.background = bg;
  p.theme.ink = d.body;
  const ids = [...lib.keys()].filter(
    (id) => !b.cast.some((c) => c.portrait === id),
  );
  p.pages = (sheets.length ? sheets : [undefined]).map((sheet, i) => {
    const pg = blankPage(sheet?.name, w, h);
    pg.background = bg;
    pg.transparent = transparent;
    if (sheet) {
      pg.person = sheet.person;
      pg.linked = false;
      if (ownBackground && sheet.design) {
        pg.background = sheet.design.bg;
        pg.transparent = sheet.transparent;
      }
      pg.design = { ...(sheet.design ?? d), bg: pg.background };
      const n = sheet.plan.slots.filter((s) => s.r === "画").length;
      const reserved = sheet.plan.slots.some((s) => "名人".includes(s.r))
        ? b.cast
            .slice(pg.person ?? 0, (pg.person ?? 0) + n)
            .filter((c) => c.portrait).length
        : 0;
      arrange(
        pg,
        sheet.plan,
        b,
        ids.splice(0, i === sheets.length - 1 ? ids.length : n - reserved),
      );
      if (n || sheet.plan.slots.length) applyTheme(pg, pg.design);
    } else if (original && ids[0]) {
      const l = makeLayer(
        "image",
        "原寸画像",
        { x: w / 2, y: h / 2, w, h },
        ids[0],
      );
      l.photo = photo();
      add(pg, l);
    }
    return pg;
  });
  p.publication.pages = p.pages.map((pg) => pg.id);
  const refs = used(p);
  p.assets = [...lib.values()]
    .map((m) => m.asset)
    .filter((a) => refs.has(a.id));
  return verifyProject(p);
}
// Manual insertion can fill a vacant role without reflowing other user edits.
export function fillVacancy(pg: Page, l: Layer) {
  const grid = pg.grid;
  if (!grid) return;
  const slot = grid.slots.findIndex(
    (s, i) =>
      s.r === "画" &&
      !pg.layers.some(
        (v) => v.slot === i && v.type === "image" && !v.mark?.parked,
      ),
  );
  if (slot < 0) return;
  const d = pg.design ?? themes[1].values;
  l.slot = slot;
  l.mark = {
    role: "画",
    index: grid.slots.slice(0, slot).filter((s) => s.r === "画").length,
  };
  style(l, d, groups);
  place(pg, l, grid.slots[slot], d);
  snapshot(l);
  const next = pg.layers.find(
    (v) => v.slot !== undefined && v.slot > slot && !v.mark?.parked,
  );
  const frame = pg.layers.find((v) => v.mark?.owner === "frame");
  const before = next ?? frame;
  if (before) {
    pg.order = pg.order.filter((id) => id !== l.id);
    pg.order.splice(pg.order.indexOf(before.id), 0, l.id);
  }
}
