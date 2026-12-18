# Phase 6B　自動試験と測定

[集計結果](../evidence/phase6b/check.log) ｜ [単体試験](../evidence/phase6b/unit.log) ｜ [証跡一式](../evidence/phase6b) ｜ [報告と制約](PHASE_6B_REPORT.md)

Debian 13、Node 24.22.3、Playwright 1.66.0。Linuxのヘッドレス環境でChromium、WebKit、Firefoxを使用した。開発中に機能別の回帰試験を順次実行し、ビルド後に試し表示、スクロール、移行と手描き範囲を再検査した。通常ビルドとステージングビルド成功。単体試験はモデル5件、文字範囲4件、変形4件が合格。6A承認タグの仕様・対応表とそれぞれの先頭2列を照合し、確定182件のID・本文・順序に差分なし。

## 実描画と連続比較の時間

単位はms、各欄は中央値／最大。測定には他の試験を並行実行した時間帯を含む。スマートフォンの画面寸法とタッチ操作を模擬しており、端末のCPU、GPU、メモリ、Safariの実測値とは異なる。

|ブラウザー|単体180点|セット30組|一覧で6回切替|装飾の透過3倍PNGの最大α差／乗算済み色差|
|---|---:|---:|---:|---:|
|[Chromium 160.0.8195.19](../evidence/phase6b/chromium-art.json)|4.25／128.3|13.85／63.4|[98.5／179](../evidence/phase6b/trial/chromium.json)|0／0|
|[WebKit 27.2](../evidence/phase6b/webkit-art.json)|9／321|31／264|[153／692](../evidence/phase6b/trial/webkit.json)|0／1.882353|
|[Firefox 162.0](../evidence/phase6b/firefox-art.json)|5／202|16／156|[214.5／237](../evidence/phase6b/trial/firefox.json)|0／0|

- [描画試験](../tests/decor-gallery.mjs)は暗色台紙の描画開始から画素読み出し・走査・ハッシュ計算まで。単体は420×286、セットは800×1120を400×560で描画。明暗両方で画素が変化し、各ブラウザーで暗色の210結果に同一ハッシュなし。単体は900×110・110×900の縦横比、縮小、配色変更も検査。非空判定は視認性や意匠の主観的評価を保証しない。[作例一覧](PHASE_6B_CATALOG.md)。
- [操作試験](../tests/trial.mjs)は390×844でバロック、ロココ、ゴシック、アールデコ、薔薇、レースを連続選択。各クリック開始から候補名の表示後2フレームまで。自動操作の待機を含み、高精細な再描画の完了時間とは異なる。WebKitでは最長692msかかり、重い作品での応答は実機確認を要する。
- 試し表示中のIndexedDBスナップショットと完成プレビューのハッシュが試行前と一致。レースの試し表示と確定後は作品キャンバスのハッシュが一致。単体・セットの追加、差し替え、取り消し・やり直し、追従設定、直接追加、編集、リセット操作と、候補が蓄積しないことを検査した。全組み合わせの置き換えや全リセット種別の総当たりは行っていない。
- [スクロール試験](../tests/shelf.mjs)は320px幅で背景模様の末尾を選択。内側一覧は[Chromium](../evidence/phase6b/trial/chromium-scroll.json)と[WebKit](../evidence/phase6b/trial/webkit-scroll.json)で1158px、[Firefox](../evidence/phase6b/trial/firefox-scroll.json)で約1158.7px。確定、編集からの復帰、キャンセル後も内外のスクロール量とカテゴリを維持。検索・お気に入り表示は別途操作試験で確認。
- [320](../evidence/phase6b/trial/chromium-320-568.png)・[390](../evidence/phase6b/trial/chromium-390-844.png)・[430](../evidence/phase6b/trial/chromium-430-932.png)幅、[横向き844×390](../evidence/phase6b/trial/webkit-844-390.png)、[高さ縮小390×470](../evidence/phase6b/trial/webkit-390-470.png)で下部ナビの最小寸法44 CSS px以上、横あふれなし。戻るの左右切替も検査。開発途中に[WebKitで高さ復帰が遅れた画面](../evidence/phase6b/trial/webkit-before-resize-fix.png)を記録。再計測を追加し、検査も一律200ms待機から実際に下端が一致するまでの待機に変更。実機のIME、ホーム画面追加版、セーフエリアは未確認。

## 回帰と移行

