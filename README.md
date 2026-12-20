# 作品紹介画像工房 — Story Showcase Studio

**[v1.0.0・Phase 9 正式承認](docs/PHASE_9_REPORT.md)**　2026年12月20日（日本時間）。[公開ソース](https://github.com/nyuriwossan/story-showcase-studio/tree/v1.0.0) ｜ [承認記録](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-9-approved) ｜ [配信後の確認](docs/V1_0_0_RELEASE.md)

画像、文章、装飾を組み合わせ、作品紹介を画像や掲載順ガイドに書き出すブラウザー編集ツールです。無料、アカウント不要。作品の処理と保存は端末内で行います。

**[作品紹介画像工房を開く](https://nyuriwossan.github.io/story-showcase-studio/) · v1.0.0 正式版**　[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/) ｜ [実機確認結果](docs/PHASE_9_QUICK_CHECK.md) ｜ [透過PNGの自動比較](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/final.html)

## はじめての1枚

1. 初回の「テンプレートから作成」（編集中は左上の新規作成から）を選び、比率を選択します。
2. 表題・紹介文と画像を入れ、見本で切れや重なりを確認して「作成して編集」を押します。
3. 文字や画像を選んで動かします。完成プレビューで確認し「書き出し」からPNGを保存します。
4. 後から直せるよう「ファイル」→「作品ファイルを出力」で元画像入りの作品ファイルも保管してください。

[PC・スマホ操作、ZETA、移行とプライバシー](docs/GUIDE.md) ｜ [素材とライセンス](docs/LICENSES.md) ｜ [変更履歴](CHANGELOG.md) ｜ [既知の制約・将来候補](docs/PHASE_9_BLOCKERS.md)

[対応Markdown構文](docs/GUIDE.md#markdown) ｜ [最終3項目](docs/PHASE_9_QUICK_CHECK.md)

## 開発・監査

正式承認記録は phase-9-approved。公開ソースのタグは v1.0.0。Node 24系で npm ci、npm run dev。npm run build は開発確認、npm run staging は検証用静的サイトを staging-dist に生成します。本番は npm run release の release-dist/ のみ。公開操作は含みません。作品・書体は staging:v9 と release:v9 を分離します。旧作品はZIPで別作品として開いてください。サイトデータ消去や端末故障でローカル保存が失われます。

[報告](docs/PHASE_9_REPORT.md) ｜ [再現試験](docs/PHASE_9_TESTS.md) ｜ [212件の監査](docs/PHASE_9_AUDIT.md) ｜ [公開チェックリスト](docs/RELEASE_CHECKLIST.md) ｜ [状況](docs/PROJECT_STATUS.md) ｜ [次回](docs/NEXT_SESSION_HANDOFF.md)
