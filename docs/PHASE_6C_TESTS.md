# Phase 6C　試験結果と再現方法

[集計](../evidence/phase6c/check.log) ｜ [単体検査](../evidence/phase6c/unit.log) ｜ [全証跡](../evidence/phase6c) ｜ [実機確認票](PHASE_6C_QUICK_CHECK.md)

Debian 13、Node 24.22.3、Playwright 1.66.0、Linuxヘッドレス。Chromium 160.0.8195.19、WebKit 27.2、Firefox 162.0。通常・検証用ビルド成功。モデル5件、文字範囲4件、変形4件、カタログと仕様対応表の検査が合格。承認タグと仕様書・対応表のIDと本文を順に比較し、確定182件と別管理のUX6Bの2行を維持した。

## 3ブラウザーでの結果

|項目|確認内容・結果|証跡|
|---|---|---|
|書体・スタイル|60書体のID・内部名・ハッシュに重複なし。起動時のTTF要求0。全件の字形・実描画と30スタイルを2背景で検査。各群の濃色背景でのハッシュ重複0。見本文の警告・枠あふれ0|[検査](../tests/font-gallery.mjs)、[見本90点](../evidence/phase6c/specimens)|
|書体変更と合成|Klee One＋Allura、Dela Gothic One＋Space Mono。縦横、自動拡張、半透明帯、追従するDC002と吹き出しDC151、通常・透過・透過2倍の各12条件。破損した書体では警告を受諾しても出力停止|[試験](../tests/font-links.mjs)、[WebKit](../evidence/phase6c/webkit-links.json)|
|文字と保存|53項目。縦組み、約物・禁則、ルビ、傍点、縦中横、混植、書記素、欠字、縮小、マスク・画像・帯、JSON・ZIP等。IMEイベントを模擬し変換中の未確定入力、確定時のルビ・太字範囲移動、Undo／Redo、スタイル適用後の範囲維持、自作保存・再利用、TTF持込と復元を確認|[組版](../tests/type.mjs)、[入力](../evidence/phase6c/ime)|
|操作パネル|320×568、390×844、430×932、844×390、390×470。開閉、倍率維持、下部ボタン44px以上、前回の高さ・検索・スクロール・装飾候補保持。試し表示中も保存作品・完成プレビューが一致。破損TTFの再取得とTTF通信を止めた再読込に成功|[寸法と画面](../evidence/phase6c/panel)、[左右切替と比較](../evidence/phase6c/trial)|
|図形・装飾|21図形、180装飾、30セット、横長・縦長・小サイズ、四隅・追従。危険SVG16例拒否。6Bで彼岸花を追加・編集した作品ZIPを移行し、前後の完成プレビューが同一。旧領域の保存記録に差分なし|[一覧](../evidence/phase6c/gallery)、[移行と操作](../evidence/phase6c/decor-ui)|
|エフェクト・画像|100効果・20セット、手描き複数範囲、除外、合成、素材の比較・差し替え、履歴・リセット、IndexedDB・JSON・ZIP。原本の同一性と写真加工の回帰も確認|[効果](../evidence/phase6c/fx-gallery)、[範囲](../evidence/phase6c/masks)、[写真](../evidence/phase6c/photo)|
|出力|装飾と効果の通常、透過1・2・3倍。α差0、既存の許容外画素0。書体変更と枠の試験はα差0、乗算済みRGB最大差がChromium 0、WebKit 1.961以下、Firefox 0。透過の許容値2を維持|[集計処理](../tests/check-phase6c.mjs)、[PNG](../evidence/phase6c/alpha1.png)|

開発中に機能別試験を順次実行した。T20で見つかった非対応ウェイトを修正して全見本を再検査。開発サーバーの再読込で中断した効果試験も再実行した。IME試験はRedo後の保存完了を待ってから比較対象を取得するように修正した。最終ビルドでパネルと入力を再検証。各書体の全グリフ・全組み合わせ、実機IME、端末版Safariの実装差を網羅する試験ではない。

## 時間と容量

