import { z } from "zod";
import { layout, blockHeight, type Page, type Project } from "../model";
import { palette, plan, type Slot } from "./schema";
import { themes } from "./themes";

const sheet = z.strictObject({
  plan,
  design: palette.optional(),
  transparent: z.boolean().optional(),
});
export const kinds = [
  "テーマ",
  "レイアウト",
  "ブロック",
  "ページ",
  "構成セット",
  "完成デザイン",
] as const;
export const recipe = z
  .strictObject({
    format: z.literal("sss-design-1"),
    kind: z.enum(kinds),
    theme: palette.optional(),
    pages: z.array(sheet).max(50),
  })
  .refine((v) =>
    v.kind === "テーマ" ? !!v.theme && !v.pages.length : !!v.pages.length,
  );
export type Recipe = z.infer<typeof recipe>;
// Project strings, asset references, layer IDs and filenames never cross the boundary.
function capture(pg: Page, block?: Page["blocks"][number]) {
  const area = layout(pg);
  const layers = block ? block.layers.map((l) => ({ l, dy: 0 })) : area.entries;
  const height = block ? blockHeight(block) : area.height;
  const d = pg.design ?? themes[1].values;
  const u = Math.min(pg.width, height) / 100,
    pad = d.space * u,
    gap = u * d.gap;
  const slots: Slot[] = [];
  for (const { l, dy } of layers) {
    if (
      l.mark?.parked ||
      ["frame", "pattern", "fx"].includes(l.mark?.owner ?? "")
    )
      continue;
    const r =
      l.mark?.role ??
      (l.type === "image"
        ? "画"
        : l.type === "text"
          ? "文"
          : l.type === "shape"
            ? "欄"
            : undefined);
    if (!r) continue;
    const old = pg.grid?.slots[l.slot ?? -1];
    const mode: Slot["mode"] = l.rich?.vertical
      ? "縦"
      : l.rich?.path === "円弧"
        ? "弧"
        : l.rich?.fit === "自動拡張"
          ? "流"
          : (old?.mode ?? "");
    const x = 100 / (pg.width - 2 * pad),
      y = 100 / (height - 2 * pad);
    slots.push({
      r,
      mode,
      x: (l.x - pad - (l.w + gap) / 2) * x,
      y: (l.y + dy - pad - (l.h + gap) / 2) * y,
      w: (l.w + gap) * x,
      h: (l.h + gap) * y,
      a: l.angle,
    });
  }
  if (!block)
    pg.grid?.slots.forEach((s, i) => {
      if (s.r === "画" && !pg.layers.some((l) => l.slot === i)) slots.push(s);
    });
  return { slots, auto: (block ?? pg).mode === "auto" };
}
export function share(
  kind: Recipe["kind"],
  p: Project,
  pg: Page,
  scope: string | null,
) {
  const block =
    kind === "ブロック"
      ? (pg.blocks.find((b) => b.id === scope) ?? pg.blocks[0])
      : undefined;
  if (kind === "ブロック" && !block)
    throw Error("先にブロックを追加してください");
  const multiple = kind === "構成セット" || kind === "完成デザイン";
  return recipe.parse({
    format: "sss-design-1",
    kind,
    theme: kind === "テーマ" ? (pg.design ?? themes[1].values) : undefined,
    pages:
      kind === "テーマ"
        ? []
        : (multiple ? p.pages : [pg]).map((q) => ({
            plan: capture(q, block),
            ...(["ページ", "完成デザイン"].includes(kind)
              ? {
                  design: {
                    ...(q.design ?? themes[1].values),
                    bg: q.linked ? p.theme.background : q.background,
                  },
                  transparent: q.transparent,
                }
              : {}),
          })),
  });
}
export const key =
  "story-showcase-studio:" + import.meta.env?.MODE + ":v9:design";
export function readLibrary() {
  return z
    .array(z.strictObject({ name: z.string().max(80), data: recipe }))
    .max(80)
    .parse(JSON.parse(localStorage.getItem(key) ?? "[]"));
}
