# Phase 9 追加修正版　試験記録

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
