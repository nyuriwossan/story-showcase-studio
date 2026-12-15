export const initial = {
  schemaVersion: 1,
  rendererVersion: 1,
  asset: "dusk",
  refs: ["dusk", "dusk"],
  x: 167,
  y: 285,
  size: 1,
  turn: 0,
  offset: 0,
  mask: "円形",
  fade: 22,
  opacity: 94,
  blend: "source-over",
  blur: false,
  portable: false,
  visible: true,
  front: true,
  transparent: false,
  seed: 77,
  range: 100,
  blood: false,
  vertical: true,
  body: "12月、君と『約束』を交わす。",
  font: false,
};
export type Scene = typeof initial;
export type Work = { scene: Scene; image: Blob; font?: Blob };
export function validate(s: Scene) {
  // The original Phase 0 stored 94% as a renderer constant.
  if (s && !Object.hasOwn(s, "opacity")) s = { ...s, opacity: 94 };
  for (const k of Object.keys(initial) as (keyof Scene)[]) {
    const v = s[k];
    if (
      typeof v !== typeof initial[k] ||
      (typeof v === "number" && (!Number.isFinite(v) || Math.abs(v) > 1000000))
    )
      throw Error("設定値不正");
  }
  if (
    s.asset !== "dusk" ||
    JSON.stringify(s.refs) !== JSON.stringify(initial.refs)
  )
    throw Error("画像の参照IDが一致しません。元のファイルを確認してください。");
  if (
    s.schemaVersion !== 1 ||
    s.rendererVersion !== 1 ||
    !["円形", "斜め", "複合"].includes(s.mask) ||
    !["source-over", "multiply", "screen", "overlay"].includes(s.blend) ||
    !Number.isInteger(s.seed) ||
    s.seed < 0 ||
    s.opacity < 0 ||
    s.opacity > 100 ||
    s.body.length > 120 ||
    s.size <= 0 ||
    s.size > 3 ||
    s.fade < 0 ||
    s.fade > 49
  )
    throw Error("未対応の設定");
  return s;
}
