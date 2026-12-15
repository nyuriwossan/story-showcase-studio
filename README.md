# 作品紹介画像工房 — Story Showcase Studio

[Phase 1 検証版を開く](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-1/) ｜ [iPhone 確認票](docs/PHASE_1_DEVICE_CHECKLIST.md) ｜ [実装報告](docs/PHASE_1_REPORT.md)

画像・文字・図形をページや縦積みブロックに配置するブラウザー編集ツールです。現在は編集・保存基盤のレビュー段階です。端末内で動作し、アカウントは不要です。検証には公開可能な試験画像を使ってください。

![PCの編集画面](evidence/phase1/pages/webkit-desktop.png)

## はじめに

1. 初回はオリジナルの表紙「星降る湖の夜」を開きます。空の作品は左上のフォルダーから「作品を新規作成」を選びます。中央の作品名は編集できます。
2. PC は左から追加、中央でドラッグ、右で調整します。スマートフォンでは下の「追加」「レイヤー」「編集」「ページ」を切り替えます。選択枠の四隅で拡縮し、上の丸で回転します。数値の X と Y は中心座標です。
3. ページのサイズは「ページ設定」、縦積みの追加は「ブロックを追加」を使います。ブロックを選ぶとその中に新規レイヤーが入ります。「配置先」で既存レイヤーも移せます。
4. 上部の保存アイコンから手動版を残せます。最新の編集は自動保存され、次回起動時に再開します。「ファイル」から別作品を開いたり、ZIP に退避したりできます。JSON に元画像は入りません。
5. 「書き出し」でページと解像度を選び、PNGを生成します。「完成画像を表示」で画像を長押しできます。透過時は背景色だけを省きます。全面画像がある場合はロックを外して非表示にしてください。

PC のショートカットは Ctrl（Mac は ⌘）と Z で取消、Shift+Z でやり直し、S で手動保存、D で複製、G でグループ化、Shift+G で解除。矢印で1px、Shift併用で10px移動。Delete で削除します。入力中は文字編集を優先します。

## 資料

[データモデル](docs/03_DATA_MODEL.md) ｜ [技術選定](docs/ARCHITECTURE_DECISION.md) ｜ [全167要求](docs/REQUIREMENTS_TRACEABILITY.md) ｜ [試験結果](docs/PHASE_1_TEST_RESULTS.md) ｜ [制約と申し送り](docs/PHASE_2_HANDOFF.md) ｜ [配信情報](docs/STAGING.md)

## ローカル起動

Node 24 と npm を使用します。開発時は npm ci の後に npm run dev を実行します。検証ビルドの再現手順は次のとおりです。

    npm ci
    npm run unit
    node tests/traceability.mjs
    npm run build
    npm run staging
    python3 -m http.server 4351 --bind 127.0.0.1 --directory staging-dist

http://127.0.0.1:4351/ を開きます。ステージング用ファイルは既存の Phase 0 の下に配置する構成です。両画面をローカルで往復する場合は npm run build の後に npm run preview を起動し、http://127.0.0.1:4173/story-showcase-studio/ を使います。端末の画像処理には HTTPS またはループバックを使ってください。

別ターミナルで npx playwright install --with-deps chromium webkit firefox の後に npm test を実行します。対象はポート4351の検証ビルドです。BASE、EVIDENCE、ENGINE、CHROMIUM、WEBKIT、FIREFOX は任意で指定できます。詳細は試験結果を参照してください。

## Phase 0 の保持

[承認済みの検証ページ](https://nyuriwossan.github.io/story-showcase-studio-staging-/) ｜ [タグ phase-0-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-0-approved) ｜ [実機19項目](docs/DEVICE_CHECKLIST.md) ｜ [試験記録](docs/PHASE_0_TEST_RESULTS.md)

phase-0.html と単体確認用 preview.html は旧試作です。元の版はタグで再現できます。従来の保存領域とファイルを維持し、自動変換はしません。旧試作の「操作比較」からは「編集画面に戻る」で復帰できます。試験用の lake.webp と dusk.png はオリジナル素材。test.ttf は Liberation Serif Regular、SIL OFL 1.1（public/OFL.txt）です。
