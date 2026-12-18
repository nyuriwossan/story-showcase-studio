# 次のCodexセッションへの引き継ぎ

## Phase 6C　検証版提出・承認待ち

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6c/) ｜ [実装報告](PHASE_6C_REPORT.md) ｜ [60書体・権利台帳](PHASE_6C_FONTS.md) ｜ [30スタイル](PHASE_6C_STYLES.md) ｜ [自動試験](PHASE_6C_TESTS.md) ｜ [実機票](PHASE_6C_QUICK_CHECK.md)

承認タグ phase-6b-approved（623ddd0）から feature/phase-6c-fonts-styles を作成。Project v6を維持し、保存先をv6cに分離した。既存184件を維持し、UX6C-01・02を別記。次は利用者による実機確認とレビュー。6C・Phase 6全体は未承認。承認タグ追加、Phase 7以降への着手、main統合、本番公開、既存工房とPhase 0〜6Bの変更は禁止。[次工程への申し送り](PHASE_7_HANDOFF.md)は記録のみ。

## 以下は以前の判断と引き継ぎ

**Phase 6B正式承認**　[両端末8項目合格](PHASE_6B_QUICK_CHECK.md)。phase-6b-approved。6Cのみ許可。Phase 6全体は未承認。

## Phase 6B　正式承認

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6b/) ｜ [実装報告](PHASE_6B_REPORT.md) ｜ [装飾180点と30組](PHASE_6B_CATALOG.md) ｜ [試験](PHASE_6B_TESTS.md) ｜ [実機確認票](PHASE_6B_QUICK_CHECK.md)

phase-6a-approved（666ab84）から feature/phase-6b-decorations-catalog に分岐。実装7e3910c、配信292eeb4。Project v6、専用保存領域v6b。追加仕様UX6B-01とUX6B-02は確定182件と別管理。Phase 6B正式承認。6Cのみ許可。7以降、Phase 6全体タグ、main統合、本番公開、既存工房や既存の検証環境の変更は禁止。[次工程の申し送り](PHASE_6C_HANDOFF.md)は未着手の範囲を示す。

## 承認済みの基点と旧記録

**Phase 6A正式承認**　[実機6項目合格](PHASE_6A_QUICK_CHECK.md)。承認タグ phase-6a-approved。6Bのみ許可。Phase 6全体は未承認。

## Phase 6A　正式承認

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6a/) ｜ [報告と制約](PHASE_6A_REPORT.md) ｜ [100素材・20セット・権利](PHASE_6A_CATALOG.md) ｜ [試験](PHASE_6A_TESTS.md) ｜ [実機票](PHASE_6A_QUICK_CHECK.md) ｜ [6B申し送り](PHASE_6B_HANDOFF.md)

phase-5-approved（0bd217c）→ feature/phase-6a-effects-catalog（実装43cad8d、配信f599ab2）。Project v6。両端末6項目合格。6Bのみ許可。

## 以下は以前の記録


## Phase 5　正式承認済み

利用者がiPhone 16e・Windows PCで各3項目、計6項目の合格を確認し、Phase 5を正式承認した。 承認タグは[phase-5-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-5-approved)。

[Phase 5承認版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-5/) ｜ [報告](PHASE_5_REPORT.md) ｜ [実描画と台帳](PHASE_5_MATERIALS.md) ｜ [試験](PHASE_5_TEST_RESULTS.md) ｜ [制約](PHASE_5_LIMITATIONS.md) ｜ [確認票](PHASE_5_QUICK_CHECK.md)

[phase-4-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-4-approved)（3e63b0f）から [feature/phase-5-decorations](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-5-decorations) に分岐。実装56e435c、最終提出7ef1b95、配信40795f7。Project v5、図形21種、装飾12カテゴリ26点、4組。確定182件を維持。装飾追加は「追加」→「図形・装飾を追加」から行う。

## 新規チャットでの再開手順

AGENTS.md、PROJECT_STATUS.md、[182要求対応表](REQUIREMENTS_TRACEABILITY.md)、[ロードマップ](11_DEVELOPMENT_ROADMAP.md)、[装飾](PHASE_6_HANDOFF.md)と[効果](PHASE_6_EFFECTS_HANDOFF.md)の申し送りを確認する。再開時は最新の許可範囲と作業ブランチ、GitHub上の承認タグと承認ブランチの履歴を照合する。mainを基点と決めつけない。Phase 0〜5の配信先と保存領域を保全する。

保存領域は分離済み。旧版作品はZIPで新規移行する。修正時はリモートの提出ブランチと配信履歴を再照合し、[再現手順](PHASE_5_TEST_RESULTS.md)を使う。過去の「次へ進む」記録を現在の許可に読み替えない。

Phase 6A正式承認。Phase 6Bのみ着手許可。Phase 6承認タグ、main統合、本番公開は禁止。 [残数と未解決事項](PHASE_6_HANDOFF.md)を維持する。実機の厳密な画素比較・保存経路別比較・大容量画像のメモリ限界は後続QAに残す。

