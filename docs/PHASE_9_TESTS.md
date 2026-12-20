# v1.0.0 試験記録

**2026年12月20日（日本時間）　利用者がv1.0.0とPhase 9を正式承認。** 公開後の実機確認とChatGPTの最終レビューが完了した。 [公開時の自動試験](V1_0_0_RELEASE.md)と[利用者の最終報告](PHASE_9_QUICK_CHECK.md)を分けて記録。iPhone 16eで正式アイコン・ホーム画面起動とオフライン編集・保存・画像出力は正常。透過PNG自動比較の評価は「非常に満足」。150%・200%の実機画素差は未提出。

正式承認時には監査表の再生成、要求原文・件数・証跡リンク・GitHub参照の照合を実施。製品のビルド・再配信・ブラウザー試験の再実行は行っていない。

## 公開準備時の試験

利用者報告は[実機記録](PHASE_9_QUICK_CHECK.md)に分離。正式原本は artwork/SHA256SUMS.txt で照合。以下はLinux上のPlaywright自動試験。今回の変更範囲を再試験し、追加修正版の26項目の記録は下段に保持した。全工程を今回一斉に再実行したものではない。

## 検証結果

- [検証版と本番候補の資産検査](../evidence/final/assets.json)。検証用160ファイル、本番用142ファイル。試験ページ・素材・旧版リンク・開発表示を本番候補から除外。全128書体関連ファイルを照合。6アイコンの寸法・不透明度・ハッシュ・manifest・SWの参照とキャッシュ識別子を確認。白・金・紫の装飾はRGBいずれか65以上の画素の中心から最大半径を測り、画素の半対角分も加算してmaskableの安全円40%以内を検査。これはマスクの切れの検査であり、ホーム画面実機の判定を含まない。
- [実際の旧配信725add5を使った更新とオフライン復元](../evidence/final/update.json)。Chromiumの隔離プロファイルで旧アプリから保存し、同一パスで新SWを待機させた。旧タブを閉じ、ブラウザー終了後にオフラインで再起動。保存した文字、無関係なキャッシュの保持、AppleアイコンURL更新・読込を確認。当時は実機未確認。公開後、利用者がオフライン編集・保存・画像出力の正常動作を報告。
- [Chromium](../evidence/final/chromium.json)・[WebKit](../evidence/final/webkit.json)・[Firefox](../evidence/final/firefox.json)。ローカルで検証版から本番候補へ画像入り作品ZIPを移し、文字内容を確認。Chromiumでは両DB名と両キャッシュ名を照合し、オフラインで本番候補を再読込・編集・保存・再読込・PNG生成。検証版に戻って旧作品の内容が変わっていないことを確認。取込直後に未選択の文字欄を待った初回の試験はタイムアウト。対象のレイヤーを選ぶ手順に修正して通過。
- [配信159件](../evidence/final/pages/files.json)、実配信の[Chromium](../evidence/final/live-chromium.json)・[WebKit](../evidence/final/live-webkit.json)・[Firefox](../evidence/final/live-firefox.json)。初回アイコン表示、編集・作品ファイル出力、比較・コピー操作、重複・誤寸法の拒否、意図的な別画像での基準超過、1枚ずつの再試行を確認。Chromiumは配信版でもオフライン再読込・編集・保存・復元・PNG生成を確認した。試験用プロファイルのデータのみを使用。

## 透過PNGの判定

[最終比較画面](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/final.html)では512×512の透過原本から、加工なしで150%と200%を生成する。[実装](../quality/final.ts)は製品の exportPNG を呼び、標準Canvasで生成PNGを復号し、同一条件の完成・出力再描画と保存後のPNGをそれぞれ独立に比較。判定は全画素のα差0かつ各色で |色1×α1 − 色2×α2| ≤ 510。丸めてから判定しない。ファイルのSHA-256一致は別記する。

|実配信での測定（両倍率）|完成・出力の最大α差|乗算済みRGB最大差|保存後の最大α差／乗算済みRGB|ファイル照合|
|---|---:|---:|---|---|
|Chromium|0|0|0／0|両方一致|
|WebKit|0|1.913725（表示値）|0／0|両方一致|
|Firefox|0|0|0／0|両方一致|

以前のWebKit別面診断は再描画面だけに willReadFrequently=true を指定。無加工透過拡大でα差1・乗算済みRGB最大2.988235…が再現した。[診断証跡](../evidence/rc/webkit-direct.json)。今回の標準面では指定せず、両倍率で超過0画素。Linux同一環境のダウンロード再選択の結果であり、iOS写真保存・共有・選択時の変換や実機数値は未確認。

## 今回の再現手順

Node 24、Playwrightと3ブラウザー、PythonとPillow、curlを用意。旧版の再現用にステージング725add5のphase-9/ を別フォルダーに置く。必要ならWEBKITで実行ファイル、FIREFOX_CA_DBで試験プロファイル用証明書DBを指定。ローカルHTTPサーバーは各試験がループバックの空きポートで起動する。

