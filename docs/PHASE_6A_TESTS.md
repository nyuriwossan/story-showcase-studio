# Phase 6A　自動試験と測定

[集計](../evidence/phase6a/check.log) ｜ [単体試験](../evidence/phase6a/unit.log) ｜ [証跡一式](../evidence/phase6a) ｜ [報告・未確認項目](PHASE_6A_REPORT.md)

Debian 13、Node 24.22.3、Playwright 1.66.0、ヘッドレス。開発・ステージングの両ビルド成功。Viteはステージングの主JSが約710 kB（gzip約235 kB）で500 kB超の警告あり。手続き図案のコードは初期バンドルに含み、個別画像のダウンロードはない。サムネイルは表示付近でのみ生成。

## 実描画と性能

|ブラウザー|設定変更後 中央値／最大 ms|同じ設定で再描画 中央値 ms|スマホ模擬でセット追加 ms|透過3倍 最大α差／乗算済みRGB差|
|---|---:|---:|---:|---:|
|[Chromium 160.0.8195.19](../evidence/phase6a/chromium-perf.json)|8.3／89.9|3.95|982|0／0|
|[WebKit 27.2](../evidence/phase6a/webkit-perf.json)|17／134|3|410|0／1.882353|
|[Firefox 162.0](../evidence/phase6a/firefox-perf.json)|12／52|4|430|0／0|

- [描画測定](../tests/effects-perf.mjs)は他のブラウザー試験と分け、390×844の画面、800×1120の論理面、390×546のdraftで実行。「深海の夢」「桜月夜」「電脳世界」「濃霧」の最前層シードを各6回変更。全層の描画と画素読出しを計時した24標本。UIイベントやPNGの時間は含まない。再描画時も歪みは再計算。最大値ではコマ落ちし得る。
- セット追加は[操作試験](../tests/masks.mjs)でマスク付きレイヤーに「深海の夢」を重ね、クリック開始から編集欄表示と2フレーム待機までの単発値。自動スクロール等も含み、並行試験の負荷あり。配信版Chromiumでは443 ms。スマートフォン実機での測定は未実施。
- [素材検査](../tests/effects-gallery.mjs)で仕様表の100行とID・カテゴリ・名前を照合し、20組の名称・構成重複・参照を検査。全素材で初期値検証、固定時の画素ハッシュ、再配置、最大径等の変更、暗・明・透明下地での変化、論理点の倍率前後の一致、全セットの合成を検査。FX072は縞を下地に加えた。ハッシュによる重複検査は視覚評価とは別。全パラメーター・全倍率の総当たりは行っていない。[Chromium](../evidence/phase6a/chromium-gallery.json)・[WebKit](../evidence/phase6a/webkit-gallery.json)・[Firefox](../evidence/phase6a/firefox-gallery.json)。
- [描画回帰](../tests/effects.mjs)は各ブラウザー149記録。12配置、倍率とDPR、領域除外、合成、セット、素材参照、保存・復元・JSON・ZIP、過大面の拒否と復帰など。通常と透過の代表作品でPNGを復号し、透過は従来のα差0、各色の |C₁α₁−C₂α₂| / 255 が2以下を維持。表の値は効果試験2400×1680。装飾試験の通常1倍、透過1・2・3倍でも基準超過0。全100素材を各倍率で個別にPNG比較した結果ではない。
- [操作証跡](../evidence/phase6a/masks)は検索、お気に入り、使用履歴、素材差し替え、適用2・除外2、描き直し、削除、Undo／Redo、再読込、JSON・ZIP往復を含む。模擬画面の手描き軌跡はマウス入力。素材選択にタップも使用。描画側で中心拒否、発光除外、フェード差を確認。旧矩形操作は[別試験](../evidence/phase6a/fx-ui)。基本パネルに横あふれなし、表示操作の最小寸法44 CSS px。
- [装飾UI](../evidence/phase6a/decor-ui)ではローカル複製のPhase 5で薄霧v1の密度を73にしてZIP出力し、v6へ移行。各ブラウザーで移行前後の完成プレビューSHA-256一致・旧DB不変。旧版の全作品を網羅する保証ではない。図形21、装飾26、枠伸縮・連動、SVG不正16例拒否、組版各53検査、[原本・画像処理](../evidence/phase6a/photo)で等倍identity最大差0を確認。2160×3840の画像試験でブラウザー子プロセス合算RSSの増分はChromium 93、WebKit 147、Firefox 98 MiB。効果専用のメモリ量や端末上限とは異なる。
- 初回にWebKitの装飾PNG読み取りでNotReadableErrorを観測。原因未確定、同じ判定条件の再実行で完了。範囲種別の読み上げ名を追加。手描きガイドが共通SVG指定で18pxに縮む不具合は専用CSSで修正し、3ブラウザーでガイド寸法と紙面寸法の差が3px未満であることを再検査。開発中に順次試験し、最終配信ビルドで範囲UIを再試験。
- [HTTPS照合](../evidence/phase6a/pages/files.json)と配信版[Chromiumの範囲・検索・セット操作](../evidence/phase6a/pages-masks/chromium.json)、[WebKitの既存操作・保存](../evidence/phase6a/pages/webkit-effects.json)が完了。操作試験中の外部送信・ページ例外の記録なし。Firefoxはローカル検証。

## 再現

空の試験用ブラウザーと作業コピーを使う。Node 24とPlaywrightの依存ライブラリを準備。今回の環境はWebKitの不足ライブラリを作業領域に展開し、WEBKIT変数で公式MiniBrowserを呼ぶラッパーを指定した。標準環境では不要。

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
npm run dev -- --host 127.0.0.1 --port 4356
```

別端末で4353にも同じ開発版を起動する。ローカルにgh-pagesのphase-3/、phase-5/とstaging-distのコピーphase-6a/を同じ親に用意し、その親で python3 -m http.server 4354 --bind 127.0.0.1 を実行。既存配信先への書き込みは不要。

```sh
npm run dev -- --host 127.0.0.1 --port 4353 --bypass-lock
```

各サーバーが起動したら別端末から実行する。

```sh
mkdir -p evidence/phase6a/photo
for test in effects-gallery effects effects-perf decor type effects-ui decor-ui masks; do
  node "tests/$test.mjs" || exit 1
done
EVIDENCE=evidence/phase6a/photo/ node tests/photo.mjs
LOCAL_ONLY=1 node tests/check-phase6a.mjs
export BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6a/
node tests/check-pages.mjs
ENGINE=chromium node tests/masks.mjs
ENGINE=webkit node tests/effects-ui.mjs
node tests/check-phase6a.mjs
```
