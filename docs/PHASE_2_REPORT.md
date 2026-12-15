# Phase 2 実装報告　画像編集エンジン

**Phase 2 正式承認済み**（実装基点 155cee2、文書補完後のタグ phase-2-approved）。追加修正後、利用者がiPhone 16eで原本・無加工・色調補正後の画像品質、長押し保存後の写真アプリでの画質、指の操作感をいずれも「満足」と評価。利用者の実機評価とChatGPTの技術レビューに基づく承認。実機での画素の数値比較、保存経路別の厳密な比較、大容量画像のメモリ限界は未確認で、後続QAに引き継ぐ。

## 承認前の記録（以下の判定は提出当時）

**追加レビュー後の現状**　[画質と操作の再調査](PHASE_2_REVIEW.md) ・ [短縮実機票](PHASE_2_QUICK_CHECK.md) ・ [現在の状況](PROJECT_STATUS.md)。以下は初回提出時の記録。利用者集計は正常39・問題あり1・未確認3。一部確認省略、画像編集のみ暫定承認。Phase 2の正式承認は保留。

2026年12月16日。**ステージング配信済み。Phase 2の実機確認とレビュー待ち。**

[編集画面を開く](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-2/)　[2ファイルの画質比較](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-2/quality/)　[iPhoneでの確認手順](PHASE_2_DEVICE_CHECKLIST.md)

## 画質報告への回答

長押し後の写真で画像だけが粗く見えた件について、旧版もPNGは原本の復号画像から描画していた。Linux版WebKitでは細線の強い縮小時に標準補間の濃淡の偏りを再現した。画面表示には倍率とDPRに応じた再描画を追加し、最終出力には原本からの面積平均による縮小を追加した。軽量表示中も出力は原本を参照する。

配信先WebKitで、画面密度1倍・3倍とも1440×1080の無加工・等倍・整数配置の長押し対象画像は原本と全画素一致。25％縮小での4×4画素平均に対する差は従来のMAE 4.67553から0になった。各保存経路に渡すファイルのハッシュも照合した。**iOSでの保存後のファイルは未確認**。報告された現象の原因は特定しきれていない。[比較報告と100/200/400％の画像](IMAGE_QUALITY.md)で受入条件を分けた。

## 変更した機能

|機能|実装と操作|根拠|
|---|---|---|
|画像の取り込み|PNG・JPEG・WebP・GIFの静止画、複数選択、PCドロップと貼り付け。「追加」→「画像素材・レイアウト」で作品内の素材を再利用。画像を選択し原本情報を展開、確認後に差し替え|Q1、I4〜5|
|非破壊加工|原本と素材参照、内部画像とマスクの姿勢、筆跡、色調と演出を分離。マスク18形状、追加の画像αとの交差、フェード10方向、円形の保護、色指定透明化、消去と復元、自由形状|P1〜4|
|色と質感|明るさ・コントラスト・彩度・色相・色温度・色かぶり・モノクロ・セピア・二色化・反転。ぼかし・部分ぼかし・シャープ・ソフトフォーカス・ビネット・粒子。影・輪郭・外側発光。7つの初期設定と作品内の自作設定、適用順の切替|P3、I4|
|特殊加工と合成|鏡面反射、残像、二重露光、色ずれ、グリッチ、影絵、モザイク、傷、部分着色。16合成方式、子ごとの透明度と合成後の透明度|P3、P5|
|配置|横・縦・三分割・2×2・メイン＋差分・大小コラージュ・ポラロイド・フィルム・カード重ね・斜め三分割・背景＋立ち絵・円形プロフィール。適用後の各要素は独立。既存の文字と図形、半透明帯・グラデーション帯も利用可能|P6、I5|
|操作|プレビューを残した独立パネル。枠・内部・マスクを選んで直接操作。強度はスライダーと数値で指定。連続変更の履歴集約、4段階のリセットと取消・再実行|E02〜06、E11、I4・6|
|保存・移行|v2の独立領域で原本と作品を保存。旧ZIPから別作品化。JSONは設定と参照、ZIPは原本を含む。履歴と手動版は含まない|Q5、I1、E07〜10・12|
|完成表示・出力|標準は比率維持。指定寸法への余白、中央切り抜き、明示的な伸縮を選択可能。主画像の実効使用寸法を表示し、原本を拡大する場合は警告。長押し用img・ダウンロード・共有の経路を維持|E05・06、I2〜3、P7、Q1〜6|

[自動試験と再現手順](PHASE_2_TEST_RESULTS.md)　[データ形式](03_DATA_MODEL.md)　[画像処理の設計](04_RENDERING_ENGINE.md)　[技術選定](ARCHITECTURE_DECISION.md)　[正式仕様](01_MASTER_SPECIFICATION.md)　[全175件の対応表](REQUIREMENTS_TRACEABILITY.md)　[既知の制約と後続への引き継ぎ](PHASE_2_LIMITATIONS.md)

## 版の管理

- iPhone 16eでの38/38正常を[報告書](PHASE_1_REPORT.md)、[試験結果](PHASE_1_TEST_RESULTS.md)、[確認票](PHASE_1_DEVICE_CHECKLIST.md)、[対応表](REQUIREMENTS_TRACEABILITY.md)に反映。[phase-1-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-1-approved) は 413b3cc7c61c4bbc97c13d1d970435daa174082b。f83115fとの違いはこの4文書に限定。
- 作業ブランチ [feature/phase-2-images](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-2-images)。[実装コミット cdcc2d9](https://github.com/nyuriwossan/story-showcase-studio/commit/cdcc2d98205ed6e674dd768929cad441951dbe75) の後に報告・照合・試験証拠を追加。
- 検証用 [gh-pages 814003b](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/814003b83fa30022a90d9ed78895eaf2fe6f5710) の変更は phase-2/ 下だけ。[配信記録](STAGING.md)を参照。既存工房・本番環境・開発リポジトリの既定ブランチは変更していない。Phase 3の実装には未着手。
