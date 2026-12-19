# 新しいCodexチャットでの再開手順

## Phase 8正式承認で停止

利用者による実機確認12/12とChatGPTレビューは完了。Phase 9の開始指示はまだない。ブランチ作成・実装・ステージング変更・main統合・本番公開・承認済み環境や既存工房の変更を行わない。次のブランチ、配信先、保存キーは未指定。

## GitHub上で照合する履歴

|履歴|GitHub参照|
|---|---|
|開発ブランチ|[feature/phase-8-publication-storage-export](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-8-publication-storage-export)|
|実装・配信元|[a5ebb638de4fe196944a0d2743363cc9bdd02a60](https://github.com/nyuriwossan/story-showcase-studio/commit/a5ebb638de4fe196944a0d2743363cc9bdd02a60)|
|最終提出|[2fa033c5ebc40b084cc04de7357d1262ac3649ba](https://github.com/nyuriwossan/story-showcase-studio/commit/2fa033c5ebc40b084cc04de7357d1262ac3649ba)|
|承認|[phase-8-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-8-approved)。最終提出を直接の親とする文書のみのコミット|
|専用ステージング|[gh-pages の 2f306dd4b5cd1a59b642b3c93445ce5259ecb7fa](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/2f306dd4b5cd1a59b642b3c93445ce5259ecb7fa)。承認処理で変更なし|

開発基点は [phase-8-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-8-approved)。mainや既定ブランチを基点と推定しない。Phase 7の承認 8bbb0ab → Phase 8実装 → 最終提出 → 承認の順。次のコマンドでタグの完全SHA、親、承認差分を確認する。浅い取得で親が足りない場合は必要な履歴を取得し、不整合は着手前に報告する。

```sh
git status -sb
git remote -v
git ls-remote origin refs/heads/feature/phase-8-publication-storage-export refs/tags/phase-8-approved refs/tags/phase-7-approved
git fetch origin tag phase-8-approved tag phase-7-approved
git rev-parse 'phase-8-approved^{commit}' 'phase-8-approved^' 'phase-8-approved^^'
git diff --name-status phase-8-approved^ phase-8-approved
git ls-remote https://github.com/nyuriwossan/story-showcase-studio-staging-.git refs/heads/gh-pages
```

## 資料と追加要求

1. [AGENTS](../AGENTS.md)、[状況](PROJECT_STATUS.md)、[承認報告](PHASE_8_REPORT.md)、[実機結果](PHASE_8_QUICK_CHECK.md)、[次工程への申し送り](PHASE_9_HANDOFF.md)と最新の利用者指示を確認する。
2. [仕様目次](00_README.md)の00〜13全14文書を保持。00と13の開始指示は初回用。[正式仕様01](01_MASTER_SPECIFICATION.md)と[対応表](REQUIREMENTS_TRACEABILITY.md)の確定182件、UX6B・6C各2件とUX7・UX8各4件、UX9の未実装4件、計198件が基準。[UI 02](02_UI_UX_SPECIFICATION.md)、[モデル03](03_DATA_MODEL.md)、[描画04](04_RENDERING_ENGINE.md)、[効果05](05_EFFECT_CATALOG.md)、[装飾06](06_DECORATION_CATALOG.md)、[組版07](07_FONT_TYPOGRAPHY.md)、[テンプレート08](08_TEMPLATE_THEME_CATALOG.md)、[保存09](09_STORAGE_EXPORT.md)、[掲載10](10_AI_CHAT_PUBLICATION.md)、[工程11](11_DEVELOPMENT_ROADMAP.md)、[受入12](12_TEST_ACCEPTANCE_CRITERIA.md)を参照する。旧版の判定は当時の記録。
3. [設計](PHASE_8_DESIGN.md)、[掲載](PHASE_8_PUBLICATION.md)、[保存・出力](PHASE_8_STORAGE_EXPORT.md)、[自動試験](PHASE_8_TESTS.md)、[証跡](../evidence/phase8)を参照。UX9-01〜04はスポイトへの直接アクセス、内部パラメータ設定の移設、目的別の保存・読込、ZETA制作プリセット。いずれも未実装。
4. [背景色の確認記録](10_AI_CHAT_PUBLICATION.md)では利用者がZETA画面から #151516 を取得。測定条件の不明点を補完しない。保存画質の満足評価と、[経路別比較・実機QA](PHASE_9_HANDOFF.md)の完了を区別する。

## 保護する環境

[Phase 8配信先](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-8/)・[配信時のSHA-256](../evidence/phase8/pages/files.json)。ルートのPhase 0からphase-8/までの全版、各承認タグ、旧URL、DB、設定、キャッシュ、比較用ZIPを保持。ProjectのschemaVersion・rendererVersionは6、全データZIPの版は1。ステージング作品DBは `story-showcase-studio:editor:staging:v8`、書体DBは `story-showcase-studio:fonts:staging:v8`。設定は `story-showcase-studio:staging:v8:` 系、利き手は `sss:v8:staging:right`。旧領域を自動移行せず、作品ZIPで別作品として追加する。持込書体は同じ原本を再導入する。画像原本はJSON単独に含まれない。

[Phase 7時点の照合手順と旧保存領域](https://github.com/nyuriwossan/story-showcase-studio/blob/phase-7-approved/docs/NEXT_SESSION_HANDOFF.md)
