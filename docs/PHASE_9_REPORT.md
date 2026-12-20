# 作品紹介画像工房 v1.0.0　Phase 9 開発完了報告

**2026年12月20日（日本時間）　利用者がv1.0.0とPhase 9を正式承認。** 公開後の実機確認とChatGPTの最終レビューが完了した。

iPhone 16eで正式アイコン・ホーム画面起動とオフライン編集・保存・画像出力は正常。透過PNG自動比較の評価は「非常に満足」。150%・200%の実機画素差は未提出。

[最終受入監査](PHASE_9_AUDIT.md) ｜ [利用者の実機報告](PHASE_9_QUICK_CHECK.md) ｜ [公開・試験証跡](V1_0_0_RELEASE.md) ｜ [制約と将来候補](PHASE_9_BLOCKERS.md) ｜ [運用手順](RELEASE_CHECKLIST.md)

## 承認対象

|参照|対象|
|---|---|
|[phase-9-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-9-approved)|mainの正式承認記録。親は[公開後試験の記録 7173c72](https://github.com/nyuriwossan/story-showcase-studio/commit/7173c7266920d04deae56a73700f94d3ea43d122)|
|[v1.0.0](https://github.com/nyuriwossan/story-showcase-studio/tree/v1.0.0)|[公開ソース c5cd38a](https://github.com/nyuriwossan/story-showcase-studio/commit/c5cd38a378d4ef33362105ff29a4e790f98af1bf)。既存タグは不変|
|[本番](https://nyuriwossan.github.io/story-showcase-studio/)|開発リポジトリの gh-pages [faae218](https://github.com/nyuriwossan/story-showcase-studio/commit/faae21817b0d6fd4d54325273b2651980d6cecb1)|
|[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/)|ステージングの gh-pages [f6a3ab7](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/f6a3ab7900acdc57e88866724dd24145658def23)、phase-9/|

今回の承認では製品コード、配信物、保存領域を変更していない。本番・ステージングの再配信は行わない。 [v1.0.1の要望](NEXT_SESSION_HANDOFF.md)は記録のみ。

## 受入結果

[追加修正版 f504e89](https://github.com/nyuriwossan/story-showcase-studio/commit/f504e894a84e648e89dd23e57eb44690e68cb295)、[前回配信 61b9f38](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/61b9f3870e5520b834572c3a91992691398689a0)を起点とした。iPhone 16eのスポイト、効果全体と配置枠、推奨書体と本文色、WindowsのUI・編集、再起動後の保持とPCからiPhoneへの作品移行は利用者確認済み。保存画質は両機とも「非常に満足」。この主観評価は透過PNGの数値判定に使わない。

ZETAへの実掲載、iPhone・Windowsでの編集・保存・復元・作品出力、端末間移行についても利用者から満足評価が報告された。S09-26はホーム画面とオフラインの実機報告を受けて受入。S10-15は配信後試験・ライセンスの照合、最終レビューと利用者の正式承認を記録して完了。

全212件のID・本文・順序を維持。現行範囲で受入184件、制約付き受入13件、記録・構成を受入14件、将来拡張1件（S04-17）。制約付き13件は合意済みの10件と関連するRC9-07〜09。個別の未実装部分、計測の限界、S03-13のアニメーション等の将来拡張は引き続き監査表に残す。

透過PNGの実機数値は合否判定していない。既存の[自動試験](PHASE_9_TESTS.md)ではLinux上の標準Canvasで150%・200%とも基準内。比較専用CanvasのWebKit差異、保存・共有経路ごとの未確認点を保持し、閾値は変更していない。

## アイコンと配信

利用者提供の Story_Showcase_Studio_Icon_Original.zip から正式原本（1254×1254）を無加工で保存。同梱の SHA256SUMS.txt と一致。SHA-256 `99c83e6175ff2ea7f8a9472ea553750f9d58221b6dcfe744724b6ebb210d42bb`。全6サイズを原本から作り直し、再現版を置換。

- [192px](../public/icon-192.png)・[512px](../public/icon-512.png)・[Apple 180px](../public/apple-touch-icon.png)・[favicon 32px](../public/favicon.png)。[maskable 192px](../public/maskable-192.png)・[512px](../public/maskable-512.png)は周囲の背景を延長。装飾の最大半径は幅の37.21%未満・37.44%未満で安全円40%以内。[測定](../evidence/final/assets.json)
- アプリ名は「作品紹介画像工房」、英語名は「Story Showcase Studio」。manifest・アイコンは内容ハッシュ付きURL。旧SVGは配信候補から除外。シェルの更新後もstaging:v9は同じ。Chromiumで[旧配信からのSW更新とオフライン再起動](../evidence/final/update.json)を確認。
- [Pages制約](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)の1GBを確認。累積806,032,478 → 806,027,539バイト。phase-9/ は172,796,626バイト、他の633,230,913バイトに差分なし。160ファイルのうち制御用 .nojekyll を除く[159件をHTTPSで照合](../evidence/final/pages/files.json)。
- 本番配信は142ファイル、165,298,097バイト。release-dist/ だけを配信対象とする。他工房と既存の承認タグを維持。SNSへの投稿なし。

## 最終確認用の画面

[開始画面](../evidence/final/chromium-start.png) ｜ [2倍率の自動比較](../evidence/final/chromium-auto.png) ｜ [試験と判定根拠](PHASE_9_TESTS.md)。標準Canvasで製品コードを使用。読取用Canvasの旧診断の不一致は別に保管し、透過基準は変更していない。

[初回から追加版までの報告と変更前後の画像](https://github.com/nyuriwossan/story-showcase-studio/blob/f504e894a84e648e89dd23e57eb44690e68cb295/docs/PHASE_9_REPORT.md)
