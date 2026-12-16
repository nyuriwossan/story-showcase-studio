# Phase 3 追加修正　自動試験・画面比較

[修正報告と修正前後のスクリーンショット](PHASE_3_REVISION.md) ｜ [証跡一式](../evidence/phase3-fix) ｜ [3項目のiPhone再確認](PHASE_3_QUICK_CHECK.md)

初回提出2bfa289からの追加修正を検査。Node 24.22.3、Playwright 1.66.0、Linux Chromium 160.0.8195.19、WebKit 27.2、Firefox 162.0。ブラウザーの表示倍率・入力と実際のiPhone Safariでの操作・保存は別々に評価する。

## 方向切替と実画素の検査

[操作試験](../tests/typing-review.mjs)で、初期状態から縦書きを1回押した直後を採取。修正前・後とも最初は枠寸法や文字サイズに手を加えていない。修正後は測定用にタイトルだけをマゼンタにして、完成プレビューの赤・青が204超、緑が50未満の画素の外接寸法と個数を取得。縦→横→縦で長辺が入れ替わり、縦に戻した測定値が一致することを検査。数値は800×1120面上の幅×高さ、単位px。

|環境|修正前の縦指定|修正後の横書き|修正後の縦書き|改行とルビ、拡縮後の完成面・PNG|
|---|---|---|---|---|
|[Chromium](../evidence/phase3-fix/chromium-after.json)|[6列](../evidence/phase3-fix/chromium-before-vertical.png)|567×89|[90×564](../evidence/phase3-fix/chromium-after-vertical.png)|221×433、13,917画素|
|[WebKit](../evidence/phase3-fix/webkit-after.json)|[6列](../evidence/phase3-fix/webkit-before-vertical.png)|567×88|[90×564](../evidence/phase3-fix/webkit-after-vertical.png)|221×431、14,030画素|
|[Firefox](../evidence/phase3-fix/firefox-after.json)|[6列](../evidence/phase3-fix/firefox-before-vertical.png)|551×88|[90×566](../evidence/phase3-fix/firefox-after-vertical.png)|223×394、10,514画素|

「12月の約束」と改行後の「『湖』ーA。」に「約束」のルビと太字を指定。横→縦と往復した後のPNGを読み戻し、上表の着色領域が完成面と一致。横幅を狭くした例で枠超過の確認が出た際は、試験コードが許可した。保存後の再起動・JSON・ZIPによる別作品への読み込みでも完成面の測定値を比較した。全文字の網羅性は下記の座標・全画素検査と区別する。

### Firefoxの不一致を検出して修正

初回の操作試験でFirefoxの編集後の文字領域が完成面223×394、PNG223×392。別の固定例で言語指定を独立に変えたところ、HTML内のCanvasと日本語指定の独立Canvasはα合計2,982,515、言語指定なしの独立Canvasと英語指定では3,092,006だった。文書から言語を継承しない面でも日本語で文字を計測・描画するよう統一した。

[追加試験](../tests/canvas-language.mjs)はDOM上の完成面と、初期言語を英語にした独立Canvasを使う。ルビ・太字・改行、さらに縁取りと影を加えた2条件で全RGBA差分の個数を検査。両方とも3ブラウザーで差分0。透過PNGの再デコード後も最大α差0、乗算済みRGB差は最大1.8824。倍率を1.4倍にした前後で倍率適用前の各文字の座標、親への参照、ルビ4字の対応を検査した。[Chromium](../evidence/phase3-fix/chromium-language.json) ・ [WebKit](../evidence/phase3-fix/webkit-language.json) ・ [Firefox](../evidence/phase3-fix/firefox-language.json)

## 操作・保存

|確認|結果|
|---|---|
|四隅と辺|390×844で単独選択の8領域は各44×44 CSS px。数値70px、枠112×631で右下を拡大し129.51×729.63、倍率115.63%。右辺の変更で幅224.36、下辺の変更で高さ642.07。どちらも70pxと115.63%を維持|
|ピンチ|文字ピンチで全体倍率115.63→145.92%、カメラ100%を維持。Undoして通常ピンチではカメラ126%、文字倍率は115.63%。四隅の連続操作は1回のUndo／Redoで戻る|
|入力と画面|[キーボード模擬](../tests/keyboard-text.mjs)で利用可能高を485pxに制限し、入力欄が下部パネル内に入ることを検査。日本語入力の確定と改行「星の海」「12月」、カーソル位置4、縦書きの継続、パネルを300px動かしても上部プレビューの位置が変わらないこと、方向往復後の範囲選択「星の海」を検査|
|旧版からの移行|[文字UI試験](../tests/type-ui.mjs)でPhase 2のZIPを移行し、表示と旧DBを比較。未確定文字を保存せず、確定後のルビと太字の開始位置が2→3、カーソル位置1。Undo／Redo、自作スタイル、再読み込み、持ち込み4形式、10カテゴリの操作寸法を確認|
|画像・編集|[編集](../evidence/phase3-fix/editor)は3環境各13項目、[画像UI](../evidence/phase3-fix/images)は各6項目。画像設定は[WebKit](../evidence/phase3-fix/ui/webkit.json)と[Chromium](../evidence/phase3-fix/ui/chromium.json)で6画面幅・各101対象の領域不足や重なりの検出なし|

