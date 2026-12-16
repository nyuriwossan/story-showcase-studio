# Phase 3　自動試験・視覚回帰記録

追加修正の結果は[再試験記録](PHASE_3_REVISION_TESTS.md)を参照。以下は初回提出時の記録。

対象は [実装6740bc8](https://github.com/nyuriwossan/story-showcase-studio/commit/6740bc8643cffaa75739c9c76ec9d4b98b0cbc16) と [配信c8f6295](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/c8f6295f3c2fd30b9b56e6a12b0671a8eba325c6)。提出コミットで試験と資料を補完。Linux、Node 24.22.3、Playwright 1.66.0、Chromium 160.0.8195.19、WebKit 27.2、Firefox 162.0。[条件表](12_TEST_ACCEPTANCE_CRITERIA.md)から今回検査した範囲だけを記載する。**実機・人による受入は未了。**

## 検査の範囲と結果

|対象|結果|記録|
|---|---|---|
|仕様・データ|原本14件と照合。正式仕様と対応表の182件のID、本文、順序、7列を検査。モデル5件と範囲4件が成功|[照合](../evidence/phase3/traceability.log)・[モデル](../evidence/phase3/unit.log)・[範囲](../evidence/phase3/ranges.log)|
|TXT01〜04、T01〜05、UI03、DATA04、EXP01のPNG|[組版試験](../tests/type.mjs)で各ブラウザー53項目が成功。個別の判定内容は下記。検査には同じ入力の異なる枠寸法・方向を含む|[Chromium](../evidence/phase3/chromium-type.json)・[WebKit](../evidence/phase3/webkit-type.json)・[Firefox](../evidence/phase3/firefox-type.json)|
|IME模擬・ZIP移行・書体持込・9カテゴリ|[文字UI試験](../tests/type-ui.mjs)が3環境で成功。390×844 CSS px、計測した表示中のボタン・選択・入力・開閉部は最小44px、パネル横あふれ0|[Chromium](../evidence/phase3/mobile/chromium.json)・[WebKit](../evidence/phase3/mobile/webkit.json)・[Firefox](../evidence/phase3/mobile/firefox.json)|
|取得失敗と端末キャッシュ|[通信遮断試験](../tests/type-fonts.mjs)が3環境で成功。TTF取得を一時失敗させ、警告→再確認→読込成功→再起動時のTTF再取得なし。最近・お気に入り復元、壊れたWOFFの拒否も確認|[Chromium](../evidence/phase3/chromium-font-cache.json)・[WebKit](../evidence/phase3/webkit-font-cache.json)・[Firefox](../evidence/phase3/firefox-font-cache.json)|
|E01〜13・I1〜6|3環境で各13件と6件が成功。保存失敗、レイヤー操作、復元、画像取込と旧作品を含む。E11のタッチドラッグ・ピンチの実行はChromiumに限定|[編集](../evidence/phase3/editor)・[画像](../evidence/phase3/images)|
|小画面・横画面|320、390、430、568、844、932px幅で画像設定側の各101対象を調査。検出した領域不足・重なり・あふれなし。v2同士の再読込試験は除外し、v2→v3移行を別途検査|[Chromium](../evidence/phase3/ui/chromium.json)・[WebKit](../evidence/phase3/ui/webkit.json)|
|ビルド・配信|TypeScriptと両ビルド成功。主JS約585kBのサイズ警告あり。gh-pagesの差分36件はすべてphase-3/。制御用.nojekyllを除く35件をHTTPSで取得し全バイト一致。旧3 URLのindex.htmlも承認版と一致|[配信物のSHA-256](../evidence/phase3/pages/files.json)・[旧URL](../evidence/phase3/pages/old-index.log)|
|配信先WebKit|実URLで編集、模擬入力、再読み込み、9カテゴリと画面6幅を確認。公開先の試験では旧版への書き込み・持ち込み操作を省いた|[文字](../evidence/phase3/pages/webkit.json)・[画像とUI](../evidence/phase3/live-review/pages/webkit.json)|

## 文字位置・欠落・入力

- **T01・T02**　[layout.ts](../src/editor/type/layout.ts)の実測結果を検査。「12月、君と」「『約束』を交」「わす。」の3列。先頭の12は回転0の1枡。右から左へ進み、親「約束」の2字は同じ列で色が一致。読み4字の全参照がUTF-16の範囲 [7,9) を指し、親より右、中心が揃う。親の傍点を抑え、他の傍点は残す。横組み「花房」の上ルビと明示縦中横「AI」も検査。「冬の夜に君と『約束』ー🌙12月、A。」に改行と「花房」を加え、縦横各4〜9枡で行頭の、。』ーと行末の『を避けて全文を保持。
- **T03**　[settings.ts](../src/editor/type/settings.ts)の結合濁点・ZWJ絵文字・異体字を3書記素として検査。範囲外の親を拒否。挿入、削除、親の置換、交差する書式の解除、同字反復時のキャレットを[単体試験](../tests/type-ranges.mjs)で確認。[入力部](../src/editor/type/Tools.tsx)で未確定の本文を保存せず、冒頭に「初」を確定後、カーソル1・ルビ開始2→3、Undo／Redoを確認。実際の日本語キーボードの挙動は未確認。
- **T04**　[fonts.ts](../src/editor/type/fonts.ts)で書体未読込からの2倍出力、8書体の読み込み、例文の収録確認、Loraに「日本語」を指定した場合の3文字の欠字警告、参照先のない書体での出力中止を確認。TTF・OTF・WOFF・WOFF2を取り込み、適用した持込書体の参照を再読み込み後にも確認。[書体台帳](PHASE_3_FONTS.md)参照。
- **T05・UI03**　32字の「夢」を210×100枠に縮小し、下限34では34であふれを検出。先頭の自動高さブロックを長文に変えると後続ブロックの開始位置が下がる。欧文AVAは一続きで計測。
- **TXT03・DATA04**　[Markdown](../src/editor/type/markdown.ts)で見出し1〜3、太字・斜体・打ち消し、リスト2種、引用、区切り、表の2セル、独自ルビを変換。scriptと画像記法を含む行を残し、掲載用原文が一致。リッチテキストをJSON・ZIP往復。ローカルで承認済みPhase 2の作品ZIPを生成し、v3で開いた例のキャンバスのハッシュが移行前と一致、旧DBの作品も不変。

## PNGと視覚回帰

完成面と、書き出してデコードした同寸PNG（600×640）の全画素を比較。表は最大絶対差を「α ／ 乗算済みRGB」の順で示す。RGBは各チャンネルにαを掛けて255で割った値。判定はα差0、乗算済みRGB差2以下。2倍の透過PNGはデコードして1200×1280を確認。

|入力|Chromium|WebKit|Firefox|
|---|---|---|---|
|[縦書き・ルビ・部分装飾](../evidence/phase3/webkit-vertical.png)|0 ／ 0|0 ／ 0|0 ／ 0|
|[同じ文字を透過出力](../evidence/phase3/webkit-vertical-alpha.png)|0 ／ 0|0 ／ 1.8824|0 ／ 0|
|[透過画像・半透明帯・同じ文字](../evidence/phase3/webkit-composite.png)|0 ／ 0|0 ／ 1.9137|0 ／ 0|
|[別画像をαマスクとして適用・半透明帯・同じ文字](../evidence/phase3/webkit-masked.png)|0 ／ 0|0 ／ 1.9608|0 ／ 0|

マスク適用前後でWebKitのα合計が57,853,400から27,168,403に減ったことも検査した。画像のハッシュ一致だけで組版を判定せず、上記の位置と親への参照も検査した。

[文字装飾](../evidence/phase3/webkit-effects.png)は標準、指定17方式、打ち消しを別々に描画。WebKitで非透明画素は標準5,034、縁取り9,853、二重縁取り12,880、かすれ2,883。半透明のα合計は1,050,897から473,748に減少。[背面](../evidence/phase3/webkit-plates.png)のすりガラスは背景の白黒縞の黒部分を測定し、外側の赤成分0に対し内側164を確認。[特殊配置](../evidence/phase3/webkit-paths.png)は「星の庭」「Lunar Sky」の各6方式。作例を見て円弧の字の重なりや内側発光の見え方を修正し、再採取した。各効果の全パラメーター・重ね順の組合せ、実機の美観の合否は未確定。

## Phase 2からの画質回帰

[比較試験](../tests/review.mjs)で承認タグと本実装を並べ、同じテスト画像で等倍、小数位置、76%配置、サイズ変更、回転、大画像を確認。WebKitとChromiumで原本ハッシュ、各測定値（時間・メモリを除く）と明るさ・コントラスト・彩度・色相・色温度・色かぶりの6種の色調結果が版間で一致。6種の基準計算に対する平均絶対誤差の最大はWebKit約0.002688、Chromium約0.000191。これは各版と基準計算の誤差。[WebKit比較](../evidence/phase3/compare/webkit.json)・[Chromium比較](../evidence/phase3/compare/chromium.json)・[3環境の画像試験](../evidence/phase3/photo)。

実機での数値的な画素比較、保存経路別の厳密な比較、巨大画像のメモリ限界は後続QAへ引き継ぐ。LinuxのRSSから端末の上限を推定しない。[実機確認票](PHASE_3_QUICK_CHECK.md)・[既知の制約](PHASE_3_LIMITATIONS.md)。

## 再現方法

試験は証跡のファイルを更新する。別の作業コピー・テスト用ブラウザーで実行する。証跡だけを再集計する場合は同じバージョンのNodeで npm ci と npm run staging を済ませ、[集計スクリプト](../tests/check-phase3.mjs)を実行する。[提出時の集計](../evidence/phase3/summary.log)参照。

1. Node 24で npm ci。npx playwright install --with-deps chromium webkit firefox を実行。実行ファイル変更時は CHROMIUM、WEBKIT、FIREFOX を指定する。今回のWebKitはLinuxの依存ライブラリを別途配置して起動。
2. npm run build と npm run staging。開発用のdistは配信しない。Phase 3の作業コピーで npm run dev -- --host 127.0.0.1 --port 4353、phase-2-approved の別コピーで npm ci 後に同様に4355番で起動。
3. ステージングリポジトリのphase-1/ と phase-2/、今回のstaging-distをphase-3/ として同じテスト用ディレクトリに配置。そこで python3 -m http.server 4354 --bind 127.0.0.1 を起動する。
4. 持ち込み試験は public/test.ttf と、端末上のC059-Roman.otf、test.woff、Inter.woff2を使用。別のローカルファイルは環境変数 TEST_OTF、TEST_WOFF、TEST_WOFF2 で指定できる。いずれも試験用で再配布しない。今回はPythonのfontToolsでpublic/test.ttfのコピーをWOFF形式に変換した。
5. 以下をリポジトリのルートで実行する。末尾の配信先検証はGitHub Pagesが該当ビルドを配信している場合に限り同じ結果となる。

```sh
npm run unit
node tests/traceability.mjs
node tests/type-ranges.mjs
node tests/type.mjs
node tests/type-ui.mjs
node tests/type-fonts.mjs
mkdir -p evidence/phase3/compare evidence/phase3/photo
EVIDENCE=evidence/phase3/compare/ PHASE2_BASE=1 node tests/review.mjs
EVIDENCE=evidence/phase3/photo/ node tests/photo.mjs
BASE=http://127.0.0.1:4354/phase-3/ EVIDENCE=evidence/phase3/editor npm test
EVIDENCE=evidence/phase3/images node tests/images-ui.mjs
BASE=http://127.0.0.1:4354/phase-3/ ISOLATED=1 EVIDENCE=evidence/phase3/ node tests/review-ui.mjs
node tests/check-pages.mjs
BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-3/ ENGINE=webkit node tests/type-ui.mjs
BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-3/ ENGINE=webkit EVIDENCE=evidence/phase3/live-review/ node tests/review-ui.mjs
node tests/check-phase3.mjs
```

初回のビルドでは書体解析の遅延読込で比較画面の単一ファイル出力に失敗したため、比較画面側の分割を無効化。入力欄へのフォーカスで下部パネルがずれる問題を調整した。テスト側ではモジュール解決、JSONのキー順依存、ラベルの重複指定を改め、欠落書体を実際の出力中止で判定するよう修正後に再試験した。