## Phase 4承認時点の記録

**Phase 4正式承認。** 利用者によるiPhone 16e・Windows PCの実機確認は各3項目、計6項目が満足・合格。[評価記録](PHASE_4_QUICK_CHECK.md)。対象は開発6cb0ff60dc532c4eb8cd80da818ef68bf883ae3b、配信44ad98a708b82039e707b286ce7014420b698d4cの提出範囲。14素材・4組を承認。残り86素材・16組以上はPhase 6へ維持。未実施の個別試験、実機の厳密な画素比較・保存経路別比較・大容量画像のメモリ限界は後続QA。Phase 5のみ進行許可。

## 以下はPhase 4提出時点までの記録

**Phase 4 検証版提出。正式承認・次工程は保留。** [ステージング](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-4/) ｜ [実装報告](PHASE_4_REPORT.md) ｜ [作例](PHASE_4_MATERIALS.md) ｜ [試験・再現手順](PHASE_4_TEST_RESULTS.md) ｜ [制約](PHASE_4_LIMITATIONS.md) ｜ [実機票](PHASE_4_QUICK_CHECK.md)

[feature/phase-4-effects](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-4-effects) の基点は phase-3-approved（77a244d）。実装 d375f50、配信 44ad98a。Project v4、独立した保存領域、7描画方式、12配置、14素材・4組。182要求のID・本文・順序は維持。Phase 3の実機8項目は正式承認済み。Phase 4は両端末とも合格。

次は利用者のiPhone 16eとWindows PCの確認と技術レビューを待つ。明示的な承認前に承認タグを作らない。Phase 5以降に着手しない。旧版・既存工房・main・本番を変更しない。実機の数値比較、保存経路別の評価、大容量画像のメモリ限界は後続QA。

## Phase 3承認時点の履歴

**Phase 3正式承認。利用者の再確認で8項目合格。Phase 4のみ着手許可。** [評価の内訳](PHASE_3_QUICK_CHECK.md)。開発da637174126c6bf9be171701fc13bd801b36cc53、配信acc16e0eda1518a223d48c7b107bb84cbd859e3e。実機未確認の個別機能、画素値、保存経路別比較、大容量画像のメモリ限界は後続QA。承認記録のみで実装・配信は不変。

## 以下は承認前の履歴

**Phase 3 追加修正提出・正式承認保留。iPhone 16e再確認待ち。** [修正報告](PHASE_3_REVISION.md) ｜ [試験と証跡](PHASE_3_REVISION_TESTS.md) ｜ [再確認3項目](PHASE_3_QUICK_CHECK.md)

[開発ブランチ](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-3-typography) の追加修正42fc6dcと2abf7f0。最終配信[acc16e0](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/acc16e0eda1518a223d48c7b107bb84cbd859e3e)。[修正版エディター](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-3/)

初回提出2bfa289の実機評価は日本語入力・文字編集、縦書き・ルビ・装飾が「問題あり」、長押し保存の画像品質は「満足」。大幅な拡大時の挿入画像の軽いぼやけは許容範囲。実機の画素比較・保存経路別比較・メモリ限界は引き続き後続QA。

feature/phase-3-typography の最新提出履歴と [設計](PHASE_3_DESIGN.md) を確認。試験は [修正版の再現手順](PHASE_3_REVISION_TESTS.md) を優先。承認タグ作成・Phase 4・main統合・本番公開は行わず、再評価と指示を待つ。

## 以下は初回提出の記録

Phase 3提出後。**Phase 4には着手しない。** [AGENTS](../AGENTS.md)、[状況](PROJECT_STATUS.md)、[報告](PHASE_3_REPORT.md)、[実機票](PHASE_3_QUICK_CHECK.md)、[残課題](PHASE_3_LIMITATIONS.md)、[設計](PHASE_3_DESIGN.md)、[再現手順](PHASE_3_TEST_RESULTS.md)、[全182要求](REQUIREMENTS_TRACEABILITY.md)を確認。利用者の追加指示と実機評価を待つ。

作業ブランチ feature/phase-3-typography。実装6740bc8とステージングc8f6295。タグphase-2-approvedはeb2e8c4、Phase 3承認タグはない。変更は依頼範囲だけ。既定ブランチへ統合しない。再配信時は明示依頼を確認し、gh-pagesのphase-3/だけを更新。旧版はZIPで移行する。

[Phase 4への留意点](PHASE_4_HANDOFF.md)は承認後に参照。iOS保存後の定量比較・経路別比較・大容量画像限界は引き続き保留。

## 以下はPhase 2再現用の履歴（操作先と承認状況は上記を優先）

## 読む順序と作業先

