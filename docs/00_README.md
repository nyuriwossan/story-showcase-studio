# 作品紹介画像工房 — Story Showcase Studio
仕様パッケージ v1.0 / 2026-12-15

## Codexへの最初の渡し方
このZIPを展開し、全14ファイルを同時に参照可能にする。最初の依頼は `13_PHASE_0_IMPLEMENTATION_PROMPT.md` の内容のみ。Phase 0の成果物をレビューするまではPhase 1以降に進まない。仕様書は完成版の要求であり、Phase 0で全機能を作る指示ではない。

- 正式名称：作品紹介画像工房 — Story Showcase Studio
- リポジトリ名：`story-showcase-studio`（新規、既存工房とは独立）
- 実装担当：Codex。企画・仕様・レビュー：ChatGPTと友里。実機評価：友里。
- 完全無料、アカウントなし、外部生成AI APIなし、端末内処理、GitHub Pages、iPhone Safari最優先。
- UIでは「AIチャット掲載」「AIチャット背景同化」等の汎用名称を使用。ZETAは掲載先プロファイルの一つとして残す。公式連携や提携を意味しない。
- 血飛沫はダーク・ホラーカテゴリの収録対象（100種類の内数）。

## 読む順序
| ファイル | 役割 |
|---|---|
| 01_MASTER_SPECIFICATION.md | 全10STEPの採用仕様・要求ID・完成条件 |
| 02_UI_UX_SPECIFICATION.md | 編集・操作・レスポンシブUI |
| 03_DATA_MODEL.md | データ構造・参照・連動・履歴 |
| 04_RENDERING_ENGINE.md | 画像加工・合成・描画・負荷 |
| 05_EFFECT_CATALOG.md | 100エフェクト・設定・組み合わせ |
| 06_DECORATION_CATALOG.md | 装飾素材候補180件・図形・装飾セット |
| 07_FONT_TYPOGRAPHY.md | フォント・日本語組版・文字装飾 |
| 08_TEMPLATE_THEME_CATALOG.md | テーマ・レイアウト・作品構成 |
| 09_STORAGE_EXPORT.md | 保存・バックアップ・出力・PWA |
| 10_AI_CHAT_PUBLICATION.md | AIチャット掲載・ZETA個別プロファイル |
| 11_DEVELOPMENT_ROADMAP.md | Phase 0〜9・ブランチ・成果物 |
| 12_TEST_ACCEPTANCE_CRITERIA.md | 受入試験・リリース条件 |
| 13_PHASE_0_IMPLEMENTATION_PROMPT.md | 初回のCodex実装指示 |

## 仕様の読み方
01のREQ番号を追跡の正本とする。詳細文書は補完仕様。衝突・実現困難・変更が必要な箇所は報告し、無断で削除しない。数値は明記した収録目標・初期値候補・試験条件を区別する。候補名の追加は目標数を具体化するための設計補足であり、実装済み資産ではない。

## 未検証事項
ZETAの背景色候補 #151516、本文色等、掲載幅・最大画像枚数（従来の想定10枚）、圧縮・透過PNG・画像間隔は実機確認前の仮値。特定サービスの現行仕様を保証しない。ライブラリ選定、Safariの描画上限・メモリ・保存容量、フォントライセンスはPhase 0以降に実測・確認する。AI背景除去、GIF/動画出力、SVG出力は将来拡張。今回のパッケージは設計資料であり、コードや実機試験結果ではない。
