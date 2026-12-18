# Phase 6Cへの申し送り

## Phase 6C　検証版提出・承認待ち

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6c/) ｜ [実装報告](PHASE_6C_REPORT.md) ｜ [60書体・権利台帳](PHASE_6C_FONTS.md) ｜ [30スタイル](PHASE_6C_STYLES.md) ｜ [自動試験](PHASE_6C_TESTS.md) ｜ [実機票](PHASE_6C_QUICK_CHECK.md)

承認タグ phase-6b-approved（623ddd0）から feature/phase-6c-fonts-styles を作成。Project v6を維持し、保存先をv6cに分離した。既存184件を維持し、UX6C-01・02を別記。次は利用者による実機確認とレビュー。6C・Phase 6全体は未承認。承認タグ追加、Phase 7以降への着手、main統合、本番公開、既存工房とPhase 0〜6Bの変更は禁止。[次工程への申し送り](PHASE_7_HANDOFF.md)は記録のみ。

## 以下は以前の判断と引き継ぎ

**Phase 6B正式承認**　[両端末8項目合格](PHASE_6B_QUICK_CHECK.md)。phase-6b-approved。6Cのみ許可。Phase 6全体は未承認。

**承認により6C着手可**。以下は承認前の申し送り。Phase 6Bは[提出報告](PHASE_6B_REPORT.md)と[利用者の実機確認](PHASE_6B_QUICK_CHECK.md)をレビューし、正式承認と次工程の指示を待つ。開始タグ、作業ブランチ、URLは未指定。Phase 6全体の承認・タグ・main統合・本番公開は行っていない。

将来の対象は日本語と欧文の各30書体以上、文字スタイル30種以上、再配布条件と読み込み性能、日本語組版、Phase 6全体の統合回帰。文書07、S05、[6B試験](PHASE_6B_TESTS.md)を確認する。カードの行数変化、紋章文字、フォント読込後の再組版、枠とマスクの追従、ZIP復元と試し表示の分離を維持する。

現状はProject v6、検証版の保存領域はv6b。既存の承認環境を上書きしない。新しい環境への移行は作品ZIPを使う。確定182件と追加2件を分ける。実機での厳密な画素比較・保存経路別比較・大容量画像のメモリ限界は未確認として継続する。
