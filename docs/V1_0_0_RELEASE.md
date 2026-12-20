# 作品紹介画像工房 v1.0.0 公開・正式承認記録

**2026年12月20日（日本時間）　利用者がv1.0.0とPhase 9を正式承認。** 公開後の実機確認とChatGPTの最終レビューが完了した。

iPhone 16eで正式アイコン・ホーム画面起動とオフライン編集・保存・画像出力は正常。透過PNG自動比較の評価は「非常に満足」。150%・200%の実機画素差は未提出。

[実機記録](PHASE_9_QUICK_CHECK.md)に基づきS09-26を受入。S10-15の最終判断も完了。[開発完了報告](PHASE_9_REPORT.md)を参照。今回の承認では製品コード、配信物、保存領域を変更していない。本番・ステージングの再配信は行わない。

## 先行公開の履歴

同日、利用者が正式アイコンを提供し、main統合・本番先行公開・配信後の確認を許可した。SNS告知なし。

**[本番を開く](https://nyuriwossan.github.io/story-showcase-studio/)** ｜ [操作・移行ガイド](GUIDE.md) ｜ [実機確認票](PHASE_9_QUICK_CHECK.md) ｜ [受入範囲と制約](PHASE_9_BLOCKERS.md) ｜ [212要求の監査](PHASE_9_AUDIT.md)

## 公開内容

|対象|記録|
|---|---|
|本番ソース|[c5cd38a](https://github.com/nyuriwossan/story-showcase-studio/commit/c5cd38a378d4ef33362105ff29a4e790f98af1bf)。[39dc7ff](https://github.com/nyuriwossan/story-showcase-studio/commit/39dc7ffe81cbddff5265096e9a0d07b928c1bc02)の直接の子。既存のmainがなかったため、feature/phase-9-quality-releaseの先端から履歴を保ってmainを作成。既定ブランチの設定は維持|
|バージョン|[v1.0.0](https://github.com/nyuriwossan/story-showcase-studio/tree/v1.0.0) は公開ソースを示す。別の[phase-9-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-9-approved) は[7173c72](https://github.com/nyuriwossan/story-showcase-studio/commit/7173c7266920d04deae56a73700f94d3ea43d122)の子である正式承認記録を示す|
|本番配信|[faae218](https://github.com/nyuriwossan/story-showcase-studio/commit/faae21817b0d6fd4d54325273b2651980d6cecb1)・[Pages成功](https://github.com/nyuriwossan/story-showcase-studio/actions/runs/50626719658)。gh-pages のルートは release-dist/ のみ。142ファイル、165,298,097バイト。Gitツリー `68055c7f4658763b12eea9f6e8560a3325f5f07e`|
|検証版|[f6a3ab7](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/f6a3ab7900acdc57e88866724dd24145658def23)。直前の725add5からphase-9/内の9ファイルのみ変更。[159件の照合](../evidence/final/pages/files.json)|
|アイコン|[利用者の承認原本](../artwork/icon.png)をZIP同梱のSHA-256と照合。再現画像を全サイズから除外。[6サイズの計測](../evidence/final/assets.json)。maskableの装飾半径は192pxで37.2041%、512pxで37.4311%以下。画素の半対角を含めて安全円40%以内。アイコン識別子 e95932c1e3fb → 5f07e2722376。[旧版からの更新](../evidence/final/update.json)|

初回はPages未設定・HTTP 404。Pages設定APIへの明示的な作成要求は403だったが、gh-pagesの作成により自動有効化された。[配信元・HTTPS強制・ビルド完了](../evidence/v1.0.0/pages.json)と実際の応答の両方を確認した。

## 本番の確認結果

2026年12月20日 21時45分以降（日本時間）。Linuxの隔離プロファイルを使用。利用者の作品データは使用していない。

- [HTTPS配信照合](../evidence/v1.0.0/files.json)は制御用 .nojekyll を除く141件すべてSHA-256一致。トップ、SW、manifest、アイコン、[ライセンス集](https://nyuriwossan.github.io/story-showcase-studio/LICENSES.txt)は200。試験画面と試験書体は404。61書体すべてのOFL原文を確認。Pretendard JPを7分割から再結合したSHA-256も[記録](LICENSES.md)と一致。
- 各ブラウザーで検証版から画像入り作品ZIPを出力し、本番の初期画面から読み込んだ。文字変更、保存済み表示、再読込による復元、PNG生成、ダウンロード、復号を確認。観測対象のHTTP通信は両アプリ配下のGETのみ。
- Chromiumではステージング・本番の両DB、SWキャッシュ、スコープの分離と旧作品の保持を確認。本番でオフライン再読込・編集・保存・復元・PNG生成を実行。別の新規プロファイルで掲載先向け作品を作成し、ブラウザーを終了。[オフラインで再起動](../evidence/v1.0.0/restart.json)し、作品名・取得済みPretendard JP・再編集後の保存復元を確認した。

|Linux自動試験|本番のPNG復号|開始画面|
|---|---|---|
|[Chromium 160](../evidence/v1.0.0/live-chromium.json)|800×1120、1,843,094バイト|[画像](../evidence/v1.0.0/live-chromium-production.png)|
|[WebKit 27.2](../evidence/v1.0.0/live-webkit.json)|800×1120、1,371,477バイト|[画像](../evidence/v1.0.0/live-webkit-production.png)|
|[Firefox 162](../evidence/v1.0.0/live-firefox.json)|800×1120、1,494,441バイト|[画像](../evidence/v1.0.0/live-firefox-production.png)|

JSON内の pixels は検証版専用の透過比較。上表は本番で通常出力したPNG。両者はLinuxでの自動試験であり、iPhone実機の数値は含まない。従来の制約付き受入と未測定事項は[監査表](PHASE_9_AUDIT.md)に保持した。

## 再試験と復旧

Node 24・Playwright・curl・Pillowが必要。公開ソースと同じビルドを用意し、配信後試験にはmainの最新の試験コードを使う。

```sh
sha256sum -c artwork/SHA256SUMS.txt
npm run staging && npm run release
python3 tests/final-assets.py
PRODUCTION=1 node tests/phase9-pages.mjs
PRODUCTION=1 node tests/final-ui.mjs
node tests/release-restart.mjs
```

今回の対象試験で重大な障害は見つからず、切戻しは未実施。次回更新時は本番の正常版 faae218 を復旧元とする。初回公開版自体に重大障害が判明した場合は本アプリのPages配信を停止し、保存データと退避経路を保全して修正版を検証する。検証版の復旧元は725add5。対象を混同せず、[更新・切戻し手順](RELEASE_CHECKLIST.md)に従う。