1. [AGENTS.md](../AGENTS.md)、[状況とコミット](PROJECT_STATUS.md)、[今回の調査](PHASE_2_REVIEW.md)、[短縮確認票](PHASE_2_QUICK_CHECK.md)。
2. [正式仕様](01_MASTER_SPECIFICATION.md)、[全182要求の履歴](REQUIREMENTS_TRACEABILITY.md)、[Phase 0〜9](11_DEVELOPMENT_ROADMAP.md)、[データモデル](03_DATA_MODEL.md)、[描画方式](04_RENDERING_ENGINE.md)。画像関連はS04-01〜32。初回の[実装記録](PHASE_2_REPORT.md)と[テスト](PHASE_2_TEST_RESULTS.md)は旧版の情報を含む。
3. 本開発は nyuriwossan/story-showcase-studio の feature/phase-2-images。git status -sb と git log -4 --oneline で作業コピーを確認し、リモート履歴と未保存変更を守る。新規取得時は対象ブランチを指定する。検証用は nyuriwossan/story-showcase-studio-staging- の gh-pages。末尾のハイフンを保持。

## 主要な実装

|ファイル|役割・注意|
|---|---|
|src/editor/model.ts、commands.ts、studio.ts|独自Project v2、参照検査、操作、履歴、保存。新規は800×1120が既定。画像から新規作成、原寸・フィット操作あり。通常は76%枠、拡大はしない。|
|storage.ts、photo/input.ts|元ファイル、SHA-256、ヘッダーと復号後寸法、EXIF、IndexedDB・JSON・ZIP。staging:v2 のDBを維持。Phase 1のDBを直接変更しない。|
|Board.tsx、controls.ts、Panels.tsx、photo/Tools.tsx、studio.css|DPRと静止時の再描画、Konvaの操作面、スマホの下部設定。ハンドルと隣接レイヤーのタップを必ず回帰確認。|
|render.ts、photo/draw.ts、filters.ts、mask.ts|Canvas 2Dで共通描画。色調単独は出力画素格子上の局所処理。マスク・空間加工はレイヤー座標で順序を維持。|
|photo/sampling.ts、kernels.ts、settings.ts|原本から面積平均、半画素丸め対策。content.detail がtrueの強い縮小でLanczos3。既存v2は未指定。互換補間・軽量では適用しない。|
|Dialogs.tsx、photo/Info.tsx、src/Finished.tsx|解像度・縦横比・使用寸法、生成後の同一File、長押し用img。Blob URLを表示中に破棄しない。|
|quality/index.html、quality/lab.ts、staging.mjs|専用比較画面を検証ビルドに同梱。原本と無加工・明るさ・補間の比較、保存後の再読込とコピー。reference.htmlは従来の任意2ファイル比較。利用者ファイルの外部送信なし。|

## 再現手順

Node 24。npm ci、npx playwright install --with-deps chromium webkit firefox を必要に応じて実行。ブラウザー実行ファイルは CHROMIUM、WEBKIT、FIREFOX で上書き可能。試験はデータを更新するので提出済み証拠は別コピーで保護する。

- npm run unit、node tests/traceability.mjs、npm run build、npm run staging。検証配布は staging-dist のみ。開発用distは配信しない。
- 127.0.0.1:4351 で staging-dist を静的配信し EVIDENCE=evidence/review/regression npm test。3ブラウザーでE01〜13。
- 同じ親URLの4354番で old/ に前回の配信コミット814003bの phase-2/、phase-1/ に承認版、phase-2/ に新しい staging-dist の中身を置く。node tests/preview-density.mjs、node tests/review-ui.mjs、EVIDENCE=evidence/review/images node tests/images-ui.mjs。既存v2を作った同じブラウザーで更新版を開き、復元を検査する。個人の保存領域を使わない。
- Viteの開発サーバーを現在の作業コピーで4353番、修正前の d17bad7 を別作業コピーで4355番に起動する。両方とも /story-showcase-studio/ を使用。node tests/review.mjs はこの2版で行列・加工・補間を測る。子プロセスRSS計測にはLinuxのpsを使用。mkdir -p evidence/review/photo の後に EVIDENCE=evidence/review/photo/ node tests/photo.mjs で画素・合成・交換の試験。実機メモリとRSSを同一視しない。
- 配信を依頼された場合は変更対象を phase-2/ に限定し、公開内容とライセンス・試験素材を確認。ビルド完了後に EVIDENCE=evidence/review/pages node tests/check-pages.mjs と BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-2/ ENGINE=webkit node tests/review-ui.mjs を実行。後者の同一DB移行はローカルのみ。共有先はモック。

## 保留事項

iOS写真から再選択したときの形式変更、指操作、実機での大画像・連続出力の負荷を優先する。自動試験の結果から実機合格を推定しない。旧版データを書き換えず、画像は要求せず、まず出力寸法・配置・保存経路・端末上の計測値を確認。承認後も次工程の明示許可が必要。[文字組版台帳](PHASE_3_HANDOFF.md)は未着手の課題リスト。既存工房・承認済み配信・本番・mainには触れない。
