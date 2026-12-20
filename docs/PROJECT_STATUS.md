# 作品紹介画像工房　開発状況

**v1.0の機能・実用面は利用者が合格と判定。Phase 9の正式承認と本番公開は保留。** 2026年12月20日（日本時間）報告。追加修正版の実機確認とChatGPTレビュー完了。最終確認はホーム画面、機内モード、透過PNGの3項目。実機確認とChatGPTの最終公開判定を待つ。

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/) ｜ [透過PNG自動比較](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/final.html) ｜ [実装 4dc1f8a](https://github.com/nyuriwossan/story-showcase-studio/commit/4dc1f8a323a163436715849b71a7bebac1ebec09) ｜ [配信 725add5](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/725add5e133eab250aef5c13239822c286fe5e26)

[実機記録・3項目](PHASE_9_QUICK_CHECK.md) ｜ [報告](PHASE_9_REPORT.md) ｜ [監査212件](PHASE_9_AUDIT.md) ｜ [制約と今後の候補](PHASE_9_BLOCKERS.md) ｜ [公開手順](RELEASE_CHECKLIST.md)

作業ブランチ feature/phase-9-quality-release。[追加修正版 f504e89](https://github.com/nyuriwossan/story-showcase-studio/commit/f504e894a84e648e89dd23e57eb44690e68cb295)、[前回配信 61b9f38](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/61b9f3870e5520b834572c3a91992691398689a0)から更新。配信累計806,032,478バイト。phase-9/ 以外は不変。検証版v9を維持。本番専用ビルドは隔離試験のみ。アイコン意匠は利用者が指定。添付の原本ファイルが作業環境に渡らなかったため、添付表示から画像生成ツールで図柄を再現し、そのPNGを検証用に縮小した。原本との画素一致は未確認。原本ファイルが入手できたら差し替え・再検査し、公開前に見た目を確認する。

## Phase 0〜8正式承認済み（承認時の記録）

2026-12-19（日本時間）に正式承認の指示を確認。利用者によるiPhone 16eとWindows PCの実機確認は各6/6、合計12/12で全項目が満足評価。ChatGPTレビュー完了。[承認報告](PHASE_8_REPORT.md) ・ [実機記録](PHASE_8_QUICK_CHECK.md) ・ [自動試験](PHASE_8_TESTS.md) ・ [配信先](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-8/)

|履歴|GitHub参照|
|---|---|
|開発ブランチ|[feature/phase-8-publication-storage-export](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-8-publication-storage-export)|
|実装・配信元|[a5ebb638de4fe196944a0d2743363cc9bdd02a60](https://github.com/nyuriwossan/story-showcase-studio/commit/a5ebb638de4fe196944a0d2743363cc9bdd02a60)|
|最終提出|[2fa033c5ebc40b084cc04de7357d1262ac3649ba](https://github.com/nyuriwossan/story-showcase-studio/commit/2fa033c5ebc40b084cc04de7357d1262ac3649ba)|
|承認|[phase-8-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-8-approved)。最終提出を直接の親とする文書のみのコミット|
|専用ステージング|[gh-pages の 2f306dd4b5cd1a59b642b3c93445ce5259ecb7fa](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/2f306dd4b5cd1a59b642b3c93445ce5259ecb7fa)。承認処理で変更なし|

累積配信633,230,913バイト。v8を含む全版の保存領域と配信ファイルを保持。Phase 9は未着手で、開始指示待ち。既存194件に[追加要求4件](REQUIREMENTS_TRACEABILITY.md)を加え計198件を追跡する。UX9-01〜04は未実装で、Phase 8の承認条件に追加しない。ZETA背景の測定記録と画質・PWA・掲載実機等の継続課題は[次工程への申し送り](PHASE_9_HANDOFF.md)を参照。

以下は各工程の承認当時の記録。

## Phase 0〜7正式承認済み

利用者はiPhone 16eとWindows PCで実機確認を完了し、Phase 7を正式承認した。テンプレート内の画像位置・倍率調整も確認済み。Windows PCの保存画像品質は満足。必須の追加修正なし。[実機記録](PHASE_7_QUICK_CHECK.md) ・ [承認報告](PHASE_7_REPORT.md) ・ [試験](PHASE_7_TESTS.md)

|項目|承認時の記録|
|---|---|
|開発先|[feature/phase-7-themes-templates](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-7-themes-templates)、承認タグ [phase-7-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-7-approved)|
|最終提出|[afd902be61e56f583c29b51822a9700848ae05b2](https://github.com/nyuriwossan/story-showcase-studio/commit/afd902be61e56f583c29b51822a9700848ae05b2)。承認コミットの親|
|ビルド元|[ed1e2dc21f5d9181ff027268472c46fb70b554b8](https://github.com/nyuriwossan/story-showcase-studio/commit/ed1e2dc21f5d9181ff027268472c46fb70b554b8)|
|配信|[Phase 7検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-7/) ・ [52c338e2317419aac065ebb9a84611765e6cae7f](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/52c338e2317419aac065ebb9a84611765e6cae7f)|
|保存|Project v6、検証用DBと設定はv7専用。旧作品は作品ZIPで移行|
|実績|43テーマ、98レイアウト、10構成、新規作成、背景・比率・寸法、AIチャット背景同化、独立管理、部分適用・固定・未配置保持|
|要求|[確定182件と追加UX8件の計190件](REQUIREMENTS_TRACEABILITY.md)。全要求の最終受入はPhase 9|

Phase 7承認時の[再開手順](https://github.com/nyuriwossan/story-showcase-studio/blob/phase-7-approved/docs/NEXT_SESSION_HANDOFF.md)を参照。[次工程への申し送り](PHASE_8_HANDOFF.md)にUI要望と画像品質の継続QAを記載した。

## Phase 6までの承認履歴

|工程|承認した実装範囲|iPhone 16e|Windows PC|合計|
|---|---|---:|---:|---:|
|[6A](PHASE_6A_QUICK_CHECK.md)|エフェクト100種類・20セット、範囲指定と描画改善|3/3|3/3|6/6|
|[6B](PHASE_6B_QUICK_CHECK.md)|装飾180種類・30セット、基本図形21種類、素材の連続比較、モバイル片手操作|4/4|4/4|8/8|
|[6C](PHASE_6C_QUICK_CHECK.md)|日本語30書体・欧文30書体、文字スタイル30種類、書体・文字スタイルの連続比較、下部パネル開閉|4/4|4/4|8/8|
|Phase 6|利用者の実機確認|11/11|11/11|22/22|

|工程|タグと参照先|実装と試験|
|---|---|---|
|6A|[phase-6a-approved](https://github.com/nyuriwossan/story-showcase-studio/commit/666ab840bf9f85c4b474cb8a61e4a78a3d1a3db6)|[報告](PHASE_6A_REPORT.md)・[試験](PHASE_6A_TESTS.md)|
|6B|[phase-6b-approved](https://github.com/nyuriwossan/story-showcase-studio/commit/623ddd0df6cf5069862ac9d3cc0a77dad272d8df)|[報告](PHASE_6B_REPORT.md)・[試験](PHASE_6B_TESTS.md)|
|6C・6全体|[phase-6-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-6-approved)|[報告・承認](PHASE_6C_REPORT.md)・[試験](PHASE_6C_TESTS.md)|

Phase 0〜5の経緯と旧判定は[PROJECT_STATUS の提出時点の記録](https://github.com/nyuriwossan/story-showcase-studio/blob/88021b5afd992ec5c517abb5cff208d9e7f5d198/docs/PROJECT_STATUS.md)に保存。過去の「次工程」や「未承認」は当時の状態を示す。
