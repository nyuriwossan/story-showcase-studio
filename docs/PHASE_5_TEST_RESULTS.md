# Phase 5　自動試験と再現手順

[実装56e435c](https://github.com/nyuriwossan/story-showcase-studio/commit/56e435c18edc535ae7990ee66f5c472d7532bfd1) ｜ [証跡](../evidence/phase5) ｜ [集計](../evidence/phase5/check.log) ｜ [実機確認票](PHASE_5_QUICK_CHECK.md)

Linux、Node 24.22.3、Playwright 1.66.0。通常とステージングの両ビルド成功。機能別試験は開発中から順次実行し、修正対象は再試験。最終ビルドで装飾の描画、UI、実URLの操作を検査した。自動試験提出後に[実機6項目](PHASE_5_QUICK_CHECK.md)が合格した。

## D1　描画・測定

表の時間は表紙にハート形の画像マスクと引用カードを加えた作品で、exportPNGの開始からFile作成までの単発測定。単位はms。端末性能の保証値ではない。通常PNGは800×1120、透過PNGは800×1120、1600×2240、2400×3360。各記録のSH・DCには個々の初期描画と画素読出しを含む所要時間も残した。

|エンジンと記録|通常1倍|透過1倍|透過2倍|透過3倍|最大α差|最大乗算済みRGB差|
|---|---:|---:|---:|---:|---:|---:|
|[Chromium 160.0.8195.19](../evidence/phase5/chromium-decor.json)|137|151|297|689|0|0|
|[WebKit 27.2](../evidence/phase5/webkit-decor.json)|438|447|1186|2818|0|1.882353|
|[Firefox 162.0](../evidence/phase5/firefox-decor.json)|98|96|211|392|0|0|

- [描画試験](../tests/decor.mjs)では全21図形・26装飾の非透明画素、塗線なし、グラデーション両側、ぼかし・影・発光の併用、図形マスク内外、紋章の文字変更、模様の周期と隙間ゼロの市松の透明画素、効果の前後関係、すりガラスの反映を確認した。[作例一覧](PHASE_5_MATERIALS.md)に関連するデザイン品質は両端末で合格。
- [枠の比較](../evidence/phase5/decor-stretch.png)は304×504と504×304。角の実効サイズ一致、直線部の線幅独立性、極小時の制限、指定隅だけの描画、罫線の中央と端の画素を検査。異なる縦横比の枠で左上95×95のα絶対差総和はChromiumとFirefoxが0、WebKitが635。WebKitは完全一致しなかったため、角領域のα総量446,959に対する割合（約0.142%）を記録し、別寸法の幾何試験に限り0.5%未満と角サイズ一致を判定条件にした。
- 同寸の連続描画は全12条件で差0。出力PNGを復号して同寸の完成プレビューと比較。通常は完全一致、透過は従来の最大α差0、最大 |R₁α₁−R₂α₂| / 255 が2以下（G・Bも同様）を全条件で満たす。初回はWebKitの封蝋で繰り返し描画に差があり、透過2倍で最大α差7、3倍で64を観測した。輪郭の線分列を48節点の滑らかな閉曲線に変更し、封蝋の作業面に読み出し向け設定を適用した後の再測定が上表。

## D2　参照・移行・入力検査

- [追従例](../evidence/phase5/decor-follow.png)では文字追加、横縦変更、削除、画像移動と拡縮、ページとブロックの寸法変更、グループ回転・複製・解除、参照先消失検出、独立化、循環拒否、セット保存と展開を検査。吹き出しの上端は不変で実効高が132から439.6へ変化。4組のID・配色適用と[台帳の検査](../tests/catalog.mjs)も実施。
- 各エンジンで安全なSVGを描画し、スクリプト、外部参照、CSS、DTD、イベント、壊れた構造など16例を拒否。UIからSVG・PNG・WebPを追加し、原本3件を含むZIPで再読込。自作セットの保存・再利用、再読み込み、JSON・ZIP往復で設定と完成プレビューを照合。初回は文字を持たないセットに残るundefinedの項目がJSON往復で消えたため、保存時点で不要項目を作らないよう修正した。
- [操作記録](../evidence/phase5/decor-ui)は[Chromium](../evidence/phase5/decor-ui/chromium-decor.json)、[WebKit](../evidence/phase5/decor-ui/webkit-decor.json)、[Firefox](../evidence/phase5/decor-ui/firefox-decor.json)。承認版Phase 4で桜の密度を変更して保存したZIPを読み込み、移行前後の完成プレビューのSHA-256一致と旧IndexedDBの内容不変を確認。旧版へのアクセスはテスト用の空のブラウザーコンテキストのみ。

## D3　操作・既存機能・配信

- 幅390のスマートフォン模擬で装飾基本パネルの表示中の操作要素は最小高44 CSS px、横あふれ0。検索後すぐのお気に入り操作とモバイルの削除ボタン探索で初回失敗。検索欄のフォーカスを外して表示安定を待ち、選択状態を確認し、再配置の取消は履歴ボタンを使用。実機のキーボード開閉中の連続タップは未判定。幅1440のPCで吹き出しの右辺ドラッグとUndo。別途[Chromiumのタッチ入力](../evidence/phase5/gestures.json)で枠幅688→542.07→Undo 688→Redo 542.07を確認。
- [モデル5件、範囲4件、変形4件、カタログと要求照合](../evidence/phase5/unit.log)。承認タグと現行の総合仕様書で、182行のID・本文・順序を直接照合した。
- 3エンジンで[編集13項目](../evidence/phase5/editor)、[画像操作とv1移行](../evidence/phase5/images-ui)、[画像処理](../evidence/phase5/photo)、組版53項目、[v2移行](../evidence/phase5/mobile)、フォント、縦書き・ルビ・部分装飾、文字変形、IMEイベント、効果14種・7方式の描画・データ63記録、[粒子取込・v3移行](../evidence/phase5/fx-ui)を実施。組版初回はViteキャッシュ競合でモジュールを取得できず、キャッシュを分けて再実行。効果のシード、再配置、隔離、背後参照、重ね順、リセットを含む。各検査の範囲は[集計コード](../tests/check-phase5.mjs)と個別記録を参照。
- [Phase 2承認版との比較](../evidence/phase5/compare)はChromiumとWebKit。画像6条件と色調6条件の測定結果が一致。[UI回帰](../evidence/phase5/ui)もこの2エンジンで実施。WebKitで過去の画質比較、表示密度、原寸試験も実施。比較用画像の参照先を今回の出力先に修正。幅と高さだけを変更する旧試験は中心が720.2、540.4のまま残り、原本と1,663,977成分が相違した。[新旧比較](../evidence/phase5/gestures.json)でこの同一座標のPhase 4と5のRGBAが一致。[原寸で配置](../evidence/phase5/legacy/raster-ui.json)で中心720、540に合わせるとDPR 1・3とも原本との差0。画像の補間方式は変更していない。
- [Phase 0の別試作](../evidence/phase5/legacy)も3エンジンで再実行。WebKitの旧透過試験は非乗算の色成分最大差63、最大α差0、乗算済み最大差1.960785。非乗算の完全一致を主張しない。
- [ステージング](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-5/)では反映待ちの404後にHTTPSで応答。管理用.nojekyllを除く[35件の実バイト](../evidence/phase5/pages/files.json)をローカルと照合し、旧5 URLと各index.htmlも[照合](../evidence/phase5/pages/old-index.log)。44ad98aから40795f7の差分はphase-5/以下のみ。WebKitで実URLの[装飾](../evidence/phase5/pages/webkit-decor.json)と[効果](../evidence/phase5/pages/webkit-effects.json)を操作し、ページエラーや外部送信を検出しなかった。その後、利用者による保存品質の評価は両端末で合格。

## 再現手順

証跡保護のため別コピーを使う。Node 24、npm ci、Playwrightの3ブラウザー、日本語フォントを用意する。環境に応じWEBKITに起動ラッパーを指定。別プロセスでVite開発版を4353と4356に、phase-2-approvedの別コピーを4355に起動する。いずれも127.0.0.1、ベースは /story-showcase-studio/。旧版と現行でnode_modulesのキャッシュを共用しない。4356の追加設定は export default {base:'/story-showcase-studio/',cacheDir:'/tmp/studio-5-vite-cache'} 。4354の静的サーバーではphase-1/〜phase-4/に各承認版、phase-5/にstaging-dist、story-showcase-studio/にdistを配置する。

```sh
npm run build
npm run staging
npm run unit
node tests/type-ranges.mjs
node tests/text-transform.mjs
node tests/traceability.mjs
node tests/catalog.mjs
export BASE=http://127.0.0.1:4354/phase-5/
export EVIDENCE=evidence/phase5/
mkdir -p evidence/phase5/{photo,compare,legacy,pages}
BASE=http://127.0.0.1:4354/story-showcase-studio/phase-0.html EVIDENCE=evidence/phase5/legacy/phase-0- node test.mjs
EVIDENCE=evidence/phase5/editor node tests/editor.mjs
EVIDENCE=evidence/phase5/images-ui node tests/images-ui.mjs
EVIDENCE=evidence/phase5/photo/ node tests/photo.mjs
EVIDENCE=evidence/phase5/compare/ PHASE2_BASE=1 node tests/review.mjs
ISOLATED=1 node tests/review-ui.mjs
for t in raster-ui preview-density compare type canvas-language typing-review keyboard-text type-ui type-fonts effects effects-ui decor decor-ui decoration-gestures
do
  node "tests/$t.mjs" || exit 1
done
LOCAL_ONLY=1 node tests/check-phase5.mjs
EVIDENCE=evidence/phase5/pages node tests/check-pages.mjs
export BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-5/
ENGINE=webkit node tests/effects-ui.mjs
ENGINE=webkit node tests/decor-ui.mjs
node tests/check-phase5.mjs
```
