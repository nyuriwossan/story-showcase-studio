import type { Studio } from "../studio";
import type { Layer, Page } from "../model";
import { layout } from "../model";
import { geometry, defaults } from "./settings";
export function usage(a: Studio, l: Layer, sx = 1, sy = 1, angle = 0) {
  const { asset } = a.lib.get(l.assetId!)!,
    p = l.photo ?? defaults();
  const b = geometry(l.w, l.h, asset.width, asset.height, p, "content");
  const t = ((angle + l.angle + b.angle) * Math.PI) / 180;
  const x = Math.hypot(sx * Math.cos(t), sy * Math.sin(t)),
    y = Math.hypot(sx * Math.sin(t), sy * Math.cos(t));
  const w = b.w * x,
    h = b.h * y;
  return {
    w: Math.round(w),
    h: Math.round(h),
    factor: Math.max(w / asset.width, h / asset.height),
    b,
  };
}
export function OutputInfo({
  a,
  page,
  sx,
  sy,
}: {
  a: Studio;
  page: Page;
  sx: number;
  sy: number;
}) {
  const rows: { l: Layer; info: ReturnType<typeof usage> }[] = [];
  function walk(l: Layer, k: number, angle: number) {
    if (!l.visible || !l.opacity) return;
    if (l.type === "image")
      rows.push({ l, info: usage(a, l, sx * k, sy * k, angle) });
    l.children?.forEach((c) =>
      walk(c, (k * l.w) / l.initial.w, angle + l.angle),
    );
  }
  layout(page).entries.forEach(({ l }) => walk(l, 1, 0));
  const tooLarge = rows.some((x) => x.info.factor > 1.001);
  if (!rows.length) return null;
  return (
    <details className="infoOutput" open={tooLarge}>
      <summary>
        {tooLarge ? "原本より拡大される画像があります" : "出力時の画像情報"}（
        {rows.length}）
      </summary>
      {rows.map(({ l, info }) => (
        <p className={info.factor > 1.001 ? "warning" : ""} key={l.id}>
          {l.name}　{info.w} × {info.h}px　{Math.round(info.factor * 100)}%
          {info.factor > 1.001 ? " · 画素不足" : ""}
        </p>
      ))}
      <p>
        マスクで隠れる前の投影寸法です。100%を超えると元画像の細部が粗く見える場合があります。出力は続けられます。
      </p>
    </details>
  );
}
export function Info({ a, l }: { a: Studio; l: Layer }) {
  const { asset, raw } = a.lib.get(l.assetId!)!,
    { w, h, factor, b } = usage(a, l),
    c = l.photo?.content;
  return (
    <div className="sourceInfo">
      <strong>
        {asset.mime.slice(6).toUpperCase()}　{asset.width} × {asset.height} px
      </strong>
      <small>
        配置 {Math.round(l.w)} × {Math.round(l.h)} px　·　{c?.fit ?? "全体"}{" "}
        {Math.round(c?.zoom ?? 100)}%<br />
        1倍出力 {w} × {h}px ・ 原本比 {Math.round(factor * 100)}%
      </small>
      {factor > 1.001 && (
        <p className="warning">
          原寸出力で元画像の{Math.round(factor * 100)}%。画素が不足します。
        </p>
      )}
      <details>
        <summary>原本と解像度の詳細</summary>
        <p>
          {asset.name}　{asset.bytes.toLocaleString()} バイト
          <br />
          ファイル {raw.join(" × ")} px ／ デコード {asset.width} ×{" "}
          {asset.height} px
          {asset.mime === "image/gif" ? "（先頭フレーム）" : ""}
          <br />
          内部位置 {b.x.toFixed(1)}, {b.y.toFixed(1)} px　回転{" "}
          {b.angle.toFixed(1)}°<br />
          原寸出力で {w} × {h}{" "}
          px（切り抜き前）。指定寸法での値は書き出し画面に表示します。
        </p>
        <small>SHA-256　{asset.hash}</small>
      </details>
    </div>
  );
}
