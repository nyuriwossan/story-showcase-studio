// Original, deterministic cover illustration. It becomes an ordinary editable image asset.
import { blank, initialState, makeLayer } from "./model";
import { prepare } from "./storage";
export async function sample() {
  const item = await prepare(
      await (await fetch(import.meta.env.BASE_URL + "lake.webp")).blob(),
      "星空と湖.webp",
    ),
    p = blank("星降る湖の夜"),
    page = p.pages[0];
  p.assets = [item.asset];
  page.name = "表紙";
  const title = makeLayer("text", "タイトル", {
    text: "星降る湖の夜",
    y: 241,
    w: 631,
    h: 112,
    fontSize: 96,
    fill: "#fff9e6",
  });
  page.layers = [
    makeLayer(
      "image",
      "星空と湖",
      { w: 800, h: 1120, locked: true },
      item.asset.id,
    ),
    makeLayer("text", "シリーズ名", {
      text: "✦    S T A R L I G H T    S T O R I E S    ✦",
      y: 122,
      w: 550,
      h: 46,
      fontSize: 20,
      fill: "#ffdf9e",
    }),
    title,
    makeLayer("text", "サブタイトル", {
      text: "夜明けまで、君とふたり。",
      y: 335,
      w: 550,
      h: 45,
      fontSize: 29,
      fill: "#ffedc9",
    }),
    makeLayer("text", "著者名", {
      text: "水 瀬　遥",
      y: 1001,
      w: 380,
      h: 66,
      fontSize: 38,
      fill: "#fff3d5",
    }),
  ];
  page.order = page.layers.map((l) => l.id);
  return {
    session: { ...initialState(p), selection: [title.id] },
    lib: new Map([[item.asset.id, item]]),
    revision: 0,
  };
}
