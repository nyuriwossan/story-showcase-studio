# Phase 6C　書体・文字スタイルとモバイル操作

**検証版提出。6CおよびPhase 6全体の正式承認待ち。**

[ステージングを開く](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6c/) ｜ [4項目の確認票](PHASE_6C_QUICK_CHECK.md) ｜ [書体見本・権利台帳](PHASE_6C_FONTS.md) ｜ [スタイル見本](PHASE_6C_STYLES.md) ｜ [設計](PHASE_6C_DESIGN.md) ｜ [試験と性能](PHASE_6C_TESTS.md)

## 承認と提出範囲

[Phase 6B正式承認記録](PHASE_6B_QUICK_CHECK.md)はiPhone 16e・Windows PCで各4項目合格。提出 bff8f89、配信 292eeb4 を照合して承認記録だけを追加し、[phase-6b-approved](https://github.com/nyuriwossan/story-showcase-studio/commit/623ddd0df6cf5069862ac9d3cc0a77dad272d8df)を付与した。以降の作業は feature/phase-6c-fonts-styles に分離した。

[追加書体と権利](https://github.com/nyuriwossan/story-showcase-studio/commit/89427c80dd73e02b3bd85aab89810a7563e17cbd) ｜ [ビルド対象](https://github.com/nyuriwossan/story-showcase-studio/commit/a9812820e365d90b9ba049d64cea74aff3c822e3) ｜ [配信コミット](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/e789601f32534a38c9d277be3f7870367f52baf9)

- 日本語4→30、欧文4→30、スタイル8→30。文書07から和欧各26書体と22スタイルを追加し、既存の書体・保存済み書式を維持した。
- 文字レイヤーを選び「編集」の「フォント」または「スタイル」を開く。一覧のまま作品で候補を比較できる。日本語と欧文は別々に確定する。「キャンセル」で破棄、「確定」で1回の履歴となる。未確定の候補は自動保存、完成プレビュー、PNGから除外する。
- スマートフォンは設定パネルの▼でキャンバスを広げ、手のひら・倍率・全体表示・画質・完成プレビューを画面下側から操作できる。▲か下部タブで前の高さに戻る。最下部ナビの構成を維持した。
- [対応表](REQUIREMENTS_TRACEABILITY.md)は既存184件と新規UX6C-01・02を別管理。Project v6を継続し、検証用の保存領域はv6c。前版からの利用には作品ZIPを使用する。

## 画面の比較

|対象|6B|6C|
|---|---|---|
|スマートフォン|[従来の上部操作](../evidence/phase6c/trial/chromium-before.png)|[下部操作](../evidence/phase6c/trial/chromium-390-844.png)・[折りたたみ](../evidence/phase6c/panel/chromium-folded-390-844.png)・[横持ち](../evidence/phase6c/panel/chromium-folded-844-390.png)|
|PC|[従来の3列](../evidence/phase6c/trial/chromium-6b-desk.png)|[3列を維持](../evidence/phase6c/trial/chromium-6c-desk.png)|
|書体・スタイル|[従来の書体](PHASE_3_FONTS.md)|[書体比較](../evidence/phase6c/live-panel/chromium-font.png)・[スタイル比較](../evidence/phase6c/live-panel/chromium-style.png)・[破損時](../evidence/phase6c/panel/chromium-failed.png)|

## 判定と残る制約

3ブラウザーの自動検査と配信照合を完了。Chromiumの390×844では折りたたみでキャンバスの表示領域の高さが約396pxから694pxに増えた。各書体は初回取得に時間がかかり、端末側のデータ消去や容量不足で再取得が必要になる。書体の取得不能時は出力を停止する。未収録の文字、異体字、絵文字、非対応のウェイトには代替・合成の可能性があり、端末で仕上がりの確認が必要。円形・波形はルビなしの横書き1行用。縦横混在はレイヤー単位。

実機でのデザイン評価と操作・保存品質は未判定。実機画素差、保存経路別比較、メモリ限界は後続QAに維持する。[次工程への申し送り](PHASE_7_HANDOFF.md)を記録し、Phase 7の開発、Phase 6全体の承認タグ、main統合、本番公開、既存工房の変更は行っていない。
