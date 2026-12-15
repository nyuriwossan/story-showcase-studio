# 次のCodexセッションへの引き継ぎ

Phase 2正式承認済み。155cee2に承認・仕様文書だけを加えた phase-2-approved から feature/phase-3-typography を作成。Phase 3のみ実装・試験・phase-3/ 配信後、レビューと実機評価を待つ。旧版のDBと配信を維持。[状況](PROJECT_STATUS.md)のQA残件を継続。[07](07_FONT_TYPOGRAPHY.md)、[09](09_STORAGE_EXPORT.md)、[12](12_TEST_ACCEPTANCE_CRITERIA.md)、[台帳](PHASE_3_HANDOFF.md)必読。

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
