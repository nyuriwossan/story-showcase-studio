# Phase 8 正式承認　作品管理・掲載・出力

2026-12-19（日本時間）、利用者の正式承認指示を確認。iPhone 16eとWindows PCで各6項目すべてに満足、計12/12合格。ChatGPTレビュー完了。追加の改善要望は[UX9-01〜04](PHASE_9_HANDOFF.md)として別途追跡する。いずれも未実装で、Phase 8の承認を妨げる不具合には該当しない。

|履歴|GitHub参照|
|---|---|
|開発ブランチ|[feature/phase-8-publication-storage-export](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-8-publication-storage-export)|
|実装・配信元|[a5ebb638de4fe196944a0d2743363cc9bdd02a60](https://github.com/nyuriwossan/story-showcase-studio/commit/a5ebb638de4fe196944a0d2743363cc9bdd02a60)|
|最終提出|[2fa033c5ebc40b084cc04de7357d1262ac3649ba](https://github.com/nyuriwossan/story-showcase-studio/commit/2fa033c5ebc40b084cc04de7357d1262ac3649ba)|
|承認|[phase-8-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-8-approved)。最終提出を直接の親とする文書のみのコミット|
|専用ステージング|[gh-pages の 2f306dd4b5cd1a59b642b3c93445ce5259ecb7fa](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/2f306dd4b5cd1a59b642b3c93445ce5259ecb7fa)。承認処理で変更なし|

[専用ステージング](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-8/) ・ [6項目の確認票](PHASE_8_QUICK_CHECK.md) ・ [自動試験と制約](PHASE_8_TESTS.md)

## 測定報告と継続確認

ZETA背景 #151516 は利用者が実画面からスポイトで取得した測定値。端末共通の公式値は未確認。[確認日と測定条件](10_AI_CHAT_PUBLICATION.md)を参照。両端末での保存画像品質の満足評価を記録し、従来の[経路別画質比較と公開前QA](PHASE_9_HANDOFF.md)を継続する。

## 確認する順序

ファイル → 作品管理 → ページで作品を複製・整理。掲載順で画像と文章を並べ、掲載先で色や間隔を選ぶ。プレビューで端末幅と注意箇所を確認し、出力で画像やガイドを生成する。掲載自体は手動。作品画像・スクリーンショットの外部送信、投稿、アカウント連携はない。

[画面と設計](PHASE_8_DESIGN.md) ・ [掲載と分割](PHASE_8_PUBLICATION.md) ・ [保存と出力](PHASE_8_STORAGE_EXPORT.md) ・ [実描画](../evidence/phase8/output/) ・ [次回QA候補](PHASE_9_HANDOFF.md)

## 履歴と容量

- 開発は [承認タグ](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-7-approved) から [feature/phase-8-publication-storage-export](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-8-publication-storage-export) を作成。[実装 a5ebb63](https://github.com/nyuriwossan/story-showcase-studio/commit/a5ebb638de4fe196944a0d2743363cc9bdd02a60)。
- [配信 2f306dd](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/2f306dd4b5cd1a59b642b3c93445ce5259ecb7fa) は 52c338e の子。gh-pagesのphase-8/内に143ファイル追加。旧版の変更・削除なし。[実バイト照合142件](../evidence/phase8/pages/files.json)は .nojekyll を除く。配信後の[Chromium操作](../evidence/phase8/live/)も確認。
- [GitHub Pages公式制約](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)では公開サイト1GB、ソースリポジトリ推奨1GB、月間帯域100GBと通常の毎時10ビルドはソフト制限。旧476,301,515＋新156,929,398＝633,230,913バイト。単一最大15,230,032バイト。旧URL保全とオフライン利用を優先して静的資産は各版で完結させ、同一のGitオブジェクトだけを共有した。フォントは必要時のみ取得。
- 専用スコープにアプリシェルをキャッシュ。標準書体は取得後v8 IndexedDBに保存。旧DB・他のキャッシュに対する一括削除なし。実機PWAの確認は未実施。
- 承認処理の変更はAGENTS.mdとdocs内のMarkdownのみ。実装、配信物、保存領域は不変。Phase 9はブランチ未作成・未着手。main統合と本番公開は行っていない。