単位はms。中央値／最大。書体の初回はローカルの開発サーバーから取得し、照合・解析・登録・キャッシュ保存を含む。各言語30件の逐次測定。直後の同一書体の再利用は全ブラウザーで中央値0、最大1以下。計時分解能以下を含む。単独の書体見本試験で登録済みの最大は8件。使用中の書体は保持するため任意の作品での上限値ではない。

|ブラウザー|日本語初回|欧文初回|書体の連続比較4回|素材の連続比較6回|
|---|---|---|---|---|
|[Chromium](../evidence/phase6c/chromium-fonts.json)|205.5／954.6|74.7／248.9|341.5／514|270.5／330|
|[WebKit](../evidence/phase6c/webkit-fonts.json)|199.5／1468|110／350|996.5／1453|733／1252|
|[Firefox](../evidence/phase6c/firefox-fonts.json)|332／1199|91／203|559.5／668|272.5／318|

書体比較は390×844でタップ開始から確定可能になり描画2フレームを待つまで。Hina Mincho、Zen Old Mincho、Hina Mincho、Klee Oneの順。[公開HTTPSのChromium](../evidence/phase6c/live-panel/chromium.json)では1243、909、312、1488ms。初回の大きな日本語TTFは回線により待ち時間が延びる。試験の並行実行と自動操作の待ち時間を含む。実機のCPUや通信速度は模擬していない。

TTF合計150,141,600バイト、最大15,230,032バイト。権利原文込み150,406,747バイト。検証版全体156,821,405バイト、旧版を含む配信ツリー319,425,284バイト。非圧縮の合計。主JSは786,031バイト、遅延読込の書体処理JSは356,104バイト。Viteの大きいチャンクに対する警告あり。GitHubの[通常ファイル100MiB制限](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github)と[Pages公開サイト1GB制限](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)内。月間帯域100GBのソフト制限に留意する。

## 配信後の検査

[配信版](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/e789601f32534a38c9d277be3f7870367f52baf9)は phase-6c/ 配下の140ファイル追加のみ。空の .nojekyll を除いた[139ファイルのバイトとSHA-256](../evidence/phase6c/pages/files.json)をローカルビルドと照合。6Bの35ファイルは[承認時](../evidence/phase6c/pages/before-6b.json)と[6C配信後](../evidence/phase6c/pages/after-6b.json)のSHA-256が一致。HTTPSでは[Chromiumのパネル](../evidence/phase6c/live-panel)、[素材比較](../evidence/phase6c/live)、[WebKitの効果操作](../evidence/phase6c/pages/webkit-effects.json)を実行した。

## 再現

空のプロファイルを使用。今回のLinuxでは不足したWebKit依存ライブラリを作業領域に用意し、WEBKIT環境変数で公式MiniBrowserのラッパーを指定した。標準構成では不要。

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

別端末で同じ開発サーバーを4353番にも起動する。ローカルの試験用ディレクトリ直下に配信リポジトリの phase-3/ と phase-6b/、今回の staging-dist をコピーした phase-6c/ を用意し、親で python3 -m http.server 4354 --bind 127.0.0.1 を実行する。今回の最終パネルとIME試験は同じ構成の4357番をBASEに指定した。以下は作業コピーで実行する。

```sh
mkdir -p evidence/phase6c/photo
for test in type font-gallery font-links ime panel decor-gallery decor decor-ui trial shelf effects-gallery effects effects-perf effects-ui masks; do
  node "tests/$test.mjs" || exit 1
done
EVIDENCE=evidence/phase6c/photo/ node tests/photo.mjs
LOCAL_ONLY=1 node tests/check-phase6c.mjs
export BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6c/
node tests/check-pages.mjs
ENGINE=chromium node tests/panel.mjs
ENGINE=chromium node tests/trial.mjs
ENGINE=webkit node tests/effects-ui.mjs
node tests/check-phase6c.mjs
```

実機の厳密な画素比較、写真・ファイル等の保存経路別比較、大容量画像でのメモリ限界、長時間運用、ホーム画面版、キーボードとセーフエリアは別途確認する。画面高を縮めた試験はソフトキーボードそのものを起動していない。
