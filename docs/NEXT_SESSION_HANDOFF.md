# 新しいCodexチャットでの再開手順

## 最新　Phase 7の実機確認・レビュー待ち

[実装報告](PHASE_7_REPORT.md)・[試験と残課題](PHASE_7_TESTS.md)と新しい利用者指示を確認する。先端は main ではなく feature/phase-7-themes-templates を照合。基点 phase-6-approved、ビルド ed1e2dc、配信52c338e、保存v7。提出後の差分は試験・文書・証跡のみであることを確認する。旧版は作品ZIPで移行。iPhoneとPCの判定、ChatGPTレビューによる指示を待つ。Phase 7未承認、Phase 8未着手。[次工程への申し送り](PHASE_8_HANDOFF.md)。以下はPhase 6承認時点の再開記録。

## 現在の状態

作品紹介画像工房は画像と文章を端末内で編集するReact・TypeScript・Viteのアプリ。Phase 0〜6正式承認済み。利用者がiPhone 16eとWindows PCで6Aの6項目、6Bの8項目、6Cの8項目を確認し、22項目すべて合格。確定182件＋追加UX4件（UX6B-01・02、UX6C-01・02）＝186件。

全体の承認タグ [phase-6-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-6-approved) と個別の [phase-6c-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-6c-approved) は同じ承認コミットを指す。次工程の基点は `phase-6-approved`。Phase 7は未着手。新しいチャットで利用者の開始指示を待つ。開発ブランチの作成、実装、main統合、本番公開、既存工房・Phase 0〜6Cの配信ファイルや保存領域の変更は許可されていない。

|参照|承認時点の値|
|---|---|
|開発先|[nyuriwossan/story-showcase-studio](https://github.com/nyuriwossan/story-showcase-studio) の `feature/phase-6c-fonts-styles`|
|6C最終提出|[88021b5afd992ec5c517abb5cff208d9e7f5d198](https://github.com/nyuriwossan/story-showcase-studio/commit/88021b5afd992ec5c517abb5cff208d9e7f5d198)|
|承認コミット|6C最終提出に承認記録と引き継ぎ文書のみを追加したコミット。`git rev-parse phase-6-approved^{commit}` で完全SHAを取得できる|
|配信先|[Phase 6C](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6c/)。別リポジトリ story-showcase-studio-staging- の `gh-pages`、[配信 e789601f32534a38c9d277be3f7870367f52baf9](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/e789601f32534a38c9d277be3f7870367f52baf9)|
|保存|Project v6。検証版は作品DB `story-showcase-studio:editor:staging:v6c`、書体DB `story-showcase-studio:fonts:staging:v6c`、設定・履歴はv6c専用キー|

## 再開時の照合

1. [AGENTS](../AGENTS.md)、[状況](PROJECT_STATUS.md)、[Phase 6承認範囲](PHASE_6C_REPORT.md)、[Phase 7の要求・試験基準](PHASE_7_HANDOFF.md)と新しい利用者指示を確認する。
2. 下記で作業ツリー、リモート、タグと親を確認する。承認時のブランチ先端と両タグは同一。承認コミットの親は上記6C最終提出で、差分はAGENTS.mdとdocs内の指定7文書だけ。相違があれば報告し、別基点で代行しない。

```sh
git status -sb
git remote -v
git ls-remote origin refs/heads/feature/phase-6c-fonts-styles refs/tags/phase-6a-approved refs/tags/phase-6b-approved refs/tags/phase-6c-approved refs/tags/phase-6-approved
git fetch origin tag phase-6-approved tag phase-6c-approved
git rev-parse 'phase-6-approved^{commit}' 'phase-6c-approved^{commit}' 'phase-6-approved^'
git diff --name-only phase-6-approved^ phase-6-approved
```

3. [仕様目次](00_README.md)の00〜13全14ファイルはGitHubの6C提出ツリーに存在することを確認済み。00と13の初回指示は履歴。[正式仕様](01_MASTER_SPECIFICATION.md)のS07-01〜19、[UI](02_UI_UX_SPECIFICATION.md)、[モデル](03_DATA_MODEL.md)、[描画](04_RENDERING_ENGINE.md)、[テーマ](08_TEMPLATE_THEME_CATALOG.md)、[保存](09_STORAGE_EXPORT.md)、[掲載](10_AI_CHAT_PUBLICATION.md)、[工程](11_DEVELOPMENT_ROADMAP.md)、[受入](12_TEST_ACCEPTANCE_CRITERIA.md)、[対応表](REQUIREMENTS_TRACEABILITY.md)を読む。素材は文書05〜07を参照。
4. 次回の明示指示を受けてから承認タグを基点に作業する。Phase 7のブランチ名、配信URL、保存キー、配信許可は未指定。旧環境への上書きや自動移行はしない。旧作品は作品ZIPから移行し、持ち込み書体は同じ原本を再導入する。

## 作業の焦点

テーマ・レイアウト・内容を分離し、新規作成専用アイコン、背景色、ZETA同化色、比率・サイズ、テンプレート選択を同一の導線で扱う。従来のファイル管理、下部ナビ、左右モード、PC操作を維持する。[6C設計](PHASE_6C_DESIGN.md)と[試験手順](PHASE_6C_TESTS.md)を基準にする。実機での厳密な画素比較、保存経路別の比較、大容量画像のメモリ限界は未確認。スマートフォンで挿入画像を拡大した際のぼやけは原因未確定の主観報告として[後続QA](PHASE_7_HANDOFF.md#画像品質の未解決事項)に残す。

過去の操作先と古い再開指示は[NEXT_SESSION_HANDOFF の提出時点の記録](https://github.com/nyuriwossan/story-showcase-studio/blob/88021b5afd992ec5c517abb5cff208d9e7f5d198/docs/NEXT_SESSION_HANDOFF.md)を参照。
