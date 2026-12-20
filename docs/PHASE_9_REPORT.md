# Phase 9 最終受入とv1.0公開準備

**v1.0の機能・実用面は利用者が合格と判定。Phase 9の正式承認と本番公開は保留。** 2026年12月20日（日本時間）報告。追加修正版の実機確認とChatGPTレビュー完了。最終確認はホーム画面、機内モード、透過PNGの3項目。実機確認とChatGPTの最終公開判定を待つ。

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/) ｜ [透過PNG自動比較](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/final.html) ｜ [実装 4dc1f8a](https://github.com/nyuriwossan/story-showcase-studio/commit/4dc1f8a323a163436715849b71a7bebac1ebec09) ｜ [配信 725add5](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/725add5e133eab250aef5c13239822c286fe5e26)

[実機記録・3項目](PHASE_9_QUICK_CHECK.md) ｜ [報告](PHASE_9_REPORT.md) ｜ [監査212件](PHASE_9_AUDIT.md) ｜ [制約と今後の候補](PHASE_9_BLOCKERS.md) ｜ [公開手順](RELEASE_CHECKLIST.md)

## 受入結果

[追加修正版 f504e89](https://github.com/nyuriwossan/story-showcase-studio/commit/f504e894a84e648e89dd23e57eb44690e68cb295)、[前回配信 61b9f38](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/61b9f3870e5520b834572c3a91992691398689a0)を起点とした。iPhone 16eのスポイト、効果全体と配置枠、推奨書体と本文色、WindowsのUI・編集、再起動後の保持とPCからiPhoneへの作品移行は利用者確認済み。保存画質は両機とも「非常に満足」。この主観評価は透過PNGの数値判定に使わない。

旧部分実装12件中10件は現行範囲と制約を利用者が受入。関連するRC9-07〜09にも反映し、212件の元の仕様文と履歴を保持した。S09-26の受入とS10-15の最終公開判断は保留。未確認の実機結果は補完していない。

## アイコンと配信

アイコン意匠は利用者が指定。添付の原本ファイルが作業環境に渡らなかったため、添付表示から画像生成ツールで図柄を再現し、そのPNGを検証用に縮小した。原本との画素一致は未確認。原本ファイルが入手できたら差し替え・再検査し、公開前に見た目を確認する。

- [192px](../public/icon-192.png)・[512px](../public/icon-512.png)・[Apple 180px](../public/apple-touch-icon.png)・[favicon 32px](../public/favicon.png)。[maskable 192px](../public/maskable-192.png)・[512px](../public/maskable-512.png)は周囲の背景を延長。装飾の最大半径は幅の37.21%未満・37.44%未満で安全円40%以内。[測定](../evidence/final/assets.json)
- アプリ名は「作品紹介画像工房」、英語名は「Story Showcase Studio」。manifest・アイコンは内容ハッシュ付きURL。旧SVGは配信候補から除外。シェルの更新後もstaging:v9は同じ。Chromiumで[旧配信からのSW更新とオフライン再起動](../evidence/final/update.json)を確認。
- [Pages制約](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)の1GBを確認。累積804,838,984 → 806,032,478バイト。phase-9/ は172,801,565バイト、他の633,230,913バイトに差分なし。160ファイルのうち制御用 .nojekyll を除く[159件をHTTPSで照合](../evidence/final/pages/files.json)。
- 本番候補は142ファイル、165,303,036バイト。release-dist/ はローカル試験のみ。タグ作成、main統合、本番配信・設定変更、他工房の変更、ZETAへの投稿は行っていない。

## 最終確認用の画面

[開始画面](../evidence/final/chromium-start.png) ｜ [2倍率の自動比較](../evidence/final/chromium-auto.png) ｜ [試験と判定根拠](PHASE_9_TESTS.md)。標準Canvasで製品コードを使用。読取用Canvasの旧診断の不一致は別に保管し、透過基準は変更していない。

[初回から追加版までの報告と変更前後の画像](https://github.com/nyuriwossan/story-showcase-studio/blob/f504e894a84e648e89dd23e57eb44690e68cb295/docs/PHASE_9_REPORT.md)
