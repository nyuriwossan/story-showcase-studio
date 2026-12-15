import {
  current,
  scopeOf,
  blockHeight,
  layout,
  makeLayer,
  type Asset,
  type Session,
} from "../model";
import { insert } from "../commands";
import { photoSchema } from "./settings";
export const layouts = [
  "横並び",
  "縦並び",
  "三分割",
  "2×2",
  "メイン＋差分",
  "大小コラージュ",
  "ポラロイド風",
  "フィルム風",
  "カード重ね",
  "斜め三分割",
  "背景＋立ち絵",
  "円形プロフィール",
] as const;
export function arrange(s: Session, kind: number, items: Asset[]) {
  if (!items.length) throw Error("先に画像を追加してください");
  const p = current(s),
    b = scopeOf(p, s.scope),
    W = p.width,
    H = b ? blockHeight(b) : layout(p).height;
  function add(x: number, y: number, w: number, h: number, i: number, a = 0) {
    const img = items[Math.abs(i) % items.length];
    const props = { x: W * x, y: H * y, w: W * w, h: H * h, angle: a };
    if (i < 0) {
      insert(
        s,
        makeLayer("shape", i === -1 ? "白枠" : "フィルム", {
          ...props,
          fill: i === -1 ? "#ffffff" : "#18282c",
        }),
      );
      return;
    }
    const layer = makeLayer("image", img.name, { ...props }, img.id);
    layer.photo = photoSchema.parse({
      content: { fit: kind === 10 && i === 1 ? "全体" : "切り抜き" },
      mask:
        kind === 9
          ? { kind: "平行四辺形", slant: 25 }
          : kind === 11
            ? { kind: "円" }
            : {},
      fx: kind === 8 ? { shadow: 55 } : undefined,
    });
    insert(s, layer);
  }
  switch (kind) {
    case 0:
    case 1:
      for (let i = 0; i < 2; i++)
        add(
          kind ? 0.5 : 0.25 + i * 0.5,
          kind ? 0.25 + i * 0.5 : 0.5,
          kind ? 0.94 : 0.47,
          kind ? 0.47 : 0.94,
          i,
        );
      break;
    case 2:
      for (let i = 0; i < 3; i++) add((i + 0.5) / 3, 0.5, 0.31, 0.94, i);
      break;
    case 3:
      for (let i = 0; i < 4; i++)
        add(
          0.255 + (i % 2) * 0.49,
          0.255 + Math.floor(i / 2) * 0.49,
          0.47,
          0.47,
          i,
        );
      break;
    case 4:
      add(0.33, 0.5, 0.62, 0.96, 0);
      for (let i = 0; i < 3; i++) add(0.82, (i + 0.5) / 3, 0.32, 0.315, i + 1);
      break;
    case 5:
      add(0.38, 0.36, 0.7, 0.66, 0);
      add(0.77, 0.72, 0.42, 0.47, 1, 5);
      add(0.27, 0.8, 0.39, 0.3, 2, -7);
      break;
    case 6:
      for (let i = 0; i < 2; i++) {
        const x = 0.36 + i * 0.28,
          y = 0.28 + i * 0.42,
          a = i ? 7 : -7;
        add(x, y, 0.56, 0.47, -1, a);
        add(
          x + (0.025 * Math.sin((a * Math.PI) / 180) * H) / W,
          y - 0.025,
          0.51,
          0.38,
          i,
          a,
        );
      }
      break;
    case 7:
      add(0.5, 0.5, 0.8, 1, -2);
      for (let i = 0; i < 3; i++) add(0.5, (i + 0.5) / 3, 0.63, 0.303, i);
      for (let i = 0; i < 12; i++)
        for (const x of [0.14, 0.86]) add(x, (i + 0.5) / 12, 0.035, 0.04, -1);
      break;
    case 8:
      for (let i = 0; i < 3; i++)
        add(0.38 + 0.12 * i, 0.41 + 0.09 * i, 0.59, 0.59, i, (i - 1) * 13);
      break;
    case 9:
      for (let i = 0; i < 3; i++) add(0.18 + 0.32 * i, 0.5, 0.41, 0.92, i);
      break;
    case 10:
      add(0.5, 0.5, 1, 1, 0);
      add(0.63, 0.55, 0.7, 0.9, 1);
      break;
    case 11:
      add(0.5, 0.5, 0.87, 0.87, 0);
      break;
    default:
      throw Error("配置を選んでください");
  }
}
export function band(s: Session, gradient: boolean) {
  const p = current(s),
    b = scopeOf(p, s.scope),
    h = b ? blockHeight(b) : layout(p).height;
  const l = makeLayer("shape", gradient ? "グラデーション帯" : "半透明帯", {
    x: p.width / 2,
    y: h * 0.78,
    w: p.width,
    h: h * 0.24,
    fill: "#101e31",
    opacity: 0.65,
  });
  l.gradient = gradient;
  insert(s, l);
}
