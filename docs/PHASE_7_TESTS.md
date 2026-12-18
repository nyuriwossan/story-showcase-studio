# Phase 7　自動試験・実測・再現手順

[提出](PHASE_7_REPORT.md) ・ [証跡](../evidence/phase7) ・ [簡略実機票](PHASE_7_QUICK_CHECK.md)

Debian 13、Node 24.22.3、Playwright 1.66.0、Linuxヘッドレス。ビルド元 ed1e2dc。開発中に既存回帰群を順次実行し、最終コードでカタログ・データ・新規操作・同一ZIP画質比較を実行した。実機の合否は含まない。

|ブラウザー|実生成|起動 ms / 初期TTF|テーマ43回 ms|長文高さ|証跡|
|---|---|---|---|---|---|
|Chromium 160.0.8195.19|151件・188ページ|569 / 0|8.5|2509px|[描画](../evidence/phase7/chromium-gallery.json)・[データ](../evidence/phase7/chromium-data.json)・[操作](../evidence/phase7/ui/chromium.json)|
|WebKit 27.2|151件・188ページ|568 / 0|10|2509px|[描画](../evidence/phase7/webkit-gallery.json)・[データ](../evidence/phase7/webkit-data.json)・[操作](../evidence/phase7/ui/webkit.json)|
|Firefox 162.0|151件・188ページ|649 / 0|15|2509px|[描画](../evidence/phase7/firefox-gallery.json)・[データ](../evidence/phase7/firefox-data.json)・[操作](../evidence/phase7/ui/firefox.json)|

起動はローカル検証ビルドへの遷移から文字入力欄の表示まで各1回。公開Chromiumは919ms、初期TTF 0。43回は1ページのテーマ設定を順に展開する処理の合計で、書体の初回取得・画面描画を含めない。個別の生成・取得・描画・JPEG化を含む時間は各描画JSONのms。CPUや回線、実機メモリを模擬した上限保証はない。

## 検査範囲

- [単体結果](../evidence/phase7/unit.log)。既存モデル・文字範囲・変形・装飾台帳・要求表と[追加5試験](../tests/design.mjs)。43×98＝4,214組をNodeでデータ生成し、スキーマ、役割・画像参照、重複定義を検査。6種類の共有から秘密文字列、画像ID、持込参照を排除。不正フィールドを拒否。全組の見た目や全端末での適合を保証する検査ではない。
- [全カタログ](../tests/phase7-gallery.mjs)。各ブラウザーで43テーマ、98配置、10構成を実生成。720×960、見本は幅360、画像枠に工房の2原本を反復使用。見本文の枠超過・書体警告0。承認画像との視覚差分や利用者の意匠評価は別。
- [TMP01〜03・DATA01/04](../tests/phase7-data.mjs)。各29検査。1,200字、固定枠1,900字の超過、短文、入力画像0〜複数、ページ複製、固定と部分配色・書体再連動、未配置復帰、デザイン再読込、IndexedDB・JSON・ZIP、8寸法、透明と通常背景の1〜3倍PNGの寸法と画素。実際の文字が枠を超える場合はプレビューと出力の警告を確認する。
- [新規操作](../tests/phase7-ui.mjs)。320×568、390×844、430×932、844×390、390×470、1280×860。上部・ダイアログ・設定欄の横超過0、モバイルの新規ボタン44×44。キャンセル後の保存スナップショット一致。自由HEX指定後のテーマ選択、構成3ページ、試し表示、単一・選択・全作品への適用、履歴、再読込、透明・任意サイズ、原寸画像。高さ縮小はキーボード相当。公開後は[Chromiumで再実行](../evidence/phase7/live7/chromium.json)。
- [パネル](../evidence/phase7/panel)・[連続比較](../evidence/phase7/trial)・[入力](../evidence/phase7/ime)・[効果](../evidence/phase7/fx-ui)・[手描き](../evidence/phase7/masks)・[装飾と旧版移行](../evidence/phase7/decor-ui)。3環境とも旧6Cで編集したZIPを新領域に読み込み、旧版保存レコードと移行前後の完成プレビューが一致。モバイルの左右・開閉、比較とキャンセル、差し替え、履歴、IME模擬も確認。
- [組版53項目](../tests/type.mjs)、[写真](../evidence/phase7/photo)、装飾・効果の描画、SVG、通常PNGと透過1〜3倍の再読込で許容外0。書体と枠の合成12条件のα差0、乗算済みRGB最大差はChromium 0、[WebKit 1.961以下](../evidence/phase7/webkit-links.json)、Firefox 0。従来のα差0・乗算済みRGB差2以下を継続。

