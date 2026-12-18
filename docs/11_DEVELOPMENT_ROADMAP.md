# 開発ロードマップ — Phase 0〜9

**Phase 6B正式承認**　[両端末8項目合格](PHASE_6B_QUICK_CHECK.md)。phase-6b-approved。6Cのみ許可。Phase 6全体は未承認。

**Phase 6A正式承認**　[実機6項目合格](PHASE_6A_QUICK_CHECK.md)。承認タグ phase-6a-approved。6Bのみ許可。Phase 6全体は未承認。

## Phase 6の分割

各工程でレビューと実機確認を行い、個別の許可後に次へ進む。Phase 6正式承認タグは全工程と利用者承認後のみ。

|工程|対象|判定|
|---|---|---|
|6A|13カテゴリ100効果、20セット以上、描画・範囲指定|[正式承認](PHASE_6A_QUICK_CHECK.md)|
|6B|12カテゴリ150装飾以上、30セット以上、描画品質、試し表示・片手操作|[180点・30組を正式承認](PHASE_6B_REPORT.md)|
|6C|日本語・欧文各30書体以上、30スタイル以上、ライセンス・読込性能・組版と全体統合回帰|[30＋30書体・30スタイル、レビュー待ち](PHASE_6C_REPORT.md)|

## 現在の判定

6B正式承認。6Cは実機確認とレビュー待ち。Phase 6全体の承認と7以降への進行は保留。

## 6A承認時点

Phase 0〜5正式承認。Phase 5の[実機6項目](PHASE_5_QUICK_CHECK.md)は合格。Phase 6A正式承認。Phase 6Bのみ着手許可。Phase 6承認タグ、main統合、本番公開は禁止。[装飾の残数](PHASE_6_HANDOFF.md)と[効果の引き継ぎ](PHASE_6_EFFECTS_HANDOFF.md)を維持する。

## 以下はPhase 4承認までの履歴

**Phase 4正式承認。** 利用者によるiPhone 16e・Windows PCの実機確認は各3項目、計6項目が満足・合格。[評価記録](PHASE_4_QUICK_CHECK.md)。対象は開発6cb0ff60dc532c4eb8cd80da818ef68bf883ae3b、配信44ad98a708b82039e707b286ce7014420b698d4cの提出範囲。14素材・4組を承認。残り86素材・16組以上はPhase 6へ維持。未実施の個別試験、実機の厳密な画素比較・保存経路別比較・大容量画像のメモリ限界は後続QA。Phase 5のみ進行許可。

## 以下はPhase 4提出時点までの記録

## 現在のゲート

Phase 0〜3正式承認。Phase 4は[提出範囲](PHASE_4_REPORT.md)の技術レビューとiPhone・Windows PCの実機確認待ち。次工程は未承認。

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
