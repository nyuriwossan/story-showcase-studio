# 作品紹介画像工房 — Story Showcase Studio

**Phase 2 追加修正版　正式承認待ち**　[3点だけの実機確認](docs/PHASE_2_QUICK_CHECK.md) ｜ [追加調査・比較画像](docs/PHASE_2_REVIEW.md) ｜ [現在の状況](docs/PROJECT_STATUS.md) ｜ [新しいチャットへの引き継ぎ](docs/NEXT_SESSION_HANDOFF.md)

元画像と同じサイズで始めるときは、左上のフォルダーから「画像と同じサイズで新規作成」を選んでください。細い縞が気になる場合は、選択画像の「内部」→「詳細設定」でLanczos3を試せます。

[Phase 2 検証版を開く](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-2/) ｜ [画質比較](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-2/quality/) ｜ [iPhone 確認票](docs/PHASE_2_DEVICE_CHECKLIST.md) ｜ [実装報告](docs/PHASE_2_REPORT.md)

画像・文字・図形をページや縦積みブロックに配置するブラウザー編集ツールです。現在は画像編集エンジンの実機確認・レビュー段階です。端末内で動作し、アカウントは不要です。検証には公開可能な試験画像を使ってください。

![PCの画像編集画面](evidence/review/images/webkit-pc.png)

## 画像を編集する

「追加」で画像を入れ、画像を選択して「内部」「マスク」「フェード」「切り抜き」「色調」「質感」「縁と影」「特殊」を開きます。「内部画像を直接操作」と「マスクを直接操作」を使うと画像枠を動かさずに調整できます。「追加」の「画像素材・レイアウト」から複数画像の配置を選べます。

書き出しの標準は縦横比維持です。画像の使用寸法と画素不足の警告は出力画面で確認できます。[画質調査](docs/IMAGE_QUALITY.md)に同じ領域の100・200・400％比較と実測値があります。

**旧作品の移行**　[Phase 1](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-1/) の「作品と保存」から「作品ZIP出力」を選び、Phase 2の「読み込み」で開きます。別の保存領域に新しい作品を作ります。移行した画像は従来の補間を維持します。新方式を使うには画像を選び「内部」→「旧版の補間から面積平均に変更」を選択します。

## はじめに

1. 初回はオリジナルの表紙「星降る湖の夜」を開きます。空の作品は左上のフォルダーから「作品を新規作成」を選びます。中央の作品名は編集できます。
2. PC は左から追加、中央でドラッグ、右で調整します。スマートフォンでは下の「追加」「レイヤー」「編集」「ページ」を切り替えます。選択枠の四隅で拡縮し、上の丸で回転します。数値の X と Y は中心座標です。
3. ページのサイズは「ページ設定」、縦積みの追加は「ブロックを追加」を使います。ブロックを選ぶとその中に新規レイヤーが入ります。「配置先」で既存レイヤーも移せます。
4. 上部の保存アイコンから手動版を残せます。最新の編集は自動保存され、次回起動時に再開します。「ファイル」から別作品を開いたり、ZIP に退避したりできます。JSON に元画像は入りません。
5. 「書き出し」でページと解像度を選び、PNGを生成します。「完成画像を表示」で画像を長押しできます。透過時は背景色だけを省きます。全面画像がある場合はロックを外して非表示にしてください。

PC のショートカットは Ctrl（Mac は ⌘）と Z で取消、Shift+Z でやり直し、S で手動保存、D で複製、G でグループ化、Shift+G で解除。矢印で1px、Shift併用で10px移動。Delete で削除します。入力中は文字編集を優先します。

## 資料

[正式仕様](docs/01_MASTER_SPECIFICATION.md) ｜ [画像加工エンジン](docs/04_RENDERING_ENGINE.md) ｜ [画質比較](docs/IMAGE_QUALITY.md) ｜ [承認済み Phase 1](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-1-approved)

[データモデル](docs/03_DATA_MODEL.md) ｜ [技術選定](docs/ARCHITECTURE_DECISION.md) ｜ [全182要求](docs/REQUIREMENTS_TRACEABILITY.md) ｜ [試験結果](docs/PHASE_2_TEST_RESULTS.md) ｜ [制約と申し送り](docs/PHASE_2_LIMITATIONS.md) ｜ [配信情報](docs/STAGING.md)

## ローカル起動

Node 24 と npm を使用します。開発時は npm ci の後に npm run dev を実行します。検証ビルドの再現手順は次のとおりです。

    npm ci
    npm run unit
    node tests/traceability.mjs
    npm run build
    npm run staging
    python3 -m http.server 4351 --bind 127.0.0.1 --directory staging-dist

http://127.0.0.1:4351/ を開きます。ステージングファイルは検証リポジトリの phase-2/ 専用です。両画面をローカルで往復する場合は npm run build の後に npm run preview を起動し、http://127.0.0.1:4173/story-showcase-studio/ を使います。端末の画像処理には HTTPS またはループバックを使ってください。

別ターミナルで npx playwright install --with-deps chromium webkit firefox の後に npm test を実行します。対象はポート4351の検証ビルドです。BASE、EVIDENCE、ENGINE、CHROMIUM、WEBKIT、FIREFOX は任意で指定できます。詳細は試験結果を参照してください。

## Phase 0 の保持

[承認済みの検証ページ](https://nyuriwossan.github.io/story-showcase-studio-staging-/) ｜ [タグ phase-0-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-0-approved) ｜ [実機19項目](docs/DEVICE_CHECKLIST.md) ｜ [試験記録](docs/PHASE_0_TEST_RESULTS.md)

phase-0.html と単体確認用 preview.html は旧試作です。元の版はタグで再現できます。従来の保存領域とファイルを維持し、自動変換はしません。旧試作の「操作比較」からは「編集画面に戻る」で復帰できます。試験用の lake.webp と dusk.png はオリジナル素材。test.ttf は Liberation Serif Regular、SIL OFL 1.1（public/OFL.txt）です。
