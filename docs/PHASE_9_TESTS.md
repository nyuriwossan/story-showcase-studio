# Phase 9　試験記録と再現手順

[提出対象](PHASE_9_REPORT.md)・[全198要求の対応](PHASE_9_AUDIT.md)・[証跡一覧](../evidence/phase9/)・[実機票](PHASE_9_QUICK_CHECK.md)

Linux Debian 13、Node 24.22.3、Playwright 1.66.0、Chromium 160.0.8195.19、WebKit 27.2、Firefox 162.0。WebKitは不足ライブラリを一時展開しMiniBrowserのラッパーをWEBKITで指定。いずれも自動試験。実機・OSの写真保存・支援技術・ZETA投稿の判定は含めない。

## 自動試験の範囲

|対象|実施結果|証跡|
|---|---|---|
|構成・仕様・LIB01|型検査、開発・検証ビルド成功。model 5、文字範囲4、文字変形4、design 5、catalog、原文182件の順序と対応表照合を通過。43×98の構造を確認。追加16件を含む198件でID重複なし。全60書体のハッシュ、ライセンス原文、代表字形と素材数を検査|[ログ](../evidence/phase9/runner.txt)・[収録検査](../evidence/phase9/assets.json)|
|UI01〜03・UX6B〜9|3環境で利き手、比較、詳細表示・再起動、詳細切替前後の完成CanvasとUndoボタン、切り抜き、マスク、ページ複製、掲載順、画像登録・手動版・全体ZIP検査と中止。起動時TTF通信0。320×568、390×844、430×932、844×390、390×470、1280×860で掲載プレビューの幅確認。効果UIの対象82件は最小44 CSS px、横溢れ0|[操作](../tests/phase9-ui.mjs)・[パネル](../evidence/phase9/regression/panel/)・[比較](../evidence/phase9/regression/trial/)・[IME模擬](../evidence/phase9/regression/ime/)|
|UI02・DATA01|新しい背景・白黒レイヤーのZIP往復。回転枠の内側はRGB各54、外側と強度0は赤。設定の選択転写で内容・座標と別画像の参照を維持|[Chromium](../evidence/phase9/chromium-layers.json)・[WebKit](../evidence/phase9/webkit-layers.json)・[Firefox](../evidence/phase9/firefox-layers.json)|
|IMG01〜03・TXT01〜04・FX01〜03・DEC01〜02|photo、type、masks、effects、decor、font-links、decor-ui、effects-uiを3環境で実行。原本、向き、配置、回転、マスク、画素、組版、描画・操作の回帰を通過。未対応形式の拒否と実機での対応は別。特殊組版、オフライン時の未取得書体と全効果の見た目は要確認|[画像と文字](../evidence/phase9/regression/photo/)・[効果](../evidence/phase9/regression/fx-ui/)・[装飾](../evidence/phase9/regression/decor-ui/)・[マスク](../evidence/phase9/regression/masks/)|
|TMP01〜03|phase7-dataは各29確認。phase7-galleryは3環境それぞれ43テーマ・98配置・10構成の151項目、188ページ実描画。記録上の警告・枠超過0。phase7-uiで作成・テンプレート・移行を確認|[Chromium](../evidence/phase9/regression/chromium-gallery.json)・[WebKit](../evidence/phase9/regression/webkit-gallery.json)・[Firefox](../evidence/phase9/regression/firefox-gallery.json)・[UI](../evidence/phase9/regression/ui/)|
|DATA01〜05・PUB01〜02・EXP01〜03|phase9 各30判定。旧v7 ZIP、分割・危険位置の拒否、順序と差分、PNG・透過PNG・JPEG・WebP、トリム、全件バックアップ、競合・改名・置換前版、参照整理。容量不足をトランザクションに注入しロールバック。破損・重複・不正サイズや参照等の拒否|[Chromium](../evidence/phase9/chromium-checks.json)・[WebKit](../evidence/phase9/webkit-checks.json)・[Firefox](../evidence/phase9/firefox-checks.json)・[注入条件](../tests/phase9.mjs)|
|PUB01〜02・EXP01|phase9-render 各12判定。連続描画、端のα、グループ・ブロック・領域、JPEG下地、はみ出し、コントラスト、掲載順・対象外、ZIP往復|[3環境](../evidence/phase9/output/)|
|EXP02・DATA03|初回toBlob失敗で成功1枚を保持し、失敗分のみ再試行して計2枚。遅延・中断後に変更2枚を生成。分割と対象外、ゴミ箱復元。別の試験で2タブから古い版の上書きを拒否、不正TTF拒否後に正しい書体を導入、改名追加後の手動版を復元|[Chromium](../evidence/phase9/chromium-recovery.json)・[WebKit](../evidence/phase9/webkit-recovery.json)・[Firefox](../evidence/phase9/firefox-recovery.json)・[負荷・競合](../tests/phase9-load.mjs)|
|UX9・ISO01・PWA01|ローカル・配信後とも3環境で採色 #151516、履歴の選択とキャンセル、制作前後、本文サイズの変更・Undo・Redo 50→42→50、再読込、PNG保存再読込。操作中に対象外URL・GET以外の要求を検出せず。ChromiumでSWスコープ、オフライン再読込、手動保存、編集48、1枚生成。別の隔離環境で旧キャッシュ名を模擬し、SW更新・他キャッシュ保持、ブラウザー終了後のオフライン再起動と日本語の復元に成功|[ローカル](../evidence/phase9/flows/)・[配信後](../evidence/phase9/live/)・[更新](../evidence/phase9/update.json)・[配信146件](../evidence/phase9/pages/files.json)|
|PUB03|利用者の背景色測定例のみ。サービスの掲載試験、圧縮や表示条件は未実施|[実機票](PHASE_9_QUICK_CHECK.md)|

