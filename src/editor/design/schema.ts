import { z } from "zod";
import faces from "../type/faces";
const hex = z.string().regex(/^#[a-fA-F0-9]{6}$/);
const num = (max: number, min = 0) => z.int().min(min).max(max);
const face = (lang: string) =>
  z.string().refine((id) => faces.some((f) => f.id === id && f.lang === lang));
export const palette = z.strictObject({
  bg: hex,
  main: hex,
  sub: hex,
  accent: hex,
  body: hex,
  title: face("ja"),
  heading: face("ja"),
  copy: face("ja"),
  latin: face("en"),
  style: num(30),
  frame: num(20),
  rule: num(55, 36),
  fx: num(100),
  pattern: num(180, 161).or(z.literal(0)),
  tone: num(6),
  space: num(15),
  gap: num(8),
});
export type Palette = z.infer<typeof palette>;
export const groups = [
  "配色",
  "書体",
  "文字装飾",
  "画像加工",
  "効果",
  "飾り枠・罫線",
  "背景模様",
  "余白・間隔",
] as const;
export const role = z.enum([
  "題",
  "見",
  "文",
  "名",
  "人",
  "台",
  "画",
  "問",
  "答",
  "線",
  "帯",
  "関",
  "欄",
]);
export type Role = z.infer<typeof role>;
export const slot = z.strictObject({
  r: role,
  x: z.number().min(-100).max(200),
  y: z.number().min(-100).max(200),
  w: z.number().positive().max(300),
  h: z.number().positive().max(300),
  a: z.number().min(-360).max(360),
  mode: z.enum([
    "",
    "縦",
    "弧",
    "円",
    "斜",
    "門",
    "角",
    "吹",
    "紙",
    "全",
    "流",
    "花",
    "菱",
    "波",
  ]),
});
export type Slot = z.infer<typeof slot>;
export const plan = z.strictObject({
  slots: z.array(slot).max(150),
  auto: z.boolean(),
});
export type Plan = z.infer<typeof plan>;
export const brief = z.strictObject({
  title: z.string().max(180),
  heading: z.string().max(180).optional(),
  questions: z.string().max(2000).optional(),
  answers: z.string().max(2000).optional(),
  relations: z.string().max(2000).optional(),
  intro: z.string().max(2000),
  cast: z
    .array(
      z.strictObject({
        portrait: z
          .string()
          .regex(/^img_[a-f0-9]{64}$/)
          .optional(),
        name: z.string().max(180),
        fields: z.array(z.string().max(500)).max(50),
        quote: z.string().max(2000),
      }),
    )
    .max(50),
});
export type Brief = z.infer<typeof brief>;
export const markup = z.strictObject({
  role: role.optional(),
  index: num(299).optional(),
  owner: z.enum(["frame", "fx", "pattern", "rule", "structure"]).optional(),
  fixed: z.boolean().optional(),
  private: z.boolean().optional(),
  parked: z.boolean().optional(),
  prior: z.boolean().optional(),
});
