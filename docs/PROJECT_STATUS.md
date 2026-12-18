# 作品紹介画像工房　開発状況

## 最新　Phase 7検証版を提出、未承認

[報告](PHASE_7_REPORT.md) ・ [試験](PHASE_7_TESTS.md) ・ [実機票](PHASE_7_QUICK_CHECK.md) ・ [検証URL](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-7/)

43テーマ、98レイアウト、10構成、新規作成、連動、共有を実装。基点9dc4599、実装ed1e2dc、配信52c338e。既存186件と追加4件。自動検査とHTTPS照合済み。実機とレビュー待ち。Phase 8未着手。以下はPhase 6承認時の履歴。

## 現在の判定

Phase 0〜6正式承認済み。Phase 6CとPhase 6全体について、利用者が提出実装と下記実機確認項目を承認した。全体の承認タグ [phase-6-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-6-approved) と個別の [phase-6c-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-6c-approved) は同じ承認コミットを指す。

|工程|承認した実装範囲|iPhone 16e|Windows PC|合計|
|---|---|---:|---:|---:|
|[6A](PHASE_6A_QUICK_CHECK.md)|エフェクト100種類・20セット、範囲指定と描画改善|3/3|3/3|6/6|
|[6B](PHASE_6B_QUICK_CHECK.md)|装飾180種類・30セット、基本図形21種類、素材の連続比較、モバイル片手操作|4/4|4/4|8/8|
|[6C](PHASE_6C_QUICK_CHECK.md)|日本語30書体・欧文30書体、文字スタイル30種類、書体・文字スタイルの連続比較、下部パネル開閉|4/4|4/4|8/8|
|Phase 6|利用者の実機確認|11/11|11/11|22/22|

[要求対応表](REQUIREMENTS_TRACEABILITY.md)は確定182件＋追加UX4件（UX6B-01・02、UX6C-01・02）＝186件。全要求の最終受入はPhase 9で扱う。実機での厳密な画素比較、保存経路別の比較、大容量画像のメモリ限界は未確認。スマートフォンで挿入画像を拡大した際のぼやけは原因未確定の主観報告として[後続QA](PHASE_7_HANDOFF.md#画像品質の未解決事項)に残す。

|参照|承認時点の値|
|---|---|
|開発先|[nyuriwossan/story-showcase-studio](https://github.com/nyuriwossan/story-showcase-studio) の `feature/phase-6c-fonts-styles`|
|6C最終提出|[88021b5afd992ec5c517abb5cff208d9e7f5d198](https://github.com/nyuriwossan/story-showcase-studio/commit/88021b5afd992ec5c517abb5cff208d9e7f5d198)|
|承認コミット|6C最終提出に承認記録と引き継ぎ文書のみを追加したコミット。`git rev-parse phase-6-approved^{commit}` で完全SHAを取得できる|
|配信先|[Phase 6C](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6c/)。別リポジトリ story-showcase-studio-staging- の `gh-pages`、[配信 e789601f32534a38c9d277be3f7870367f52baf9](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/e789601f32534a38c9d277be3f7870367f52baf9)|
|保存|Project v6。検証版は作品DB `story-showcase-studio:editor:staging:v6c`、書体DB `story-showcase-studio:fonts:staging:v6c`、設定・履歴はv6c専用キー|

## 次の作業

Phase 7は未着手。新しいチャットで利用者の開始指示を待つ。開発ブランチの作成、実装、main統合、本番公開、既存工房・Phase 0〜6Cの配信ファイルや保存領域の変更は許可されていない。 [再開手順](NEXT_SESSION_HANDOFF.md)と[新規作成・画質の申し送り](PHASE_7_HANDOFF.md)を参照。

## 承認履歴と資料

|工程|タグと参照先|実装と試験|
|---|---|---|
|6A|[phase-6a-approved](https://github.com/nyuriwossan/story-showcase-studio/commit/666ab840bf9f85c4b474cb8a61e4a78a3d1a3db6)|[報告](PHASE_6A_REPORT.md)・[試験](PHASE_6A_TESTS.md)|
|6B|[phase-6b-approved](https://github.com/nyuriwossan/story-showcase-studio/commit/623ddd0df6cf5069862ac9d3cc0a77dad272d8df)|[報告](PHASE_6B_REPORT.md)・[試験](PHASE_6B_TESTS.md)|
|6C・6全体|[phase-6-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-6-approved)|[報告・承認](PHASE_6C_REPORT.md)・[試験](PHASE_6C_TESTS.md)|

Phase 0〜5の経緯と旧判定は[PROJECT_STATUS の提出時点の記録](https://github.com/nyuriwossan/story-showcase-studio/blob/88021b5afd992ec5c517abb5cff208d9e7f5d198/docs/PROJECT_STATUS.md)に保存。過去の「次工程」や「未承認」は当時の状態を示す。
