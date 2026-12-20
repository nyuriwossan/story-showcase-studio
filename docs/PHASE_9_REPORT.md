# Phase 9 追加修正版　v1.0公開候補

**再レビュー待ち。正式承認・本番公開は保留。** 初回提出については主要機能・実用性が合格し、ChatGPTレビューが完了した。2026年12月20日（日本時間）確認の[利用者報告・再確認票](PHASE_9_QUICK_CHECK.md)と、今回の[Linux自動試験](PHASE_9_TESTS.md)を分けて記録した。Phase 9承認タグ、main統合、本番公開、他工房の変更、ZETAへの投稿は行っていない。

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/) ｜ [実装 c1c8ee2](https://github.com/nyuriwossan/story-showcase-studio/commit/c1c8ee20f676a09d37e14b9b78f35ac9a9e45357) ｜ [配信 61b9f38](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/61b9f3870e5520b834572c3a91992691398689a0)

## 変更点

- 初回起動は4つの選択肢を表示。新規作成を中止すれば保存作品は0件。前回の編集、最近の作品、既存の見本は保持。見本は明示的に選んだときだけ作成する。
- 共通スポイトは取得元、適用先、色見本とHEX・RGB、固定した適用と取消を表示。採色前は適用不可。模擬390×844の主要ボタンは3環境とも226×44 CSS px。
- 利用者の掲載で同化した #151516 を維持。新規ZETA制作は本文 #B9B9BB と Pretendard JP を推奨。公式値・公式採用書体とは確定していない。[原本とOFL](LICENSES.md)を照合し必要時のみ読み込む。既存作品を開いただけでは変更しない。
- 効果の旧操作はページ・画像追従時に枠全体を動かせず、「配置枠」ではドラッグを百分率の範囲再指定として処理していた。追従先の実寸と保存枠が違うと操作座標もずれ得た。これはコードから特定した制約であり、実機報告の単一原因は未確定。追従先から計算した枠、ブロック位置、倍率、回転、反転を使って座標を変換し、全体と配置枠に移動・拡縮ハンドルを新設。適用・除外と分離した。全体を動かすと追従を外す。ドラッグ中は一時描画、指を離すと1回確定。取消や2本指への切替では破棄する。
- 共通反転、非表示の単独効果を含むセット、連続柄の星とつる、品質警告から対象への移動・子の専用編集欄、容量内訳を追加。大きな控えは組ID・番号・個数・原本ハッシュ等を検査し、全件の整合を確認した後に単一トランザクションで復元する。
- 仮アイコンは192・512、Apple用180、favicon 32。ファイル内容で参照URLとSWキャッシュを更新する。白い図柄の最大半径は一辺の約42%で、40%安全円には収まらない。通常用途に限定。正式意匠は利用者の承認・提供待ち。

## 変更前後の画面

同じ390×844のChromium模擬。左は b6ead5c の配信ファイル、右は追加版。実機スクリーンショットではない。

|変更前|追加修正版|
|---|---|
|![自動見本](../evidence/rc/screens/chromium-before.png)|![初回の選択](../evidence/rc/screens/chromium-start.png)|
|![従来の適用欄](../evidence/rc/screens/chromium-before-color.png)|![色見本と適用先、主要ボタン](../evidence/rc/screens/chromium-color.png)|

[ZETA向け作成](../evidence/rc/screens/chromium-zeta.png) ｜ [効果全体の操作](../evidence/rc/screens/chromium-effect.png) ｜ [配置枠の操作](../evidence/rc/screens/chromium-region.png)

## リモート・配信後の照合

[初回提出 8e0a60a](https://github.com/nyuriwossan/story-showcase-studio/commit/8e0a60a600a10b6f2b3f8c2c4ec36d0cd3db4471)・[前回配信 b6ead5c](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/b6ead5c66c21620e3ce270b3e8427cccd641e91a)
リモート先端確認後、両者をそれぞれの直接の親にして開発ブランチ feature/phase-9-quality-release とステージング gh-pages を更新。配信後に再取得してGitツリーを照合。開発側の実装以降は[試験と証跡 8cd890e](https://github.com/nyuriwossan/story-showcase-studio/commit/8cd890e4dfb4f60cfdaa75d91949cfe4387f11c6)・監査と文書のみ。[初回報告と承認履歴](https://github.com/nyuriwossan/story-showcase-studio/blob/8e0a60a600a10b6f2b3f8c2c4ec36d0cd3db4471/docs/PHASE_9_REPORT.md)を保持。

- [GitHub Pagesの制約](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)で公開サイト1GBを確認。Git管理下の配信ファイルの合計は791,722,019 → 804,838,984バイト（増加13,116,965）。phase-9/ は158,491,106 → 171,608,071バイト。その他633,230,913バイトの差分なし。履歴を含むリポジトリの容量とは別。
- 157ファイルのうち制御用 .nojekyll を除く[156件をHTTPSで全バイト照合](../evidence/rc/pages/files.json)。[Chromium](../evidence/rc/live/chromium.json)・[WebKit](../evidence/rc/live/webkit.json)・[Firefox](../evidence/rc/live/firefox.json)で配信後の操作を確認。専用v9のまま。旧版の保存領域の移行や消去は行わない。
- [手順と切戻し条件](RELEASE_CHECKLIST.md)。旧配信へ戻す場合も新しいデータの読込互換を先に調べる。承認済み環境は保持する。

## 正式公開まで

[全212件の監査表](PHASE_9_AUDIT.md)は既存198件の仕様を維持し、今回の追加14件をRC9-01〜14で管理。既存の部分実装12件と検証待ち5件は一括完了にしない。[未解決事項と選択肢](PHASE_9_BLOCKERS.md)を参照。特にiPhoneの指操作、更新とオフライン、端末間移行、実機透過画素、新書体での自然さと仮アイコンが未確定。Linux WebKitの診断用再描画でのみ基準超過が再現し、同条件の製品出力と完成プレビューは基準内。透過基準の緩和や元画像の変更は行っていない。
