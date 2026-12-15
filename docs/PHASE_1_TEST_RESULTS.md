# Phase 1 自動試験結果

2026-12-15 UTC　Node 24.22.3。実機判定は [別票](PHASE_1_DEVICE_CHECKLIST.md)。Linuxの自動ブラウザーを使用し、写真アプリ・OS共有先への保存、Safari強制終了、ホーム画面からの起動を合格に含めていない。

## 集計

|対象|結果|記録|
|---|---|---|
|TypeScript・通常ビルド・検証用ビルド|成功。検証用の再ビルドと配布ツリーも一致|[配布ファイル](../evidence/phase1/pages/files.json)|
|モデルとコマンド|5/5|[単体記録](../evidence/phase1/unit.log)|
|要求原文とID|167件、重複・欠落・順序差・本文差なし|[照合記録](../evidence/phase1/trace.log)|
|Chromium 156.0.8078.79|13/13|[結果](../evidence/phase1/chromium.json)|
|Firefox 162.0|13/13|[結果](../evidence/phase1/firefox.json)|
|WebKit 27.2|13/13|[結果](../evidence/phase1/webkit.json)|
|GitHub Pages の WebKit 27.2|13/13、HTTPS配信ファイル8件のバイト一致|[公開URLでの試験](../evidence/phase1/pages/webkit.json)|
|Phase 0 復帰・回帰|下記参照|[公開URLでの復帰](../evidence/phase1/pages/return.log) ・ [旧版再試験](../evidence/phase1/phase0/)|

## 自動試験の内訳

[モデル試験](../tests/model.mjs) は U1 正常JSONの一致と異常な版・型・値・循環・ID・参照の拒否、U2 入れ子と複製元の独立性、U3 グループ90度回転・2倍の拡縮・不透明度の解除後の値、U4 縦順と重ね順の独立・ブロック間の移動・自動高・ページ複製、U5 ロックと整列、異なる配置先のグループ化拒否を検証した。

[ブラウザー試験](../tests/editor.mjs) は各項目に複数のアサーションを含む。3環境の共通項目とChromiumだけの追加動作を区別した。

|番号|操作と合格条件|
|---|---|
|E01|初回サンプルのタイトルと原本1件。Chromium／Firefox はBlob、WebKitはArrayBuffer。|
|E02|Konvaの本物の枠をマウスで移動・拡縮・回転して各1回で取消。ズームとパンを試しフィットに復帰。|
|E03|個別、カテゴリ、選択リセット、取消、やり直し、ロック中の削除拒否、表示切替、前後順。|
|E04|2つ同時にドラッグし座標をDBでも確認。グループ化、数値変形、解除、複製先だけの文章変更、DeleteとCtrl+Z。|
|E05|原寸800×1120の編集面、ガイドなし完成面、再読込した通常PNGの全RGBAをSHA-256で照合。各環境内で完全一致。高解像度は生成したimgの実寸2160×3840を確認。|
|E06|ページ追加、寸法、ブロック複製と高さの自動伸長、整列、ページ複製と順序、全体リセットの中止・実行・取消。透過PNGの背景と楕円内部のαは0と255。|
|E07|本文と画像を追加。同じ画像を2回加えても原本は表紙と合わせて2件。再読込後のスナップショット・選択・倍率125%が一致。手動保存後に37°を59°へ変え、手動版から37°へ復帰。|
|E08|実際にダウンロードしたJSONと保存版が一致。誤った版・順序・素材・IDでは作品数不変。正常な読込は別作品。新規作成、既存作品の再開。|
|E09|別ブラウザーコンテキストで原本不足JSONと原本破損ZIPを拒否。正常ZIPで画像原本数と全ページの内容が一致。|
|E10|Blob追加時のDataCloneErrorを注入しバイト列で保存。WebKitは初めからバイト列。meta書込時のQuotaExceededErrorを注入し、直前の保存版が完全一致、警告と再試行、再読込で変更を確認。|
|E11|390×844で独立スクロール、連続スライダーで画素が変化し作品位置は一定、1回で取消。パネル3段階、タップ追加・選択、全画面復帰、844×390の横配置。Chromiumのみ2点タッチのピンチと1本指ドラッグも注入。|
|E12|2つのタブで同時に開き、後発の古い版の保存を拒否。先行データの作品名が残る。|
|E13|共通色の連動・解除・固定・再連動を中央画素のRGBで判定。4px横にずらすドラッグでX中心に吸着し、Yは変わる。|

