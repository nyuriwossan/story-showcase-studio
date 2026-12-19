# Phase 9　公開前QAと検証版提出報告

**判定は保留です。** [検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/) ｜ [画質比較](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/) ｜ [実機確認票](PHASE_9_QUICK_CHECK.md) ｜ [判断が必要な項目](PHASE_9_BLOCKERS.md)

## 履歴と対象

[Phase 8最終提出 2fa033c](https://github.com/nyuriwossan/story-showcase-studio/commit/2fa033c5ebc40b084cc04de7357d1262ac3649ba) が [phase-8-approved の指す承認コミット 76a5d4e](https://github.com/nyuriwossan/story-showcase-studio/commit/76a5d4ed377267d7c9fb9790c2c3a74756e7a95c) の直接の親。承認差分は文書で、[承認記録](PHASE_8_REPORT.md)と[実機票](PHASE_8_QUICK_CHECK.md)に一致。指定資料、[正式資料一覧](00_README.md)、[引き継ぎ時点](PHASE_9_HANDOFF.md)を照合。承認タグから [feature/phase-9-quality-release](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-9-quality-release) を開始した。

- [実装 4ce62ff28ff01f4ca87151ec7c8e056c4a129d3b](https://github.com/nyuriwossan/story-showcase-studio/commit/4ce62ff28ff01f4ca87151ec7c8e056c4a129d3b) が配信ソース。以降は試験・証跡・文書のみ。
- [回帰記録 fbcbcba430c9278a3cc38822970a9652bdf8c914](https://github.com/nyuriwossan/story-showcase-studio/commit/fbcbcba430c9278a3cc38822970a9652bdf8c914) と本報告に付属する追加負荷・画素測定は[試験記録](PHASE_9_TESTS.md)参照。
- [検証用 gh-pages b6ead5c66c21620e3ce270b3e8427cccd641e91a](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/b6ead5c66c21620e3ce270b3e8427cccd641e91a) は 2f306dd4b5cd1a59b642b3c93445ce5259ecb7fa の直後。追加のみ147件。Phase 0〜8、他工房、承認タグ、main、本番には変更なし。

## 操作とデータの変更

|要求|実装・確認先|判断と境界|
|---|---|---|
|UX9-01|[共通スポイト](../src/editor/Sampler.tsx)・[操作画面](../evidence/phase9/live/chromium-pick.png)|新規制作、背景、文字、図形、装飾、効果、掲載設定の色欄から起動。取得画像、拡大、近傍平均、適用先を確認し明示適用。履歴は端末に直近8色。画像を外部へ送信しない|
|UX9-02|[操作パネル](../src/editor/Panels.tsx)・[端末設定](../src/editor/start.tsx)|プロパティ末尾を選択。初期OFF。上部常設を解消。詳細編集、リセット、主要操作、下部ナビと利き手を維持。完成CanvasとUndoの状態を切替前後で検査|
|UX9-03|[ファイル画面](../src/editor/Dialogs.tsx)・[画面例](../evidence/phase9/live/chromium-files.png)|「データ保存」「データ入力・読み込み」に各3操作。完成画像を別導線にし、形式名は補足。JSONの原本除外、持込書体の再導入、手動保存版の更新を明記|
|UX9-04|[掲載設定](../src/editor/design/Destination.tsx)・[新規作成](../src/editor/design/Workshop.tsx)・[画面例](../evidence/phase9/live/chromium-new.png)|自由制作・掲載先向け・テンプレートを選択。比率と自由寸法、背景、本文と見出しの和文書体・サイズ・行間・色、アクセントを指定。設定をプロファイルとして再利用。適用前後を比較し、確定後も編集可|

掲載先選択は作品共通。既存作品の実画像へ反映する際は対象ページと件数を確認し、背景固定・配色固定・書体固定を尊重。ロック、個別化、固定、未配置、グループ内を避けて文字の基本設定を更新。役割なしは本文扱い。画像・本文・個別装飾は保持。既存の装飾を一律にアクセント色へ変更しない。背景を変更する場合は対象が不透明になる。掲載先の表示確認だけなら制作設定は適用しない。

[ZETAの背景 #151516](10_AI_CHAT_PUBLICATION.md) は利用者による測定例。ほかの配色・書体・組版は未確認の候補。制限値を推定で固定せず、[背景用](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/zeta.png)・[透過用](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/alpha.png)の試験画像を用意。アカウント操作・投稿は未実施。

残課題のうち背景レイヤー、回転枠内の背後を白黒にするフィルター、[互換設定の選択コピー](../src/editor/Appearance.tsx)、手動版の復元先、容量の事前検査、未取得書体の案内も修正。原本利用、非破壊編集、描画方式を維持。自動シャープやAI補完なし。

## 収録・配信後の照合

[素材検査](../evidence/phase9/assets.json)でエフェクト100・20セット、装飾180・30セット、図形21、和文30・欧文30、文字スタイル30、テーマ43、配置98、構成10を維持。全60書体で原本と許諾文のハッシュ、代表字形のアウトラインを確認。参照・描画検査で欠落を検出せず。全組合せの美観や第三者の権利の最終判断は別途必要。[素材・ライセンス一覧](LICENSES.md)

[GitHub Pages公式制約](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)を追加前に確認。ソースリポジトリ推奨1 GB、公開サイト上限1 GB、ソフト上限は月100 GBの転送量と毎時10ビルド。配信対象のGitツリー上のファイル合計で **633,230,913 + 158,491,106 = 791,722,019 バイト**。最大単一ファイル15,230,032バイト。履歴込みリポジトリサイズや実転送量とは別の値。次の配信前にも再計算し、旧版を自動削除しない。

[Pages実行](https://github.com/nyuriwossan/story-showcase-studio-staging-/actions/runs/50446925794)成功後、2026-12-19 05:07 UTCに .nojekyll を除く **146/146** をHTTPSで取得、配信ビルドとバイト一致。[SHA-256一覧](../evidence/phase9/pages/files.json)・[配信先3環境の確認](../evidence/phase9/live/)。マニフェストは名称「作品紹介画像工房 · Phase 9」、standalone、相対開始位置・スコープ、192/512 PNG・SVG。保存は[専用v9の名前空間](NEXT_SESSION_HANDOFF.md)。SWは phase-9/ 配下のみ。更新試験では他のキャッシュを保持。サイト全体の容量や消去操作は同一オリジンで共有され得る。

## 正式公開の扱い

[監査表](PHASE_9_AUDIT.md)の198件は、確定182件、既存追加12件、新規4件。実装確認168件、構成確認12件、部分実装12件、検証待ち5件、将来拡張1件。実装確認は受入承認を意味しない。制約の中に未実装の操作を含む。利用者の[個別判断](PHASE_9_BLOCKERS.md)と[実機確認](PHASE_9_QUICK_CHECK.md)、ChatGPTの最終レビューが必要。標準CanvasのPNG変換は全48条件で従来基準内。WebKitで比較用の別面を読み取り優先にすると、透過拡大の再描画で基準超過を記録した。[画質の追加診断](PHASE_9_TESTS.md)を継続し、iPhoneのぼやけは原因未確定。Windows・iPhoneとZETAの実測は引き続き未実施。

[はじめ方](../README.md)・[操作、保存、移行、プライバシー](GUIDE.md)・[変更履歴](../CHANGELOG.md)・[公開条件と更新・復旧手順](RELEASE_CHECKLIST.md)・[開発状況](PROJECT_STATUS.md)・[次のセッション](NEXT_SESSION_HANDOFF.md)。この提出で停止し、Phase 9の自己承認・承認タグ作成・全工程の承認・統合・本番公開は行わない。
