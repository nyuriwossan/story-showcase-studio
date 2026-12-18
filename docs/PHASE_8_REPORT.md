# Phase 8 検証版　作品管理・掲載・出力

**未承認。** [専用ステージング](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-8/) ・ [6項目の確認票](PHASE_8_QUICK_CHECK.md) ・ [自動試験と制約](PHASE_8_TESTS.md)

## 確認する順序

ファイル → 作品管理 → ページで作品を複製・整理。掲載順で画像と文章を並べ、掲載先で色や間隔を選ぶ。プレビューで端末幅と注意箇所を確認し、出力で画像やガイドを生成する。掲載自体は手動。作品画像・スクリーンショットの外部送信、投稿、アカウント連携はない。

[画面と設計](PHASE_8_DESIGN.md) ・ [掲載と分割](PHASE_8_PUBLICATION.md) ・ [保存と出力](PHASE_8_STORAGE_EXPORT.md) ・ [実描画](../evidence/phase8/output/) ・ [次回QA候補](PHASE_9_HANDOFF.md)

## 履歴と容量

- 開発は [承認タグ](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-7-approved) から [feature/phase-8-publication-storage-export](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-8-publication-storage-export) を作成。[実装 a5ebb63](https://github.com/nyuriwossan/story-showcase-studio/commit/a5ebb638de4fe196944a0d2743363cc9bdd02a60)。
- [配信 2f306dd](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/2f306dd4b5cd1a59b642b3c93445ce5259ecb7fa) は 52c338e の子。gh-pagesのphase-8/内に143ファイル追加。旧版の変更・削除なし。[実バイト照合142件](../evidence/phase8/pages/files.json)は .nojekyll を除く。配信後の[Chromium操作](../evidence/phase8/live/)も確認。
- [GitHub Pages公式制約](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)では公開サイト1GB、ソースリポジトリ推奨1GB、月間帯域100GBと通常の毎時10ビルドはソフト制限。旧476,301,515＋新156,929,398＝633,230,913バイト。単一最大15,230,032バイト。旧URL保全とオフライン利用を優先して静的資産は各版で完結させ、同一のGitオブジェクトだけを共有した。フォントは必要時のみ取得。
- 専用スコープにアプリシェルをキャッシュ。標準書体は取得後v8 IndexedDBに保存。旧DB・他のキャッシュに対する一括削除なし。実機PWAの確認は未実施。
- main統合、承認タグ作成、本番公開、Phase 9実装は行っていない。