タッチ入力はChromiumでCDPの1本指・2本指を注入。WebKitとFirefoxではハンドルをマウスでドラッグし、2点のtouchイベントを合成。日本語入力はCompositionEventとInputEvent、キーボードの表示域はCSSで模擬。物理端末の入力候補、スクロール、タッチ精度、写真アプリの保存画質は未確認。 [入力証跡 Chromium](../evidence/phase3-fix/chromium-keyboard.json) ・ [WebKit](../evidence/phase3-fix/webkit-keyboard.json) ・ [Firefox](../evidence/phase3-fix/firefox-keyboard.json)

## 既存試験と配信

- ビルドは開発・ステージングとも成功。Viteの主JSサイズ警告は継続。モデル5件、範囲4件、[追加の変形単体試験](../evidence/phase3-fix/transform.log)4件。四隅・4辺・複数角度、100往復、グループ解除を含む。[要求照合](../evidence/phase3-fix/traceability.log)は182件のIDと本文・順序を維持。
- 組版・ルビ・禁則・PNGの各53項目を再実行。通常、透過、αマスクと帯を重ねた縦書きの同寸PNGは最大α差0、最大乗算済みRGB差1.9608（許容2）。2倍PNGは1200×1280。[Chromium](../evidence/phase3-fix/chromium-type.json) ・ [WebKit](../evidence/phase3-fix/webkit-type.json) ・ [Firefox](../evidence/phase3-fix/firefox-type.json)
- [画像単体](../evidence/phase3-fix/photo)は3環境で再実行。Phase 2承認タグとの比較は[WebKit](../evidence/phase3-fix/compare/webkit.json)・[Chromium](../evidence/phase3-fix/compare/chromium.json)で原本ハッシュ、配置6条件の計測値（時間・メモリを除く）、色調6設定の結果が一致。実機の画素測定、保存経路別比較、端末メモリの限界は後続QA。
- 追加修正期間中に編集と画像、書体回復、旧版移行、入力を再試験。言語設定の最終修正後に文字描画・方向切替・拡縮・PNG・保存往復の試験を実施。配信先では[35ファイルのバイト照合](../evidence/phase3-fix/pages/files.json)、[旧3 URL](../evidence/phase3-fix/pages/old-index.log)、[WebKitの入力・再読み込み](../evidence/phase3-fix/pages/webkit.json)を検査。結果は[集計](../evidence/phase3-fix/summary.log)を参照。

## 再現手順

[初回手順](PHASE_3_TEST_RESULTS.md)と同じNode・Playwright、4353番の修正版Vite、4355番のphase-2-approved、4354番の静的サーバーを別コピーで準備。ブラウザーは新規の試験用コンテキストを使用する。4354番のphase-1/ とphase-2/ に承認済みビルド、before3/ にステージングのc8f6295のphase-3/、phase-3/ に今回のstaging-distを置く。最終追加検査では初回試験との並行実行のため、同じ最新成果物をrevision/にも配置した。提出済み証跡の上書きを避けるため再実行は別作業コピーで行う。

```sh
npm ci
npm run build
npm run staging
npm run unit
node tests/type-ranges.mjs
node tests/text-transform.mjs
node tests/traceability.mjs
node tests/type.mjs
node tests/canvas-language.mjs
BEFORE=1 node tests/typing-review.mjs
node tests/typing-review.mjs
node tests/keyboard-text.mjs
node tests/type-ui.mjs
node tests/type-fonts.mjs
mkdir -p evidence/phase3-fix/compare evidence/phase3-fix/photo
EVIDENCE=evidence/phase3-fix/compare/ PHASE2_BASE=1 node tests/review.mjs
EVIDENCE=evidence/phase3-fix/photo/ node tests/photo.mjs
BASE=http://127.0.0.1:4354/phase-3/ EVIDENCE=evidence/phase3-fix/editor npm test
EVIDENCE=evidence/phase3-fix/images node tests/images-ui.mjs
BASE=http://127.0.0.1:4354/phase-3/ ISOLATED=1 EVIDENCE=evidence/phase3-fix/ node tests/review-ui.mjs
node tests/check-pages.mjs
BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-3/ ENGINE=webkit node tests/type-ui.mjs
node tests/check-phase3.mjs
```

当初は以前のテストサーバーのロックが残り、ポートへの接続が失敗した。起動中のサーバーがないことを確認し、Viteで明示的に同じポートを使って再実行した。操作試験では右下ハンドルの名前が「下右」となっていた点も修正した。初回の実機指摘を解消したかどうかは再評価で判断する。
