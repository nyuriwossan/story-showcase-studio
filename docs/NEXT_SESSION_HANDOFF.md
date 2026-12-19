# 次回の引き継ぎ

**Phase 9 検証候補で停止。** 正式承認済みはPhase 0〜8のみ。利用者の[実機結果](PHASE_9_QUICK_CHECK.md)、[未決事項](PHASE_9_BLOCKERS.md)への判断とChatGPT最終レビューを待つ。明示指示なしで承認・タグ作成・main統合・本番公開・既存環境の更新をしない。

- 開発は [feature/phase-9-quality-release](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-9-quality-release)。次回はリモート先端と作業差分を確認する。Phase 8提出 2fa033c → 承認タグ 76a5d4e → Phase 9実装 4ce62ff → 試験・文書の順。mainから再開しない。
- [gh-pages b6ead5c](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/b6ead5c66c21620e3ce270b3e8427cccd641e91a) は 2f306dd の子。専用[配信先](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/)・[照合](../evidence/phase9/pages/files.json)を保持。追加配信前に容量と制約を再計算。
- 作品は story-showcase-studio:editor:staging:v9、書体は story-showcase-studio:fonts:staging:v9、軽量設定は story-showcase-studio:staging:v9: と sss:v9:staging:right。旧版から作品ZIPで別作品として移行。過去のDB、キャッシュ、URL、承認タグは保持。
- [AGENTS](../AGENTS.md)、[状況](PROJECT_STATUS.md)、[正式資料00〜13](00_README.md)、[監査表](PHASE_9_AUDIT.md)、[報告](PHASE_9_REPORT.md)、[試験](PHASE_9_TESTS.md)、[公開ゲート](RELEASE_CHECKLIST.md)を照合。未決事項を完了扱いしない。
- ぼやけは[継続条件](PHASE_9_HANDOFF.md)と同じ作品で比較。長押し・共有・ダウンロード・再読込時の変換を区別。α差0・乗算済みRGB各色差2以下の基準を維持。[WebKit別面での追加診断不一致](PHASE_9_TESTS.md)は未解決。ユーザーのスクリーンショットや作品を公開証跡に含めない。

[Phase 8承認時の手順](https://github.com/nyuriwossan/story-showcase-studio/blob/phase-8-approved/docs/NEXT_SESSION_HANDOFF.md)
