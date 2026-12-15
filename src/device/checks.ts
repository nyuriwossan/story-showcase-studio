import { initial, validate, type Work, type Scene } from "../model";
import { draw, surface } from "../render";
export const sizes = ["1080×1920", "1440×2560", "2160×3840", "1080×6000"];
export const checks = [
  "通常PNG",
  "透過PNG",
  ...sizes,
  "再読み込み",
  "Safari再起動",
  "JSON",
  "ZIP",
] as const;
export type Check = (typeof checks)[number];
export function summary(s: Scene) {
  return (
    "位置 " +
    Math.round(s.x) +
    " / " +
    Math.round(s.y) +
    "　回転 " +
    s.turn +
    "°　不透明度 " +
    s.opacity +
    "%　フェード " +
    s.fade +
    "%　" +
    (s.blood ? "血飛沫" : "金粉") +
    " #" +
    s.seed
  );
}
async function digest(data: ArrayBuffer) {
  if (!crypto.subtle) throw Error("照合にはHTTPS接続が必要です");
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", data));
  return Array.from(bytes, (v) => v.toString(16).padStart(2, "0")).join("");
}
export async function fingerprint(w: Work, includeFont: boolean) {
  const scene = validate(w.scene);
  const values = (Object.keys(initial) as (keyof Scene)[]).map((k) => [
    k,
    scene[k],
  ]);
  const hash = await digest(await w.image.arrayBuffer());
  const font =
    includeFont && w.font ? await digest(await w.font.arrayBuffer()) : null;
  return digest(
    new TextEncoder().encode(JSON.stringify([values, hash, font])).buffer,
  );
}
export async function verifyRefs(w: Work) {
  validate(w.scene);
  if (
    !w.image.size ||
    w.image.type !== "image/png" ||
    !w.scene.refs.every((id) => id === w.scene.asset)
  )
    throw Error("画像の参照先を確認できません");
}
export function trialScene(scene: Scene): Scene {
  return {
    ...scene,
    x: scene.x === 141 ? 188 : 141,
    y: scene.y === 302 ? 265 : 302,
    visible: true,
    turn: scene.turn === 15 ? -12 : 15,
    opacity: 83,
    fade: scene.fade === 36 ? 18 : 36,
    blood: !scene.blood,
    seed: (scene.seed + 1) % 1000001,
  };
}
export async function makePNG(
  scene: Scene,
  image: HTMLImageElement,
  id: Check,
) {
  const transparent = id === "透過PNG";
  const [width, height] = (sizes.includes(id) ? id : "720×1280")
    .split("×")
    .map(Number);
  const c = surface(width, height);
  let b: Blob;
  try {
    draw(c, { ...scene, transparent }, image);
    const corner = c.getImageData(0, 0, 1, 1).data[3];
    if (corner !== (transparent ? 0 : 255))
      throw Error("背景の透明度を確認できません");
    b = await new Promise<Blob>((ok, no) =>
      c.canvas.toBlob(
        (blob) =>
          blob
            ? ok(blob)
            : no(
                Error(
                  "PNG変換に失敗しました。小さいサイズで再試行してください。",
                ),
              ),
        "image/png",
      ),
    );
  } finally {
    c.canvas.width = c.canvas.height = 0;
  }
  const bytes = new DataView(await b.slice(0, 24).arrayBuffer());
  if (
    b.type !== "image/png" ||
    bytes.byteLength !== 24 ||
    bytes.getUint32(0) !== 0x89504e47 ||
    bytes.getUint32(12) !== 0x49484452
  )
    throw Error("PNGヘッダー不正");
  const actual = bytes.getUint32(16) + "×" + bytes.getUint32(20);
  if (actual !== width + "×" + height)
    throw Error("出力寸法が異なります。実寸 " + actual + " px");
  const file = new File(
    [b],
    "studio-" +
      (transparent ? "alpha-" : "") +
      actual.replace("×", "x") +
      ".png",
    { type: "image/png" },
  );
  return { file, actual };
}