試験中、監視対象ページでアプリの未処理例外、外部オリジンへのHTTP要求、GET以外の要求は記録されなかった。端末書体や描画実装により異なるブラウザー間ではハッシュが変わる。同じサイズ・同じ環境で出力経路を比較した。E06は代表2点の透明度検査であり、全ての半透明画素を照合した結果ではない。

## 失敗と修正の記録

- 初回WebKitは原本のBlob書込時に「保存中」のまま8秒、再試験でも20秒を超えた。原因が実機Safariと共通かは不明。WebKitでは最初からArrayBufferを優先し、E01・E07・E10を再試験した。
- 手のひらで移動すると操作面に入力が届いて選択が消えた。パン中の操作面への入力を止め、E02後も選択が続くことを確認した。
- JSONでは画像なし要素の未定義のassetIdが省略され、DBとの厳密比較が不一致だった。生成時から非該当キーを持たせず、E07〜09で再照合した。
- 試験側では削除後の再選択、浮動小数点の丸め差、非同期の作品切替完了前の比較を修正した。座標の121.6に対する誤差許容は1e-8未満、版とページの往復は厳密比較を維持。
- 公開URLの旧版でFirefoxが検証環境の認証局を認識できず停止した。システムのCAを一時テストプロファイルに取り込み、TLS検証を有効にして成功。ローカル追加試験ではViteの旧起動記録でサーバーを開始できなかったため、同じdistをループバックの静的サーバーで配信し、HTMLのバイト一致を確認して試験した。

## Phase 0 の保持

承認タグでの [復帰・比較・保存検査](../evidence/approval/) に加え、Pagesのルートでも3環境で「操作比較」へ4往復。回転21°、編集Canvasの内容、設定欄のスクロール位置、Canvas数1、完成画像・保存試験・全画面からの復帰を確認した。

今回のローカルビルドでも旧試作の test.mjs が3環境でENDまで到達。4寸法、10枚生成・中止・意図的な3枚目失敗、保存復元、参照不備と容量不足を検査した。ログ中の3枚目と容量のエラーは注入結果。通常PNGは内部再読込で差0。透過PNGをWebKitのCanvasに再読込した非乗算成分の最大差は63。別途、保存した出力PNGとプレビューPNGをPillowで復号した比較は3環境×2種とも全成分差0（[結果](../evidence/phase1/phase0/png.log)）。[従来の暫定基準](RENDERING_COMPARISON.md) は据え置き。内部再読込時の乗算済み全画素の許容差は今回再測定していない。

## 再現

[READMEの手順](../README.md) で起動。標準Playwrightまたは各環境変数で実行ファイルを指定。試験用の独立した空コンテキストを使う。

    npm run unit
    node tests/traceability.mjs
    npm run build
    npm run staging
    npm test
    node tests/check-pages.mjs
    BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-1/ ENGINE=webkit EVIDENCE=evidence/phase1/pages node tests/editor.mjs
    BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/ node return-test.mjs

npm test はローカル4351のstaging-distを使う。実測時は ENGINE=chromium,firefox と ENGINE=webkit に分けて同じスクリプトを実行した。旧版は npm run preview の配下で npm run test:phase0 を実行し、Pillow導入済み環境なら python3 tests/compare-phase0.py で照合できる。既存サーバーを使う場合は BASE に phase-0.html までのURLを指定する。