## 画質調査とPhase 9引き継ぎ

[Phase 2調査](IMAGE_QUALITY.md)・[再調査](PHASE_2_REVIEW.md)・[比較ページ](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-7/quality/)を参照。[同一ZIP](../evidence/phase7/quality/comparison.zip) に [原本](../tests/media/detail.png) 1440×1080を配置。ページ2160×1620、中心1080,810、画像2160×1620、内部100%、回転なし、拡大150%、PNG 1倍。無加工と明るさ+17を比較。[原本・ZIP・PNGのSHA-256](../evidence/phase7/quality/hashes.json) ・ [復号画素](../evidence/phase7/quality/pixels.json)

|比較|異なる画素数 / 3,499,200|RGB最大差|RGB平均絶対差|α最大差|
|---|---:|---:|---:|---:|
|Chromium対Firefox・両条件|0|0|0|0|
|WebKit対他2環境・無加工|1,925,604|43|2.0514|0|
|WebKit対他2環境・明るさ+17|1,769,800|37|1.7123|0|

ブラウザー間で実際のPNG画素差が生じた。各環境内では[原本直接描画との比較](../tests/photo.mjs)で enlargement と layerScale.up の最大差0。無加工拡大ではブラウザー標準の補間結果の違いと整合する。工房が低解像度プレビューを再拡大した証拠はない。異なるブラウザー間の比較と同一環境での透過PNG再読込の基準を分けた。iPhoneの報告と同じ原因か、差がぼけとして見えるかは未判定。画像補間・色調処理を変更していない。

Phase 9では同じZIPをiPhone 16eとWindowsで開き、OS・ブラウザー・DPR・閲覧倍率を記録。編集表示、完成表示、生成直後PNG、OS保存後を分け、同じFileをiPhone長押し、ダウンロード、OS共有、PCダウンロードで保存して再読込する。形式・寸法・ハッシュ、同じ細線領域の100／200／400%表示、αと乗算済みRGB、差分位置・再現回数を照合。選択時の再変換や写真アプリ補間を区別。[詳細手順](PHASE_7_HANDOFF.md)を継承。

## 再現

npm ci後にPlaywrightの3ブラウザーを準備。今回WebKitの不足ライブラリを一時展開し、WEBKIT環境変数に同じ公式MiniBrowserとライブラリ探索パスを使うラッパーを指定。標準環境は npx playwright install --with-deps で準備する。

```sh
npm run build
npm run staging
npm run unit
for t in type-ranges text-transform catalog traceability design; do node tests/$t.mjs || exit 1; done
npm run dev -- --host 127.0.0.1 --port 4356
```

別端末で同じ開発サーバーを4353番でも起動。検証用HTTPルートに staging-dist を phase-7/ として、承認版の phase-6c/ と phase-3/ を同階層に用意し、python3 -m http.server 4354 --bind 127.0.0.1 を起動する。

```sh
mkdir -p evidence/phase7/photo
EVIDENCE=evidence/phase7/photo/ node tests/photo.mjs
for t in type effects decor font-links panel decor-ui trial ime effects-ui masks phase7-data phase7-gallery phase7-ui phase7-quality; do node tests/$t.mjs || exit 1; done
python3 tests/phase7-compare.py
node tests/check-pages.mjs
BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-7/ ENGINE=chromium node tests/phase7-ui.mjs
```

比較用PythonはPillow・NumPyを使用。開発中は一部の回帰を同内容の4353番コピーで実行。最初の組版試験は試験サーバーにtests/mediaがなくHTMLを受信して失敗。画像をそろえて再実行した。共有試験で検出した可変ブロックの高さ計算を修正し再検査。Viteのチャンクサイズ警告あり。実端末の入力、長押し、メモリ上限、サービス実測は合格に含めない。
