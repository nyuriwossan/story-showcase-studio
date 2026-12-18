# 新しいCodexチャットでの再開手順

## 最新　Phase 8検証版で停止

[実機票](PHASE_8_QUICK_CHECK.md)と[試験・未検証範囲](PHASE_8_TESTS.md)を確認し、利用者の実機報告とChatGPTレビューを待つ。Phase 8の承認、Phase 9着手、main統合、本番公開を推定で進めない。Phase 8の修正を指示された場合はGitHubで feature/phase-8-publication-storage-export の最新提出、実装 a5ebb63、配信先 gh-pages の 2f306dd とその後の履歴を照合する。[実装・配信履歴](PHASE_8_REPORT.md)。旧URL・承認タグ・保存領域を保持する。検証時の保存領域はv8。旧作品は作品ZIPで追加する。

## 以前の開始手順（Phase 7正式承認時点）

Phase 0〜7は正式承認済み。Phase 8は未着手。新しいチャットで利用者の開始指示を待つ。次の基点は [phase-7-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-7-approved)。mainの先端を基点と推定しない。今回の承認では次工程のブランチ・配信先・保存キーを指定していない。

## GitHubで確認する履歴

開発先は [nyuriwossan/story-showcase-studio](https://github.com/nyuriwossan/story-showcase-studio)。承認時のブランチは `feature/phase-7-themes-templates`。承認コミットの完全SHAは下記のタグ解決で取得できる。

|順序|参照先|
|---|---|
|Phase 6承認|phase-6-approved と phase-6c-approved はともに [9dc45995a66eaa3b63cc2c1105bbc1c653bd6cd7](https://github.com/nyuriwossan/story-showcase-studio/commit/9dc45995a66eaa3b63cc2c1105bbc1c653bd6cd7)|
|Phase 7実装・ビルド|[ed1e2dc21f5d9181ff027268472c46fb70b554b8](https://github.com/nyuriwossan/story-showcase-studio/commit/ed1e2dc21f5d9181ff027268472c46fb70b554b8)|
|Phase 7最終提出|[afd902be61e56f583c29b51822a9700848ae05b2](https://github.com/nyuriwossan/story-showcase-studio/commit/afd902be61e56f583c29b51822a9700848ae05b2)。ビルド元に文書・試験・証跡を追加|
|Phase 7正式承認|[phase-7-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-7-approved)。最終提出の直後。承認ブランチ先端と同一。AGENTS.mdとdocs内の7文書のみ変更|
|ステージング|[別リポジトリ](https://github.com/nyuriwossan/story-showcase-studio-staging-) の gh-pages、[52c338e2317419aac065ebb9a84611765e6cae7f](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/52c338e2317419aac065ebb9a84611765e6cae7f)。承認に伴う再配信なし|

```sh
git status -sb
git remote -v
git ls-remote origin refs/heads/feature/phase-7-themes-templates 'refs/tags/phase-*-approved'
git fetch origin tag phase-7-approved tag phase-6-approved tag phase-6c-approved
git rev-parse 'phase-7-approved^{commit}' 'phase-7-approved^' 'phase-7-approved^^'
git diff --name-status phase-7-approved^ phase-7-approved
git ls-remote https://github.com/nyuriwossan/story-showcase-studio-staging-.git refs/heads/gh-pages
```

浅い取得では親まで履歴を取得してから確認する。承認差分は AGENTS.md、docs/ 内の PROJECT_STATUS、NEXT_SESSION_HANDOFF、PHASE_7_REPORT、PHASE_7_QUICK_CHECK、PHASE_8_HANDOFF、REQUIREMENTS_TRACEABILITY、11_DEVELOPMENT_ROADMAP の各 .md。参照や差分に不整合があれば基点を変更せず報告する。旧タグ phase-0-approved〜phase-5-approved、phase-6a-approved、phase-6b-approved、phase-6c-approved、phase-6-approved を保持する。

## 読む資料

1. [AGENTS](../AGENTS.md)、[状況](PROJECT_STATUS.md)、[承認報告](PHASE_7_REPORT.md)、[実機記録](PHASE_7_QUICK_CHECK.md)、[Phase 8への申し送り](PHASE_8_HANDOFF.md)と最新の利用者指示。
2. [仕様目次](00_README.md)の00〜13全14文書を保持。00と13の開始指示は初回用。[正式仕様01](01_MASTER_SPECIFICATION.md)と[対応表](REQUIREMENTS_TRACEABILITY.md)の確定182件、UX6B・6C各2件とUX7の4件、計190件が基準。[UI 02](02_UI_UX_SPECIFICATION.md)、[モデル03](03_DATA_MODEL.md)、[描画04](04_RENDERING_ENGINE.md)、[効果05](05_EFFECT_CATALOG.md)、[装飾06](06_DECORATION_CATALOG.md)、[組版07](07_FONT_TYPOGRAPHY.md)、[テンプレート08](08_TEMPLATE_THEME_CATALOG.md)、[保存09](09_STORAGE_EXPORT.md)、[掲載10](10_AI_CHAT_PUBLICATION.md)、[工程11](11_DEVELOPMENT_ROADMAP.md)、[受入12](12_TEST_ACCEPTANCE_CRITERIA.md)を参照する。旧版の判定は当時の記録。
3. [Phase 7設計](PHASE_7_DESIGN.md)、[再現手順・画質比較](PHASE_7_TESTS.md)、[試験証跡](../evidence/phase7)を参照。実機での追加確認と未確認のQAを区別する。

## 保護する環境

[Phase 7配信先](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-7/)、[公開ファイルのSHA-256](../evidence/phase7/pages/files.json)。ルートのPhase 0からphase-7/まで全版を保全する。Project schemaVersion・rendererVersionは6。検証版の作品DBは `story-showcase-studio:editor:staging:v7`、書体DBは `story-showcase-studio:fonts:staging:v7`。設定・履歴・自作デザインは `story-showcase-studio:staging:v7:` 系、利き手は `sss:v7:staging:right`。旧保存領域の変更・自動移行は行わない。作品ZIPで別作品として移行し、持込書体は同じ原本を再導入する。JSON単独には画像原本が含まれない。