## PERF01・一括出力

同環境での単回測定。数値はミリ秒。負荷や起動時キャッシュの影響を含む。試験間の速度順位や上限を保証しない。

|条件|Chromium|WebKit|Firefox|
|---|---:|---:|---:|
|52層×10ページの逐次PNG合計、出力幅1080|[2,289](../evidence/phase9/chromium-load.json)|[6,333](../evidence/phase9/webkit-load.json)|[3,073](../evidence/phase9/firefox-load.json)|
|別試験でUIから800×1120の10枚生成、画像ZIPのバイト数|[3,115 / 16,087,553](../evidence/phase9/chromium-batch.json)|[9,090 / 12,296,383](../evidence/phase9/webkit-batch.json)|[3,609 / 13,538,253](../evidence/phase9/firefox-batch.json)|
|100層で1080×1920、1440×2560、2160×3840、1080×6000の順|[469 / 148 / 345 / 262](../evidence/phase9/chromium-tall.json)|[977 / 577 / 1,480 / 818](../evidence/phase9/webkit-tall.json)|[395 / 229 / 776 / 544](../evidence/phase9/firefox-tall.json)|
|画像4点・角丸・補正の2160×3840、子プロセスRSS増分MiB|[1,339 / 92](../evidence/phase9/regression/photo/chromium-photo.json)|[3,546 / 145](../evidence/phase9/regression/photo/webkit-photo.json)|[1,690 / 83](../evidence/phase9/regression/photo/firefox-photo.json)|

52・100層は過去のZIPの写真、円形マスク、効果、持込試験書体、図形、固定文字を併用。実際のUIでの[一括試験](../tests/phase9-batch.mjs)は細線画像入りのページを複製。生成時間にはZIP保存時間を含めず、保存ファイルを展開してPNGの署名・終端・10枚とguide.mdを確認。RSSは100ms間隔でのプロセス合計の概算。物理メモリ枯渇、ディスク満杯、復元中のOS強制終了、同時復元、別端末移行、モバイルのタブ破棄は未実測。失敗注入で代替判定しない。

## ぼやけ・透過PNG

