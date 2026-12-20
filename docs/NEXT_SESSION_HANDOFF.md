# 次回の引き継ぎ

**Phase 9 追加修正版（v1.0公開候補）提出・未承認。** 2026年12月20日（日本時間）に確認した[実機報告](PHASE_9_QUICK_CHECK.md)で初回版の主要機能・実用性は合格、ChatGPTレビュー済み。追加版の再確認と明示判断を待つ。正式承認済みはPhase 0〜8のみ。

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/) ｜ [実装 c1c8ee2](https://github.com/nyuriwossan/story-showcase-studio/commit/c1c8ee20f676a09d37e14b9b78f35ac9a9e45357) ｜ [配信 61b9f38](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/61b9f3870e5520b834572c3a91992691398689a0)

[実装とQA](PHASE_9_REPORT.md) ｜ [既存198＋追加14件の監査](PHASE_9_AUDIT.md) ｜ [試験](PHASE_9_TESTS.md) ｜ [公開阻害事項](PHASE_9_BLOCKERS.md)

[初回提出 8e0a60a](https://github.com/nyuriwossan/story-showcase-studio/commit/8e0a60a600a10b6f2b3f8c2c4ec36d0cd3db4471)・[前回配信 b6ead5c](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/b6ead5c66c21620e3ce270b3e8427cccd641e91a) → 上記追加版。配信後の[156件照合](../evidence/rc/pages/files.json)を保持。変更前に feature/phase-9-quality-release と gh-pages のリモート履歴、作業差分、[切戻し条件](RELEASE_CHECKLIST.md)を再確認。mainを基点にしない。タグ作成・統合・本番公開・追加配信・他工房変更は指示があるまで行わない。特に効果の指操作、実機オフライン・移行、推奨書体、正式アイコンの提供を確認する。

- 作品は story-showcase-studio:editor:staging:v9、書体は story-showcase-studio:fonts:staging:v9、軽量設定は story-showcase-studio:staging:v9: と sss:v9:staging:right。旧版から作品ZIPで別作品として移行。過去のDB、キャッシュ、URL、承認タグは保持。
- [AGENTS](../AGENTS.md)、[状況](PROJECT_STATUS.md)、[正式資料00〜13](00_README.md)、[監査表](PHASE_9_AUDIT.md)、[報告](PHASE_9_REPORT.md)、[試験](PHASE_9_TESTS.md)、[公開ゲート](RELEASE_CHECKLIST.md)を照合。未決事項を完了扱いしない。
- ぼやけは[継続条件](PHASE_9_HANDOFF.md)と同じ作品で比較。長押し・共有・ダウンロード・再読込時の変換を区別。α差0・乗算済みRGB各色差2以下の基準を維持。[WebKit別面での追加診断不一致](PHASE_9_TESTS.md)は未解決。ユーザーのスクリーンショットや作品を公開証跡に含めない。

[Phase 8承認時の手順](https://github.com/nyuriwossan/story-showcase-studio/blob/phase-8-approved/docs/NEXT_SESSION_HANDOFF.md)
