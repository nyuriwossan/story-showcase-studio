# Phase 4　自動試験と再現手順

[実装 d375f50](https://github.com/nyuriwossan/story-showcase-studio/commit/d375f502223ea408d1ae768474a27da464877867) ｜ [配信 44ad98a](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/44ad98a708b82039e707b286ce7014420b698d4c) ｜ [集計](../evidence/phase4/summary.log) ｜ [単体・要求照合](../evidence/phase4/unit.log)

Linux、Node 24.22.3、Playwright 1.66.0。実ブラウザーエンジンでの自動試験で、端末の実機評価は未実施。ビルドとステージングビルド成功。Viteの主JSサイズ警告あり。既存の回帰試験は開発中のv4で順次実行し、最後の粒子の入力制限・設定表示・サムネイル遅延の変更後に効果描画、効果UI、単体、集計を再実行した。

## FX01〜03　検証範囲

|ブラウザー|描画・データの63記録|操作・移行|例示14素材の描画時間範囲|3倍透過PNGのバイト数|
|---|---|---|---|---|
|Chromium 160.0.8195.19|[記録](../evidence/phase4/chromium-effects.json)|[記録](../evidence/phase4/fx-ui/chromium-effects.json)|10.1〜178 ms|7,381,602|
|WebKit 27.2|[記録](../evidence/phase4/webkit-effects.json)|[記録](../evidence/phase4/fx-ui/webkit-effects.json)|13〜211 ms|5,491,115|
|Firefox 162.0|[記録](../evidence/phase4/firefox-effects.json)|[記録](../evidence/phase4/fx-ui/firefox-effects.json)|9〜162 ms|5,386,023|

- [描画試験](../tests/effects.mjs)は800×560の実描画から被覆画素、歪みでは変更されたチャンネル数を取得。7方式・14素材と4組のIDを検査。FX096の被覆画素数は順に3971、3997、3971。時間は画素読出しを含む各1回で、並列処理の影響もある。連続フレームの速度や端末メモリ限界は測っていない。
- 12配置は各500候補を発生し、位置の不等式と実描画を検査。中央除外後は436候補が残り、同じ位置・角度・大きさ・配色が維持された。描画除外では候補を変えず内側の被覆が0。四辺それぞれの試料、透明と背景同化、対象画像の変形、ブロック高・移動、参照の複製と解除も検査。
- DPR 1・2、画面幅390・685・1280でFX096の12配置データを比較。桜は1〜3倍で論理粒子列を照合し被覆画素数の変化を別途記録。例としてChromiumで20,141、76,053、168,125画素。再配置のシード変更と復帰、無関係な編集、保存後の完成プレビューを比較。
- 持ち込み用に透明な穴を開けた赤・緑のPNGを生成。9対1の指定で500候補中447と53。各色の実画素と着色後の中心透明・周辺青を検査。設定と画像ハッシュをIndexedDB・JSON・ZIPで照合。素材、対象、設定版、セット内の定義に不正がある入力は拒否。過大な効果面を停止した後に元の描画に復帰。
- 合成変更と重ね順、すりガラス適用による画素の変化を測定。隔離面の先頭に歪みを置くと外側の画像が変わらず、隔離解除で変化した。
- [UI試験](../tests/effects-ui.mjs)は各ブラウザーの新規コンテキストで、承認版Phase 3に縦書きの作品を作成。ZIP移行前後の完成プレビューのSHA-256一致、旧DBの最終作品不変、v4での再読込・JSON・ZIP往復と描画一致を確認。種のリセット、Undo/Redo、表示、ロック、複製、削除、セット再適用、2画像登録、自由枠のマウス移動、除外枠のドラッグと一括Undoを含む。390×844で試験した操作要素72件は最小44 CSS px、横あふれ0。タップはブラウザーのタッチ模擬で実施し、矩形ドラッグはマウスで検証。PCは1440×960へ変更して操作。

## 画質と回帰

[通常PNG](../evidence/phase4/proof1.png) と [透過PNG](../evidence/phase4/alpha1.png) は湖の画像、縦書き・ルビ・部分色、薄霧、桜を合成。通常は800×560、透過は800×560・1600×1120・2400×1680。各寸法で同寸プレビューと出力PNGのデコード後を比較。全件で最大α差0。最大乗算済みRGB差はChromium・Firefoxで0、WebKitの通常で0、WebKitの透過で1.882353以下。許容値は従来どおり0と2。プレビューを2回取得した際の異なるチャンネル数も全件0。

初回のWebKit試験では試験専用の参照面だけに willReadFrequently を設定し、透過1倍で最大α差1・乗算済みRGB差2.694118を観測した。アプリのプレビューと出力で使う既定の2Dコンテキストへ試験条件をそろえた後の値を上記に示した。異なるコンテキスト設定間の一致は保証しない。初回の素材検査では質感2件の粒度が共通の最小径を下回ったため初期値生成を修正した。

- モデル5件、文字範囲4件、変形4件、要求182件のID・本文・順序を照合。各ブラウザーで[編集13項目](../evidence/phase4/editor)、[画像操作6項目](../evidence/phase4/images-ui)、[画像処理](../evidence/phase4/photo)、組版53記録、書体回復、言語設定、方向変更、文字枠・全体倍率、ピンチとカメラ分離、IMEイベント模擬、PNGと保存復元を検証。[全証跡](../evidence/phase4)。
- [Phase 2との比較](../evidence/phase4/compare)はChromiumとWebKitで実施。旧サーバーのsrc 43ファイルはphase-2-approvedと一致。原本ハッシュ、配置6条件と色調6条件の結果は時間・メモリを除き一致。参照画像との最大平均絶対誤差はそれぞれ0.000192以下、0.002689以下。[既存パネル](../evidence/phase4/ui)は2環境、6画面幅。Firefoxの旧版対照と6画面幅は対象外。
- [配信35ファイル](../evidence/phase4/pages/files.json) は .nojekyll を除きHTTPSのバイト列とビルドを照合。[旧4 URL](../evidence/phase4/pages/old-index.log)のHTMLも各承認版と一致。配信コミットの全36パスは phase-4/ 内。[HTTPSのWebKit操作](../evidence/phase4/pages/webkit-effects.json)では効果追加、再配置、除外、移動、原本登録、JSON・ZIP往復を再検査した。公開URLでは旧版への書込みを行っていない。

## 再現手順

別コピーで実行し、既存の証跡を保護する。Node 24、Playwrightの3エンジンと日本語フォントが必要。必要に応じて環境変数 WEBKIT にPlaywright WebKitの起動パスを指定する。ローカル4353番は本ブランチ、4355番はphase-2-approvedの別コピーで、それぞれ npm run dev -- --host 127.0.0.1 --port 番号。4354番はステージングのphase-1〜3と今回のstaging-distをphase-4として置いた静的サーバー。書体試験の準備は[Phase 3の手順](PHASE_3_TEST_RESULTS.md)を参照。

```sh
npm ci
npm run build
npm run staging
npm run unit
node tests/type-ranges.mjs
node tests/text-transform.mjs
node tests/traceability.mjs
export BASE=http://127.0.0.1:4354/phase-4/
export EVIDENCE=evidence/phase4/
mkdir -p evidence/phase4/photo evidence/phase4/compare
node tests/type.mjs
node tests/canvas-language.mjs
node tests/typing-review.mjs
node tests/keyboard-text.mjs
node tests/type-ui.mjs
node tests/type-fonts.mjs
EVIDENCE=evidence/phase4/editor npm test
EVIDENCE=evidence/phase4/images-ui node tests/images-ui.mjs
EVIDENCE=evidence/phase4/photo/ node tests/photo.mjs
EVIDENCE=evidence/phase4/compare/ PHASE2_BASE=1 node tests/review.mjs
ISOLATED=1 node tests/review-ui.mjs
node tests/effects.mjs
node tests/effects-ui.mjs
LOCAL_ONLY=1 node tests/check-phase4.mjs
EVIDENCE=evidence/phase4/pages node tests/check-pages.mjs
BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-4/ ENGINE=webkit node tests/effects-ui.mjs
node tests/check-phase4.mjs
```