1. [同一作品ZIP](../evidence/phase7/quality/comparison.zip)のSHA-256は 9dc7d07fbb30322671a2ee4701f56e7ab17a61e88757f02991400d6bdbf19079。1440×1080の原本は3環境で同一ハッシュ。中心1080・810、配置2160×1620、回転なし、内部100%、無加工と明るさ+17、出力1倍。[原本・生成直後のハッシュ](../evidence/phase9/regression/quality/hashes.json)
2. [生成PNGの環境間比較](../evidence/phase9/regression/quality/pixels.json)ではChromiumとFirefoxのRGB・α差0。WebKit対両者のRGB平均絶対差は無加工2.051354、補正後1.712285、最大43・37、α差0。[Phase 8の測定](../evidence/phase8/regression/quality/pixels.json)と同傾向。環境間の差は透過PNGの判定に使わない。
3. [追加試験](../tests/phase9-pixels.mjs)は通常1440×1080と透過512×512、等倍・42.5%・150%・200%、無加工・明るさ+17の各16条件。出力寸法に揃えた編集用draft、完成proof、再描画output、PNG変換直前の同一Canvasのencodedを、それぞれ復号した生成PNGと照合。等倍無加工では原本も比較。標準Canvasでproof・output・encodedはいずれもα差0、乗算済みRGB最大差は[Chromium 0](../evidence/phase9/chromium-standard.json)、[WebKit 1.960785未満](../evidence/phase9/webkit-standard.json)、[Firefox 0](../evidence/phase9/firefox-standard.json)。**従来のα差0、乗算済み各色差2以下を維持**。軽量編集では縮小時に細線の差が出る。無加工150%の通常画像でdraftの最大差はWebKit 38、他2環境0。画面の表示密度や写真アプリの表示はこの測定に含まない。
4. **追加診断で不一致あり。** 比較用Canvasだけを willReadFrequently=true で確保すると、[WebKit](../evidence/phase9/webkit-frequent.json)の無加工透過150%・200%で、別面へのproof・output再描画と生成PNGの差がα1、乗算済みRGB最大2.988235…となり判定失敗。変換元そのもののencodedは全条件で基準内。[Chromium](../evidence/phase9/chromium-frequent.json)・[Firefox](../evidence/phase9/firefox-frequent.json)では再現しない。比較面の設定で結果が変わる点を未解決として記録。実際の出力先は標準Canvas。iPhoneのぼやけと同一原因とは断定できない。
5. [実配信のChromium](../evidence/phase9/live/chromium.json)・[WebKit](../evidence/phase9/live/webkit.json)・[Firefox](../evidence/phase9/live/firefox.json)で無加工150%のPNGをダウンロードし、再選択。各環境内で生成直後とハッシュ・全画素が一致。長押し写真保存、OS共有、WindowsとiPhoneの実際の差、ZETA掲載後は未確認。[比較画面](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/)

## 再現手順と失敗時の記録

Node 24、npm ci、Playwrightの3ブラウザーと依存、Python 3、Pillow、NumPy、curlを用意。再実行は隔離した作業コピーで行う。開発用Viteを localhost:4353 と 127.0.0.1:4356 で起動し、ベースを /story-showcase-studio/ とする。4354と4355の静的HTTPルートに staging-dist を phase-9/ として置き、過去の配信を試験用に phase-3/、phase-6c/、phase-7/、phase-8/ に複製。利用者の通常プロファイルは使わない。

```sh
npm run build
npm run staging
npm run unit
for t in type-ranges text-transform catalog design traceability phase9-assets; do node "tests/$t.mjs" || exit 1; done
mkdir -p evidence/phase9/regression/quality
cp evidence/phase7/quality/comparison.zip evidence/phase9/regression/quality/
node tests/phase9-regression.mjs
for t in phase9 phase9-render phase9-layers phase9-ui phase9-load phase9-recovery phase9-batch phase9-flows phase9-update phase9-pixels; do node "tests/$t.mjs" || exit 1; done
node tests/phase9-load.mjs --tall
python3 tests/phase9-audit.py
node tests/phase9-pages.mjs
BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/ node tests/phase9-flows.mjs
# 別条件の診断。記録したWebKitでは不一致で非ゼロ終了
node tests/phase9-pixels.mjs --read-often
```

- 旧工程は[回帰用スクリプト](../tests/phase9-regression.mjs)で保存先・URL・新しい操作名を調整。開発途中の隔離コピーでも実行。最終版で主要機能、負荷、画素とUIを再確認。配信後は全件バイト・主要操作のみ再試験。過去の試験全ファイルや全設定を総当たりしていない。個別実機判定は未実施。
- 初回は比較画像読込完了前の倍率変更で1440幅のまま保存。準備中の操作制限と待機を追加し再検査。フィルターのデータ検査漏れを修正して再試験。素材検査は持込粒子専用枠を収録数から除外。途中ビルドで遅延取得対象が404となったパネル試験とIPv4待受の異なる写真試験は、固定コピーと正しいポートで再実行。ビルドにチャンク500kB超とvaultの静的・動的import重複警告あり。
- 配信反映前の404は完了後に解消。Firefoxの初回HTTPSは証明書の発行元認識に失敗。隔離した一時プロファイルに実行環境の信頼済みCAを登録し、証明書検証を有効にして再実行。システムや利用者の設定は変更していない。通常の信頼チェーンで接続できる環境では追加設定不要。
