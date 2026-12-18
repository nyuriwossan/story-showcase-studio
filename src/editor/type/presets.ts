import { effect as fx, defaults, type Style } from "./settings";
const preset = (
  name: string,
  fill: string,
  ja: string,
  options: Partial<Style>,
) => ({ name, fill, style: { ...defaults(), ja, ...options } });
const original = [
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

// Keep the eight original definitions byte-for-byte equivalent. Fill the gaps
// in specification order; persisted works store the expanded style.
const extra = [
  preset("幻想の水色文字", "#dfffff", "KaiseiOpti", {
    latin: "CormorantGaramond",
    tracking: 3,
    fx: [
      { ...fx("外側発光", "#068db4"), blur: 14 },
      fx("グラデーション", "#f1fffa", "#57d4fb"),
      { ...fx("縁取り", "#275683"), width: 1 },
    ],
  }),
  preset("レトロゲーム", "#fff685", "DotGothic16", {
    latin: "PressStart2P",
    tracking: 2,
    fx: [{ ...fx("立体", "#772867"), distance: 4 }, fx("縁取り", "#201333")],
  }),
  preset("手紙風", "#573421", "KleeOne", {
    latin: "DancingScript",
    plate: "古紙",
    paper: "#f8e4bf",
    alpha: 0.96,
    pad: 19,
    leading: 1.7,
    tracking: 1.5,
    slant: -4,
  }),
  preset("ポップな見出し", "#f4466d", "MPLUSRounded1c", {
    latin: "Poppins",
    tracking: 3,
    fx: [
      { ...fx("影", "#85385e"), distance: 5, blur: 1 },
      { ...fx("縁取り", "#fff9dc"), width: 8 },
    ],
  }),
  preset("王家のイニシャル", "#ffdfa3", "KaiseiDecol", {
    latin: "Cinzel",
    scaleY: 1.12,
    fx: [
      { ...fx("立体", "#702913"), distance: 6 },
      fx("金属光沢", "#b05f1a", "#fff6b9"),
      { ...fx("縁取り", "#602f13"), width: 1 },
    ],
  }),
  preset("黒薔薇", "#9d153d", "ShipporiMinchoB1", {
    latin: "UnifrakturMaguntia",
    tracking: 2,
    fx: [
      { ...fx("影", "#170b1b"), angle: 132, distance: 5, blur: 3 },
      { ...fx("縁取り", "#f2c4b9"), width: 1.4 },
    ],
  }),
  preset("月光", "#eef2ff", "HinaMincho", {
    latin: "BodoniModa",
    tracking: 5,
    fx: [
      { ...fx("外側発光", "#879cf9"), blur: 18 },
      { ...fx("影", "#252c65"), blur: 5, distance: 1 },
    ],
  }),
  preset("桜色の便箋", "#822f50", "Yomogi", {
    latin: "Parisienne",
    plate: "リボン",
    paper: "#ffd9e1",
    edge: "#b54d69",
    border: 1,
    pad: 12,
    tracking: 3,
    alpha: 0.95,
  }),
  preset("機密印", "#b82024", "DelaGothicOne", {
    latin: "BebasNeue",
    slant: -10,
    tracking: 4,
    plate: "装飾枠",
    paper: "#ffe6dd",
    edge: "#bf2f31",
    border: 4,
    radius: 3,
    pad: 10,
    alpha: 0.94,
    fx: [{ ...fx("かすれ"), strength: 0.28 }],
  }),
  preset("電子警告", "#ffdc56", "ReggaeOne", {
    latin: "SpaceMono",
    tracking: 2,
    fx: [
      fx("二重縁取り", "#301837", "#f74244"),
      { ...fx("グリッチ", "#10e7fe", "#ff225e"), distance: 3 },
    ],
  }),
  preset("古代の碑文", "#dfc391", "ZenOldMincho", {
    latin: "EBGaramond",
    scaleX: 0.9,
    tracking: 6,
    fx: [
      fx("影", "#281922"),
      { ...fx("立体", "#724226"), distance: 3 },
      fx("内側発光", "#fff7d1"),
    ],
  }),
  preset("魔法陣の文字", "#fff7b5", "MPLUS2", {
    latin: "MedievalSharp",
    weight: 500,
    path: "円形",
    curve: 97,
    tracking: 4,
    fx: [fx("外側発光", "#9854fa"), { ...fx("縁取り", "#54279d"), width: 1.5 }],
  }),
  preset("海辺の約束", "#126379", "KaiseiHarunoUmi", {
    latin: "Spectral",
    tracking: 2,
    path: "波形",
    curve: 16,
    fx: [
      fx("グラデーション", "#1378af", "#19bda8"),
      { ...fx("下線", "#66dbde"), width: 2 },
    ],
  }),
  preset("白い手紙", "#43415a", "YujiMai", {
    latin: "Sacramento",
    plate: "半透明帯",
    paper: "#fffffc",
    alpha: 0.92,
    pad: 26,
    leading: 1.8,
    tracking: 1,
  }),
  preset("墨書", "#171922", "YujiBoku", {
    latin: "PirataOne",
    tracking: 5,
    plate: "筆跡",
    paper: "#ebd9bb",
    alpha: 0.9,
    pad: 10,
    fx: [{ ...fx("かすれ"), strength: 0.34 }],
  }),
  preset("新聞見出し", "#171b23", "KaiseiTokumin", {
    latin: "PlayfairDisplay",
    plate: "半透明帯",
    alpha: 0.94,
    paper: "#fff9ec",
    fx: [
      { ...fx("縁取り", "#171b23"), width: 1.4 },
      fx("上線", "#272024"),
      fx("下線", "#272024"),
    ],
  }),
  preset("マーカー", "#232f3d", "BIZUDPGothic", {
    latin: "Inter",
    plate: "マーカー",
    paper: "#f8d557",
    alpha: 0.95,
    pad: 8,
    leading: 1.6,
  }),
  preset("虹のリボン", "#fff2ed", "HachiMaruPop", {
    latin: "Allura",
    plate: "リボン",
    paper: "#342056",
    edge: "#ecbdff",
    alpha: 0.96,
    border: 2,
    tracking: 2,
    fx: [fx("虹色"), { ...fx("縁取り", "#fff5ee"), width: 1.5 }],
  }),
  preset("透明な夢", "#b0f4ff", "TrainOne", {
    latin: "Raleway",
    tracking: 4,
    fx: [
      { ...fx("外側発光", "#79d4ff"), blur: 10 },
      { ...fx("中抜き", "#739bda"), width: 1.6 },
    ],
  }),
  preset("フィルムタイトル", "#ffeac4", "ZenKakuGothicAntique", {
    latin: "Oswald",
    tracking: 9,
    scaleX: 0.86,
    fx: [
      { ...fx("影", "#351427"), angle: 120, distance: 4, blur: 2 },
      { ...fx("下線", "#bc8351"), width: 1 },
    ],
  }),
  preset("漫画の叫び", "#ffeb46", "DelaGothicOne", {
    latin: "Audiowide",
    slant: -12,
    scaleY: 1.12,
    fx: [
      { ...fx("二重縁取り", "#191220", "#faf9f0"), width: 5 },
      { ...fx("影", "#db3316"), distance: 6, blur: 1 },
    ],
  }),
  preset("ミニマル見出し", "#32464c", "MPLUS2", {
    latin: "Montserrat",
    weight: 500,
    tracking: 3,
    fx: [{ ...fx("下線", "#51938a"), width: 1.2 }],
  }),
];
const oldIds = [1, 2, 3, 4, 5, 7, 11, 12];
export const samples = Array.from({ length: 30 }, (_, i) => {
  const number = i + 1,
    old = oldIds.indexOf(number);
  const item =
    old < 0
      ? extra[i - oldIds.filter((id) => id < number).length]
      : original[old];
  return { ...item, id: "T" + String(number).padStart(2, "0") };
});