```sh
npm ci
npm run staging
npm run release
python3 tests/final-assets.py
node tests/final-ui.mjs
PREVIOUS_DIST=../phase9-pre-final node tests/final-update.mjs
EVIDENCE=evidence/final/pages node tests/phase9-pages.mjs
BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/ node tests/final-ui.mjs
node tests/traceability.mjs
python3 tests/phase9-audit.py
```

## 以下は追加修正版 f504e89 提出時の履歴


[提出報告](PHASE_9_REPORT.md) ｜ [全要求](PHASE_9_AUDIT.md) ｜ [実機記録](PHASE_9_QUICK_CHECK.md) ｜ [ログ](../evidence/rc/runner.txt) ｜ [初回試験の原記録](https://github.com/nyuriwossan/story-showcase-studio/blob/8e0a60a600a10b6f2b3f8c2c4ec36d0cd3db4471/docs/PHASE_9_TESTS.md)

Linux Debian 13、Node 24.22.3、Playwright 1.66.0。Chromium 160.0.8195.19、WebKit 27.2、Firefox 162.0。WebKitは不足ライブラリを一時展開したMiniBrowser。FirefoxのHTTPS試験には隔離したテスト用証明書DBを利用。実機、iOS Safari、Windows、実際のZETA投稿の試験ではない。

## 結果と範囲

実装中の回帰26項目は最終試行で通過。うち15項目は既存の試験群。旧試験は見本をボタンで開くようにし、色の期待値を変更。[実行アダプター](../tests/rc-regression.mjs)参照。全項目を最終コミットで一斉再実行したものではない。修正の影響箇所を再試験し、最終配信での操作確認を別途実施した。読取用Canvasの診断は別枠で不一致。以下の証跡は原則同じディレクトリに3環境分がある。

|対象|結果と証跡|
|---|---|
|型・構造・互換性|開発・検証ビルド成功。Viteの大きなチャンクとvaultの静的・動的import併用の警告あり。model 5、type-ranges 4、text-transform 4、design 5、catalog、traceability、[非表示効果セット](../tests/rc-sets.mjs)通過。原文182件の順序と、初回198件のID・要求文維持を照合。追加14件と重複なし|
|素材|[原本・OFL・字形](../evidence/rc/assets.json)を検査。効果100・20セット、装飾180・30セット、図形21、和文31、欧文30、文字スタイル30。各環境でテーマ43・配置98・構成10の151件、188ページを描画し警告・文字枠超過0。[一覧](../evidence/rc/regression/chromium-gallery.json)|
|新規・色・書体|[rc-ui](../tests/rc-ui.mjs)で初回4択、取消後0作品、取得前無効、採色・適用、和欧字形、300と700のα合計の増加を検査。Pretendard JPの初回リクエストは開始画面で0、使用時7分割。旧配信を同一オリジンの別パスで開いて保存した見本を新配信で復元（Chromium）。[ローカル](../evidence/rc/screens/)・[実配信](../evidence/rc/live/)|
|直接操作|Chromium CDPのタッチ入力で効果中心X 540→600.779、幅1080→967.792。配置枠はx24、y22、幅56、高さ56%。シード74031と他層を保持。取消、Undo／Redo、横向き模擬・拡大後の再操作、ピンチ開始、パン、ロック時の不変性を検査。WebKit・Firefoxのドラッグはマウス。各環境[効果UI](../evidence/rc/regression/fx-ui/)84操作の最小44px、横溢れ0。[効果描画](../evidence/rc/regression/webkit-effects.json)各149判定|
|旧工程・出力|[回帰](../evidence/rc/regression/)でパネル、利き手、IME模擬、試着、画像、マスク、文字、書体、装飾、テンプレート。各環境で[データ30](../evidence/rc/chromium-checks.json)・[出力12](../evidence/rc/output/)判定。v7 ZIP、破損、重複、容量不足注入、競合、連続描画、差分、トリム、形式、[中断・再試行](../evidence/rc/chromium-recovery.json)、[多重タブと持込書体復旧](../evidence/rc/chromium-load.json)|
|反転・警告・連続柄|[rc-data](../tests/rc-data.mjs)で三角形画素、グループ解除時の反転とUndo、グループ内の文字警告から親と子を特定、PNG・作品ZIPへの書体保持。星とつるを1080×360の2枚と1080×720の1枚で比較。最大α差はChromium 23、WebKit 1、Firefox 26。接合2行では10、0、10。両ページに描画されるが別面の輪郭は一致しない。[計測](../evidence/rc/firefox-data.json)。PNG変換前後の比較とは別|
|保存・復元|[通常データ](../evidence/rc/webkit-data.json)で他の組の混在を拒否。大容量は同じ小画像に末尾データを加えバイト数を独立に負荷試験。先頭1＋原本9の10分割、[Chromium](../evidence/rc/chromium-large.json) 164,644,888 B、[WebKit](../evidence/rc/webkit-large.json) 164,644,902 B、[Firefox](../evidence/rc/firefox-large.json) 164,644,888 B。各環境で欠落・重複・破損を拒否。逆順で読み、書込中のabort後に既存スナップショットが一致、再試行で別作品と原本を復元。実機のファイル選択やメモリ限界とは別|
|PWA・配信|[アイコン寸法・安全円とURL](../evidence/rc/icons.json)、[ChromiumのSW更新](../evidence/rc/update.json)で待機後の切替、無関係なキャッシュの保持、オフライン再起動と文字復元を確認。実配信Chromiumで取得済み書体のオフライン復元・PNG生成。[HTTPS 156件](../evidence/rc/pages/files.json)と配信後3ブラウザーでの新規操作を確認|

### 負荷測定

単位ms。順にChromium、WebKit、Firefox。同時に別の試験も行った環境での単回測定。速度や物理限界を保証しない。

- [52層×10ページ](../evidence/rc/webkit-load.json)で各ページの時間の合計は2,538、11,975、4,745。[10枚の一括ZIP](../evidence/rc/webkit-batch.json)は4,717、15,769、9,474。
- [100層](../evidence/rc/webkit-tall.json)で2160×3840は2,039、4,353、1,128。1080×6000は974、5,194、1,061。実端末のメモリ不足・OS強制中断は未測定。

## WebKitの透過拡大

[従来の比較作品](../evidence/phase7/quality/comparison.zip)の原本1440×1080、配置2160×1620、回転なし、明るさ0と+17で再試験。[環境間のPNG差](../evidence/rc/regression/quality/pixels.json)はChromium対Firefoxで0。WebKit対両者はRGB平均絶対差2.051354／1.712285、最大43／37、α差0。環境ごとの縮放差を同じ環境のPNG変換誤差とは混同しない。[ローカルダウンロード](../evidence/rc/flows/)で無加工150%を再読込した結果は3環境とも生成直後とハッシュ・全画素が一致。

- **従来基準はα差0、乗算済みRGB各色差2以下**。[通常・透過](../tests/phase9-pixels.mjs)×100・42.5・150・200%×明るさ0・+17の16条件を各環境で比較。完成・出力再描画・変換直前のCanvasと生成PNGの復号結果は48条件すべてα差0、各色最大差は[Chromium 0](../evidence/rc/chromium-standard.json)、[WebKit 1.960785未満](../evidence/rc/webkit-standard.json)、[Firefox 0](../evidence/rc/firefox-standard.json)。編集用軽量描画ではWebKit通常150%無加工の最大差38などの差がある。
- [比較面のみ willReadFrequently=true](../evidence/rc/webkit-frequent.json) で無加工透過150・200%を再描画するとWebKitでα差1、各色最大差2.988235…のため失敗。変換直前の同一面は基準内。
- [独立再試験](../tests/rc-webkit.mjs)はtoBlobや出力面に計測用の変更を加えず、[製品のexportPNG・paint](../src/editor/render.ts)を直接使用。[結果](../evidence/rc/webkit-direct.json)は同じ2倍率で標準面の完成・出力ともα差0、各色最大1.913726未満、超過0画素。生成PNGの復号先だけ変更しても超過0。別の読取用面への再描画でのみ19,994／38,676画素が超過した。製品の最終描画面は標準Canvas。縮小時の内部処理に使う読取用面とは別。今回のLinux測定では製品経路の透過拡大で同じ不具合は確認されていない。Safariや写真保存・共有・実掲載の数値判定は未実施。

## 再現と途中の失敗

Node 24、npm ci、Playwrightの3環境と依存、Python 3・Pillow・NumPy、curl。別作業コピーでViteの /story-showcase-studio/ を127.0.0.1:4356で配信。4354、4355の静的ルートに staging-dist を phase-9/、b6ead5c の phase-9/ を previous/ として用意し、旧版 phase-3/、phase-6c/、phase-7/、phase-8/ も隔離配置する。利用者のブラウザーは使わない。

```sh
npm run build
npm run staging
mkdir -p evidence/rc
for t in model type-ranges text-transform catalog design traceability phase9-assets rc-sets; do node "tests/$t.mjs" || exit 1; done
python3 tests/rc-icons.py
node tests/rc-ui.mjs
node tests/rc-data.mjs
LARGE=1 node tests/rc-data.mjs
node tests/rc-regression.mjs phase9 phase9-render phase9-layers phase9-load phase9-load:--tall phase9-ui phase9-batch phase9-update phase9-recovery phase9-flows phase9-pixels phase9-regression
node tests/rc-webkit.mjs
# 別条件の診断。記録環境では失敗して非ゼロ終了
ENGINE=webkit node tests/rc-regression.mjs phase9-pixels:--read-often
node tests/rc-regression.mjs phase9-pages
BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/ node tests/rc-ui.mjs
python3 tests/phase9-audit.py
```

途中の失敗も[記録](../evidence/rc/runner.txt)に残した。通常ZIP識別、効果セットに不要な未定義キーが残る問題、WebKit復元時のBlob書込失敗、持込書体読込中の試用競合を修正。再ビルド時の404、開発サーバーの再読込による実行中断、WebKitの一時的なNotReadableErrorは再試験で通過。最後の読取失敗の原因は未特定。ライセンス原文の行末空白は原本照合のため保持した。