[装飾見本](../evidence/phase6b/gallery)と[効果の回帰見本](../evidence/phase6b/fx-gallery)は同名のセット画像を上書きしないよう別ディレクトリに出力する。装飾の210ファイルと台帳の参照先の一致を集計試験で検証する。

- [カタログ検査](../tests/catalog.mjs)で文書06の180候補・12カテゴリ、基本図形21種、セット30組の名称・有効参照・構成重複、旧47素材レコードと4組の定義の完全一致を確認。[装飾試験](../tests/decor.mjs)は角保護・反復・対象追従・グループ・重ね順・マスク・SVG不正入力16例拒否等を検査。
- [装飾UI](../evidence/phase6b/decor-ui)ではローカル複製した6Aで彼岸花の密度を73にしてZIP出力。6Bで読み込み、Project v6、旧DB不変と完成プレビューのハッシュ一致を検査。PNG、WebP、限定SVG、作品内セット、JSONとZIP、IndexedDB復元を含む。任意の旧作品の表示を保証する網羅検査ではない。
- [効果](../tests/effects-gallery.mjs)は13カテゴリ100点・20組、固定シード、再配置、設定変更、背景と倍率。[描画回帰](../tests/effects.mjs)で12配置、重ね合わせ、保存・再読込、過大面の拒否と復帰を検査。[範囲操作](../evidence/phase6b/masks)は手描きの適用2・除外2、描き直し、削除、Undo／Redo、JSON・ZIPと再読込。軌跡はマウス操作で、端末の指入力は未確認。[従来の矩形操作](../evidence/phase6b/fx-ui)も検査。効果の再描画計測は各24標本。
- [文字組版](../tests/type.mjs)は各53検査。[画像処理](../evidence/phase6b/photo)では等倍の最大差0、補間・回転・反復・原本などを検査。2160×3840の画像試験でブラウザー子プロセス合計RSSの増分はChromium 97、WebKit 143、Firefox 93 MiB。実機の限界測定や長時間運転の検証は未実施。
- 代表作品で通常1倍と透過1・2・3倍を復号して比較。装飾3倍は2400×3360、効果3倍は2400×1680。従来の透過PNG基準であるα差0、各色の |C₁α₁−C₂α₂| / 255 が2以下を維持し、基準超過画素0。装飾の反復出力比較も差0。全210例の全倍率PNG比較や、利用者端末での保存経路別の比較は行っていない。

## HTTPS

[配信35ファイル](../evidence/phase6b/pages/files.json)の実バイトがビルドと一致。非公開の .nojekyll は配信リポジトリ上で照合。[Chromiumの連続比較・確定・保存](../evidence/phase6b/live/chromium.json)と[WebKitの効果編集・再読込・ZIP](../evidence/phase6b/pages/webkit-effects.json)に成功し、操作試験で外部送信やページ例外の検出なし。Firefoxはローカルで確認。6Aの公開35ファイルも配信前後でSHA-256一致。

## 再現手順

新しい作業コピーと空のブラウザープロファイルを用意。Node 24とPlaywrightの各依存ライブラリを使用する。今回のLinux環境では不足するWebKit依存を作業領域へ展開し、WEBKIT環境変数で公式MiniBrowserを起動するラッパーを指定した。標準環境では不要。

```sh
npm ci
npx playwright install --with-deps chromium webkit firefox
npm run build
npm run staging
npm run unit
node tests/type-ranges.mjs
node tests/text-transform.mjs
node tests/catalog.mjs
node tests/traceability.mjs
npm run dev -- --host 127.0.0.1 --port 4356 --bypass-lock
```

もう1つの端末で次を起動する。

```sh
npm run dev -- --host 127.0.0.1 --port 4353 --bypass-lock
```

ローカルの試験用ディレクトリ直下に、配信リポジトリのphase-3/とphase-6a/、今回のstaging-distをコピーしたphase-6b/を用意する。この親で python3 -m http.server 4354 --bind 127.0.0.1 を起動。作業コピーで次を実行する。

```sh
mkdir -p evidence/phase6b/photo
for test in decor-gallery decor decor-ui trial shelf effects-gallery effects effects-perf effects-ui masks type; do
  node "tests/$test.mjs" || exit 1
done
EVIDENCE=evidence/phase6b/photo/ node tests/photo.mjs
LOCAL_ONLY=1 node tests/check-phase6b.mjs
export BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6b/
node tests/check-pages.mjs
ENGINE=chromium node tests/trial.mjs
ENGINE=webkit node tests/effects-ui.mjs
node tests/check-phase6b.mjs
```
