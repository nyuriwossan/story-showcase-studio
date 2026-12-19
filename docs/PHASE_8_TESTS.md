# Phase 8 試験記録

**承認後の参照先**　以下は提出時の自動試験記録。利用者による両端末の[実機確認12/12](PHASE_8_QUICK_CHECK.md)と[ZETA背景色の測定報告](10_AI_CHAT_PUBLICATION.md)は別に記録した。[継続QA](PHASE_9_HANDOFF.md)を保持する。

Linux、Node 24.22.3、Playwright 1.66.0、Chromium 160.0.8195.19・WebKit 27.2・Firefox 162.0。WebKitは不足ライブラリを一時展開し公式MiniBrowserのラッパーをWEBKITで指定。iPhone実機試験は含まない。

## 機能試験

|試験|結果と確認範囲|証跡|
|---|---|---|
|phase8.mjs|各30判定。旧ZIP、行・高さ・目標分割、危険な線と上限拒否、差分、4形式の実MIME、透明トリム、作品追加と置換前版、使用中の置換拒否、全件復元後の再検査|[Chromium](../evidence/phase8/chromium-checks.json)・[WebKit](../evidence/phase8/webkit-checks.json)・[Firefox](../evidence/phase8/firefox-checks.json)|
|復元異常系|同上。CRC破損、危険SVG、パス重複、改変ヘッダー、圧縮指定・不正サイズ、不正ページID、画像破損、古い更新番号を拒否。テストDB内の書込トランザクションでQuotaExceededErrorを発生させ作品数が不変。実機ディスク満杯、巨大圧縮ファイルの展開試験は実施せず|[試験コード](../tests/phase8.mjs)|
|phase8-ui.mjs|3環境。旧画面→基本→詳細、表示切替前後の完成Canvas一致とUndoボタン状態、再読み込み、切り抜き位置とマスク、ページ複製、Markdown順、プロファイル複製、スポイト、320幅、2枚生成後に変更0枚、画像登録、名前付き版、ZIP検査・中止。320×568、390×844、430×932、844×390、390×470、1280×860。起動時TTF要求0。Chromiumでオフライン再読込|[画面](../evidence/phase8/ui/)・[試験](../tests/phase8-ui.mjs)|
|phase8-recovery.mjs|3環境。toBlob初回失敗を注入し1件成功、失敗分再試行後2件。遅延させて中断、接頭辞変更分が次回2件とも生成。手動分割で原本1枚を対象外にし、2枚追加。作品複製、ゴミ箱、復元|[Chromium](../evidence/phase8/chromium-recovery.json)・[WebKit](../evidence/phase8/webkit-recovery.json)・[Firefox](../evidence/phase8/firefox-recovery.json)|
|phase8-render.mjs|3環境各12判定。幅540と810の連続描画、端のα、グループ・ブロック・領域、比率、JPEG下地、縮小・あふれ・コントラスト、掲載順、対象外、作品ZIP復元|[出力見本と記録](../evidence/phase8/output/)|
|HTTPS|配信静的ファイル142件すべて一致。Chromiumで配信後にUI試験。実機ではない|[SHA-256一覧](../evidence/phase8/pages/files.json)・[画面](../evidence/phase8/live/)|

## 既存機能

- npm run build、npm run staging、npm run unit、type-ranges、text-transform、catalog、design、traceabilityを実行。ビルドでチャンク容量とvaultの静的・動的import重複の警告あり。182要求の原文・順序を維持。43×98の組み合わせ検査、301素材・図形、50セット、60書体、30文字スタイル、10構成の定義は保持。
- [回帰証跡](../evidence/phase8/regression/)の各エンジン別JSONと画像を参照。phase7-dataは各29確認、phase7-galleryは各188ページを実描画。[見本](../evidence/phase8/regression/samples/)・[画像加工と組版](../evidence/phase8/regression/photo/)・[分割前の品質比較](../evidence/phase8/regression/quality/pixels.json)。同一環境透過PNGはα差0、乗算済みRGB各色差2以下のまま。環境間の差は[申し送り](PHASE_9_HANDOFF.md)。
- photo、type、effects、decor、font-links、panel、trial、ime、masks、phase7-ui、decor-ui、effects-uiを3エンジンで検査。下部パネル、一覧の遅延表示、連続比較と取消・確定、PC操作、テンプレート、原本と版移行を含む。旧工程の回帰は開発途中の隔離コピーでも実施。すべてを配信後に再実行したわけではない。
- 初回のデータ試験で開発中の自動再読込が発生。以降は回帰用ソース・出力を分離。旧試験のDB参照をv8へ変更。装飾UIは非表示のY欄を待ってタイムアウトしたので詳細を有効にして再実行。効果UIは隔離した試験先のquality/alpha.png不足を解消して再実行。掲載ZIPの比較はスキーマ解析後のキー順で文字列一致しなかったため、プロパティ・配列・値の深い一致で検査した。画質閾値の変更なし。

## 再現

npm ci後に3ブラウザーを用意。ローカルホスト4356と4353で開発サーバー、4354と4355で検証用HTTPサーバーを起動する。HTTPルートにはstaging-distをphase-8/、承認版をphase-7/・phase-6c/・phase-3/として置く。承認版は試験用のコピーのみを使用する。

```sh
npm run build
npm run staging
npm run unit
for t in type-ranges text-transform catalog design traceability; do node tests/$t.mjs || exit 1; done
for t in phase8 phase8-ui phase8-recovery phase8-render; do node tests/$t.mjs || exit 1; done
node tests/phase8-regression.mjs
node tests/phase8-pages.mjs
BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-8/ ENGINE=chromium node tests/phase8-ui.mjs
```

回帰の再現用スクリプトは旧試験の出力先・ポート・保存キー・詳細表示操作を調整する。Python比較にはPillowとNumPyが必要。実行時に自作の試験画像・試験作品を使用する。

## 受入の限界

実機のキーボード、実タッチ、ホーム画面版、共有先に渡った実ファイル、メモリ限界、ZETA等の実測は未確認。素材の全種類×全適用先、全プロファイル制限の組み合わせ、分割後の特殊装飾や行間の視覚判定、全ての警告からの移動、複数タブ同時復元、実ストレージ枯渇、任意の不正ZIPは網羅していない。色差・コントラスト・欠字は推定であり、人による確認を併用する。
