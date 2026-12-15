# 作品紹介画像工房 — Story Showcase Studio
[iPhone Safari で Phase 0 の検証版を開く](https://nyuriwossan.github.io/story-showcase-studio-staging-/) ｜ [実機確認票](docs/DEVICE_CHECKLIST.md)

Phase 0 技術検証専用です。公開された検証サイトでは試験データを使用してください。

Node 24、npmで次を実行します。

    npm ci
    npm run build
    npm run preview -- --host 127.0.0.1

http://127.0.0.1:4173/story-showcase-studio/ を開きます。開発時は npx vite でも起動できます。本文は変換確定またはフォーカスを外した時点で反映します。キャンバス内は画像移動とピンチ、外側はページスクロールです。保存は試験用1枠を上書きします。復元は手動です。作品ZIPとJSONは同じ試作で作成した信頼できるファイルだけを使用してください。書体はZIPに含まれません。

別ターミナルで npx playwright install --with-deps chromium firefox webkit の後 npm test を実行します。既存ブラウザーは CHROMIUM、WEBKIT、FIREFOX 環境変数で実行ファイルを指定可能。evidence/ の同名ファイルは更新されます。詳細は docs/PHASE_0_TEST_RESULTS.md を参照してください。

public/dusk.png はこの試作用に作図したオリジナルの透過PNGで、同梱試験で利用・改変可能です。public/test.ttf は Liberation Serif Regular、SIL OFL 1.1（public/OFL.txt）。日本語は端末書体を利用し、ファイルの再配布はしません。素材や作品を外部へ送信する処理はありません。

## 追加検証
「操作比較」からCanvas 2DとKonvaを切り替えます。検証用の2対象を選択・変形できます。通常画面へ戻ると比較用の編集状態は破棄されます。iPhoneの操作手順は docs/DEVICE_CHECKLIST.md、公開状態は docs/STAGING.md、比較結果は docs/RENDERING_COMPARISON.md にあります。npm run staging でステージング専用の配布ファイルを生成します。起動と追加試験の手順は docs/PHASE_0_TEST_RESULTS.md にあります。

## 簡易確認
preview.html は npm run standalone で作った単体版です。ダウンロードしてブラウザーで開けます。file URLの保存・共有権限はHTTPと異なるため、保存試験には上記サーバー版を使用してください。iPhoneのファイルプレビューでJavaScriptが動かない場合は docs/DEVICE_CHECKLIST.md のLAN手順を使います。静止画は evidence/webkit.png、書き出し例は evidence/webkit-cover.png です。
