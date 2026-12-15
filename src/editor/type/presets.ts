import { effect as fx, defaults, type Style } from "./settings";
const preset = (
  name: string,
  fill: string,
  ja: string,
  options: Partial<Style>,
) => ({ name, fill, style: { ...defaults(), ja, ...options } });
export const samples = [
  preset("王宮の金文字", "#ffebae", "ShipporiMincho", {
    latin: "Lora",
    fx: [fx("縁取り", "#53270e"), fx("金属光沢", "#9f5316", "#ffe793")],
  }),
  preset("氷雪の銀文字", "#eefcff", "ShipporiMincho", {
    fx: [fx("外側発光", "#61c6ff"), fx("グラデーション", "#ffffff", "#7f99c8")],
  }),
  preset("耽美な明朝", "#ceb4e0", "ShipporiMincho", { tracking: 6 }),
  preset("真紅のゴシック", "#cf143d", "ZenKakuGothicNew", {
    fx: [fx("縁取り", "#200d15")],
  }),
  preset("和風の筆文字", "#251c1a", "YujiSyuku", {
    fx: [{ ...fx("かすれ"), strength: 0.22 }],
  }),
  preset("ネオンSF", "#f2ffff", "ZenKakuGothicNew", {
    latin: "Orbitron",
    fx: [fx("ネオン", "#01cbff", "#f775ff")],
  }),
  preset("古書の見出し", "#623a24", "ShipporiMincho", {
    latin: "Lora",
    plate: "古紙",
    alpha: 0.94,
    fx: [fx("下線", "#905731")],
  }),
  preset("映画の字幕", "#ffffff", "ZenKakuGothicNew", {
    latin: "Montserrat",
    fx: [
      { ...fx("影", "#000000"), blur: 4, distance: 3 },
      { ...fx("縁取り", "#15191f"), width: 1.3 },
    ],
  }),
];
