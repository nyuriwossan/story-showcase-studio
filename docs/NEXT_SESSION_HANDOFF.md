# 次回の引き継ぎ

**[v1.0.0 本番先行公開・配信後試験](V1_0_0_RELEASE.md)**　2026年12月20日、main統合と本番配信を完了。実機3項目は未確認。

**v1.0.0 本番先行公開を利用者が許可。** 2026年12月20日（日本時間）。機能・実用面合格、追加修正版のChatGPTレビュー完了。従来の公開保留を解除し、main統合と本番配信を許可。[ホーム画面、機内モード、透過PNGの数値比較](PHASE_9_QUICK_CHECK.md)は公開後の利用者確認まで未確認。Phase 9全件の正式承認は行っていない。

[本番](https://nyuriwossan.github.io/story-showcase-studio/) ｜ [正式原本の検証版 f6a3ab7](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/f6a3ab7900acdc57e88866724dd24145658def23) ｜ [検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/) ｜ [透過PNG自動比較](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/final.html) ｜ [実装 4dc1f8a](https://github.com/nyuriwossan/story-showcase-studio/commit/4dc1f8a323a163436715849b71a7bebac1ebec09) ｜ [配信 725add5](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/725add5e133eab250aef5c13239822c286fe5e26)

[実機記録・3項目](PHASE_9_QUICK_CHECK.md) ｜ [報告](PHASE_9_REPORT.md) ｜ [監査212件](PHASE_9_AUDIT.md) ｜ [制約と今後の候補](PHASE_9_BLOCKERS.md) ｜ [公開手順](RELEASE_CHECKLIST.md)

正式承認済みはPhase 0〜8のみ。次回は main、feature/phase-9-quality-release と両リポジトリの gh-pages の最新リモート・親履歴を確認し、[作業規約](../AGENTS.md)を読む。main、旧承認環境、他の工房を変更しない。明示指示なく追加配信・承認タグ作成・統合・本番公開を行わない。

- [追加修正版 f504e89](https://github.com/nyuriwossan/story-showcase-studio/commit/f504e894a84e648e89dd23e57eb44690e68cb295)、[前回配信 61b9f38](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/61b9f3870e5520b834572c3a91992691398689a0)は旧基点。今回は開発39dc7ff、検証版725add5から更新。ロールバックは[手順](RELEASE_CHECKLIST.md)を参照。
- 利用者提供の Story_Showcase_Studio_Icon_Original.zip から正式原本（1254×1254）を無加工で保存。同梱の SHA256SUMS.txt と一致。SHA-256 `99c83e6175ff2ea7f8a9472ea553750f9d58221b6dcfe744724b6ebb210d42bb`。全6サイズを原本から作り直し、再現版を置換。
- 10件の制約付き受入を未決に戻さない。既存の不足部分を実装完了扱いにしない。S09-26は実機待ち。S10-15は先行公開許可、最終受入待ち。透過PNGの実機数値は未提出。判定はα最大差0・乗算済み各色最大差2以下を維持。端末の未測定値をLinuxで補完しない。
- 検証版の作品と書体はstaging:v9、本番候補はrelease:v9。既存領域を消去せず作品ZIPで別作品として移行。本番のURLは上記参照。SNSへの告知は行わない。
- [旧引き継ぎ全文](https://github.com/nyuriwossan/story-showcase-studio/blob/f504e894a84e648e89dd23e57eb44690e68cb295/docs/NEXT_SESSION_HANDOFF.md)・[試験記録](PHASE_9_TESTS.md)
