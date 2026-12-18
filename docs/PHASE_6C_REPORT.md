# Phase 6C　書体・文字スタイルとモバイル操作

**Phase 6CおよびPhase 6全体を利用者が正式承認。** 承認対象は提出実装と実際に確認した項目に限る。全体の承認タグ [phase-6-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-6-approved) と個別の [phase-6c-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-6c-approved) は同じ承認コミットを指す。

|工程|承認した実装範囲|iPhone 16e|Windows PC|合計|
|---|---|---:|---:|---:|
|[6A](PHASE_6A_QUICK_CHECK.md)|エフェクト100種類・20セット、範囲指定と描画改善|3/3|3/3|6/6|
|[6B](PHASE_6B_QUICK_CHECK.md)|装飾180種類・30セット、基本図形21種類、素材の連続比較、モバイル片手操作|4/4|4/4|8/8|
|[6C](PHASE_6C_QUICK_CHECK.md)|日本語30書体・欧文30書体、文字スタイル30種類、書体・文字スタイルの連続比較、下部パネル開閉|4/4|4/4|8/8|
|Phase 6|利用者の実機確認|11/11|11/11|22/22|

[要求対応表](REQUIREMENTS_TRACEABILITY.md)は確定182件＋追加UX4件（UX6B-01・02、UX6C-01・02）＝186件。未実施の個別試験や後続工程の要求は合格に含めない。

|参照|承認時点の値|
|---|---|
|開発先|[nyuriwossan/story-showcase-studio](https://github.com/nyuriwossan/story-showcase-studio) の `feature/phase-6c-fonts-styles`|
|6C最終提出|[88021b5afd992ec5c517abb5cff208d9e7f5d198](https://github.com/nyuriwossan/story-showcase-studio/commit/88021b5afd992ec5c517abb5cff208d9e7f5d198)|
|承認コミット|6C最終提出に承認記録と引き継ぎ文書のみを追加したコミット。`git rev-parse phase-6-approved^{commit}` で完全SHAを取得できる|
|配信先|[Phase 6C](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6c/)。別リポジトリ story-showcase-studio-staging- の `gh-pages`、[配信 e789601f32534a38c9d277be3f7870367f52baf9](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/e789601f32534a38c9d277be3f7870367f52baf9)|
|保存|Project v6。検証版は作品DB `story-showcase-studio:editor:staging:v6c`、書体DB `story-showcase-studio:fonts:staging:v6c`、設定・履歴はv6c専用キー|

承認時にGitHubの6A・6B承認タグから6C提出までの履歴を確認。ビルド対象から提出までに実装差分はなく、[提出時のSHA-256](../evidence/phase6c/pages/files.json)、配信コミット、再取得したHTTPS公開139ファイル（156,821,405バイト）が全件一致した。空の配信制御ファイル .nojekyll は別扱い。承認処理は文書のみで、再配信・保存データ変更は行っていない。

## 6C提出資料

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

実機での厳密な画素比較、保存経路別の比較、大容量画像のメモリ限界は未確認。スマートフォンで挿入画像を拡大した際のぼやけは原因未確定の主観報告として[後続QA](PHASE_7_HANDOFF.md#画像品質の未解決事項)に残す。 実IME、キーボード、セーフエリア、ホーム画面版の個別判定も保留。Phase 7は未着手。新しいチャットで利用者の開始指示を待つ。開発ブランチの作成、実装、main統合、本番公開、既存工房・Phase 0〜6Cの配信ファイルや保存領域の変更は許可されていない。
