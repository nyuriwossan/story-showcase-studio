# Phase 9 最終受入とv1.0公開準備

**[v1.0.0 本番先行公開・配信後試験](V1_0_0_RELEASE.md)**　2026年12月20日、main統合と本番配信を完了。実機3項目は未確認。

**v1.0.0 本番先行公開を利用者が許可。** 2026年12月20日（日本時間）。機能・実用面合格、追加修正版のChatGPTレビュー完了。従来の公開保留を解除し、main統合と本番配信を許可。[ホーム画面、機内モード、透過PNGの数値比較](PHASE_9_QUICK_CHECK.md)は公開後の利用者確認まで未確認。Phase 9全件の正式承認は行っていない。

[本番](https://nyuriwossan.github.io/story-showcase-studio/) ｜ [正式原本の検証版 f6a3ab7](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/f6a3ab7900acdc57e88866724dd24145658def23) ｜ [検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/) ｜ [透過PNG自動比較](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/final.html) ｜ [実装 4dc1f8a](https://github.com/nyuriwossan/story-showcase-studio/commit/4dc1f8a323a163436715849b71a7bebac1ebec09) ｜ [配信 725add5](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/725add5e133eab250aef5c13239822c286fe5e26)

[実機記録・3項目](PHASE_9_QUICK_CHECK.md) ｜ [報告](PHASE_9_REPORT.md) ｜ [監査212件](PHASE_9_AUDIT.md) ｜ [制約と今後の候補](PHASE_9_BLOCKERS.md) ｜ [公開手順](RELEASE_CHECKLIST.md)

## 受入結果

[追加修正版 f504e89](https://github.com/nyuriwossan/story-showcase-studio/commit/f504e894a84e648e89dd23e57eb44690e68cb295)、[前回配信 61b9f38](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/61b9f3870e5520b834572c3a91992691398689a0)を起点とした。iPhone 16eのスポイト、効果全体と配置枠、推奨書体と本文色、WindowsのUI・編集、再起動後の保持とPCからiPhoneへの作品移行は利用者確認済み。保存画質は両機とも「非常に満足」。この主観評価は透過PNGの数値判定に使わない。

旧部分実装12件中10件は現行範囲と制約を利用者が受入。関連するRC9-07〜09にも反映し、212件の元の仕様文と履歴を保持した。S09-26の受入は実機待ち。S10-15は先行公開に限り許可。未確認の実機結果は補完していない。

## アイコンと配信

利用者提供の Story_Showcase_Studio_Icon_Original.zip から正式原本（1254×1254）を無加工で保存。同梱の SHA256SUMS.txt と一致。SHA-256 `99c83e6175ff2ea7f8a9472ea553750f9d58221b6dcfe744724b6ebb210d42bb`。全6サイズを原本から作り直し、再現版を置換。

- [192px](../public/icon-192.png)・[512px](../public/icon-512.png)・[Apple 180px](../public/apple-touch-icon.png)・[favicon 32px](../public/favicon.png)。[maskable 192px](../public/maskable-192.png)・[512px](../public/maskable-512.png)は周囲の背景を延長。装飾の最大半径は幅の37.21%未満・37.44%未満で安全円40%以内。[測定](../evidence/final/assets.json)
- アプリ名は「作品紹介画像工房」、英語名は「Story Showcase Studio」。manifest・アイコンは内容ハッシュ付きURL。旧SVGは配信候補から除外。シェルの更新後もstaging:v9は同じ。Chromiumで[旧配信からのSW更新とオフライン再起動](../evidence/final/update.json)を確認。
- [Pages制約](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)の1GBを確認。累積806,032,478 → 806,027,539バイト。phase-9/ は172,796,626バイト、他の633,230,913バイトに差分なし。160ファイルのうち制御用 .nojekyll を除く[159件をHTTPSで照合](../evidence/final/pages/files.json)。
- 本番配信は142ファイル、165,298,097バイト。release-dist/ だけを配信対象とする。他工房・承認タグの変更やSNSへの投稿は行わない。

## 最終確認用の画面

[開始画面](../evidence/final/chromium-start.png) ｜ [2倍率の自動比較](../evidence/final/chromium-auto.png) ｜ [試験と判定根拠](PHASE_9_TESTS.md)。標準Canvasで製品コードを使用。読取用Canvasの旧診断の不一致は別に保管し、透過基準は変更していない。

[初回から追加版までの報告と変更前後の画像](https://github.com/nyuriwossan/story-showcase-studio/blob/f504e894a84e648e89dd23e57eb44690e68cb295/docs/PHASE_9_REPORT.md)
