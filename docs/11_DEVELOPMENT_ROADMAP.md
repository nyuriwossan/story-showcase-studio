# 開発ロードマップ — Phase 0〜9

**Phase 8 検証版提出・未承認**　Phase 7まで正式承認済み。S08・S09と追加UX8-01〜04の実装範囲は[要求表](REQUIREMENTS_TRACEABILITY.md)、[設計](PHASE_8_DESIGN.md)、[掲載](PHASE_8_PUBLICATION.md)、[保存・出力](PHASE_8_STORAGE_EXPORT.md)、[試験](PHASE_8_TESTS.md)を参照。以下の旧版の進行判定は当時の記録。

## 現在の判定　Phase 0〜7正式承認済み

[Phase 7承認記録](PHASE_7_REPORT.md) ・ [phase-7-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-7-approved) ・ [実機確認](PHASE_7_QUICK_CHECK.md) ・ [190件の要求表](REQUIREMENTS_TRACEABILITY.md)

43テーマ、98レイアウト、10構成と新規作品作成UIを承認。利用者が両端末での確認、テンプレート内画像の位置・倍率調整、Windows PC保存画質の追加確認を完了。Phase 7の必須修正なし。

## 次工程　Phase 8は未着手

新規Codexチャットで利用者の開始指示を待つ。[再開手順](NEXT_SESSION_HANDOFF.md)と[申し送り](PHASE_8_HANDOFF.md)を参照。直接操作の優先、内部パラメータの初期非表示と共通設定、数値調整の維持を別記した。実機での保存経路別画質と大容量時の検証はPhase 9の公開前QAで扱う。

## Phase 6の承認実績

|工程|承認した実装範囲|iPhone 16e|Windows PC|合計|
|---|---|---:|---:|---:|
|[6A](PHASE_6A_QUICK_CHECK.md)|エフェクト100種類・20セット、範囲指定と描画改善|3/3|3/3|6/6|
|[6B](PHASE_6B_QUICK_CHECK.md)|装飾180種類・30セット、基本図形21種類、素材の連続比較、モバイル片手操作|4/4|4/4|8/8|
|[6C](PHASE_6C_QUICK_CHECK.md)|日本語30書体・欧文30書体、文字スタイル30種類、書体・文字スタイルの連続比較、下部パネル開閉|4/4|4/4|8/8|
|Phase 6|利用者の実機確認|11/11|11/11|22/22|

## 過去の判定と当初計画

Phase 0〜6の工程途中の判定は[11_DEVELOPMENT_ROADMAP の提出時点の記録](https://github.com/nyuriwossan/story-showcase-studio/blob/88021b5afd992ec5c517abb5cff208d9e7f5d198/docs/11_DEVELOPMENT_ROADMAP.md)を参照。以下は技術候補と当初の完了条件。承認済みの実数は冒頭を参照。

## 技術選定
基本：TypeScript、React、Vite、GitHub Pages。第一候補Konva/react-konva、比較Fabric.js／必要に応じCanvas 2D等。独自ドメインモデル。Zustand（状態）、Dexie（IndexedDB）、Zod（検証）、fflate（ZIP）、FontFace API、Web Workers、Service Worker、Vitest、Playwright、GitHub Actionsを候補とする。ライブラリ版・ライセンス・互換性は実装時に確認してロックファイルへ記録する。Phase 0で描画方式を比較し結果に基づき採用。無断で有料SDKや有料APIに依存しない。

## 実装順序・ゲート
| Phase | 主担当領域 | 完了条件（次段階へのゲート） |
|---:|---|---|
| 0 | 技術検証 | 描画方式比較、マスク・合成・日本語組版・出力・保存・タッチの試作と実測。採用／代替案、未検証明示。レビュー承認 |
| 1 | 編集・保存基盤 | ドメイン型、スキーマ、キャンバス、8種レイヤーの基本構造、基本操作、履歴、IndexedDB、単純画像出力・保存復元・ZIP往復の基礎 |
| 2 | 画像編集 | 非破壊画像、18+マスク、フェード、加工、合成、透過、差替、12+レイアウト、元画像出力 |
| 3 | 文字 | 日本語／欧文、フォント読み込み、縦書き、ルビ、禁則、部分装飾、Markdown、文字装飾・背面・特殊配置、出力一致 |
| 4 | 効果 | 共通描画方式、12配置、範囲・除外、フェード、シード固定、持ち込み粒子、複数効果、プリセット、血飛沫 |
| 5 | 図形・装飾 | 図形、伸縮枠、罫線、コーナー、紋章、背景模様、会話、連動、自作・安全SVG |
| 6 | 素材拡充 | 効果100、装飾150+、日欧各30+フォント、効果セット20+、装飾セット30+、文字スタイル30+、カタログ検証・ライセンス |
| 7 | テーマ・テンプレ | 40+テーマ、80+レイアウト、10+構成、かんたん作成、固定・連動・部分適用・内容保持・共有 |
| 8 | 作品管理・掲載・出力 | 複数ページ、AIチャット掲載、分割、連続装飾、チェック、差分・部分・一括出力、全バックアップ、版・ライブラリ |
| 9 | 品質保証・正式公開 | 全要求IDの受入、Safari実機、ZETA掲載実機、PWA、性能、回帰、ガイド、ライセンス、ユーザー承認 |

Phase 1から保存・出力の最低限を試験し、Phase 8まで放置しない。素材制作は対応エンジンのスキーマが安定後に並行可能。フェーズを跨いで基盤を壊す変更は回帰試験と移行策を先に用意。フェーズ完了はCodexの自己申告だけで確定せず、レビュー結果を記録する。将来拡張はAI背景除去・GIF/動画・SVG出力。現行完成仕様から無断で項目を移動しない。

## リポジトリ・デプロイ
`story-showcase-studio` 新規。main=正式版、develop=統合、feature/*=フェーズ／機能、fix/*=修正。ステージングは別公開先・DB・キー・キャッシュ・SWスコープ。GitHub Actionsで lint/typecheck/unit/build/e2e 等を実施。Vite base・アセットパス・ルーティングをGitHub Pagesサブパスで検証。mainへのマージ・本番公開は別途承認。ステージング公開も明示承認後。既存工房や別リポジトリを変更しない。リポジトリが未作成ならローカルで構築し、リモート作成権限の有無を報告。

推奨構成：
```
public/{fonts,assets,icons,licenses}/
src/{app,components,editor,layout,project,storage,library,import,export,publication,workers,types,utils}/
src/renderer/{typography,images,effects,decorations,compositing}/
src/data/{effects,decorations,fonts,templates,themes}/
tests/{unit,integration,e2e,visual,fixtures}/
docs/
.github/workflows/
README.md
CHANGELOG.md
package.json
```
調整可。ただしUI、ドメイン、保存、描画、素材定義の責務分離必須。

## 各Phase提出物
ソース、コミット・差分、実装報告、実行コマンドと実結果（失敗含む）、仕様対応表（要求ID、状態、根拠、試験、残課題）、既知の問題、レビュー用プレビュー／ローカル起動手順、実機チェックリスト。状態は実装済み・部分実装・未実装・検証待ち・不合格を区別。未実施試験を合格としない。確認用画像は実際に生成したもの。レビュー前に次Phaseへ進まない。

## 禁止事項
ダミーボタン、無断仕様削除、素材水増し、結果捏造、エラー握り潰し、旧データ破棄、巨大単一ファイル、無断有料依存、無許諾素材、無断本番公開、他工房改変。技術的に困難なら再現手順・原因仮説・代替案・影響範囲を報告。
