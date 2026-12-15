# ステージングの引き渡し

## 本開発用の反映
本開発用の nyuriwossan/story-showcase-studio には既存の3コミットを履歴ごと反映した。作業ブランチは feature/phase-0-spike、従来のPhase 0追加検証時点は c06f476、develop は基点 90e3afd。mainは作成せず、本開発用のPagesは無効。追加の横画面試験は PHASE_0_TEST_RESULTS.md を参照。

## 公開状況
[Phase 0 実機検証専用ページ](https://nyuriwossan.github.io/story-showcase-studio-staging-/) は認証不要の公開サイト。試験データだけを使う。GitHub Pages の公開元は [検証専用リポジトリの gh-pages ブランチ](https://github.com/nyuriwossan/story-showcase-studio-staging-/tree/gh-pages) のルート。コミット bb7ddeff3fc364445354aed7193a8254f90b1861。2026-12-15 09:02:40 UTC にビルド完了。GitHub APIで built と HTTPS 強制を確認した。

当初指定の名前へのリネームは GitHub 連携権限により HTTP 403 で拒否された。リポジトリ ID 1497510557 の末尾にハイフンが付いた既存の名前で配信している。ステージングの Vite base を ./ にして配信ディレクトリを基準にリソースを解決する。後で名前を変更した場合は新しい Pages URL を確認してリンクと実機確認票を更新する。

## 公開したファイル
本開発リポジトリで npm ci と npm run staging を実行すると staging-dist に配信物を生成する。staging.mjs は構成、同梱画像と書体の原本一致、代表的な秘密情報の形式を検査する。Phase0-Pages.zip には配信コミットの次の9ファイルだけを収録。

- index.html、.nojekyll
- assets/ 以下の JS 2本と CSS 1本
- dusk.png、test.ttf、OFL.txt、LICENSES.txt

本番用のビルド、個人作品、認証情報、試験ログ、レビュー資料、Git履歴をサイトに含めない。noindex,nofollow はアクセス制御ではない。

## 公開後の確認
ビルド中には一時的に404が返った。完了後、HTMLと7つの関連ファイルをHTTPSで取得して200を確認し、配信した原本とバイト単位で一致した。設定用の .nojekyll は取得対象外。ファイルのハッシュは evidence/extra/pages-webkit/sha256.txt を参照。公開URLでのWebKit自動試験は [試験記録](PHASE_0_TEST_RESULTS.md) に記載。iPhone実機では [実機確認票](DEVICE_CHECKLIST.md) を使用する。

## 保存の分離
DB名は story-showcase-studio:spike:staging。production、development、standalone の各ビルドは別名。アプリが開くDB名を全3エンジンで記録した。DB列挙・削除、他工房のキー検索、localStorage、SW、Cache APIへの書込みなし。容量推定・永続化はオリジン単位。サブパスやDB名だけではOS容量、削除処理、セキュリティ境界の完全な独立は得られない。完全分離が必要なら別オリジンが必要。一時プレビューからPagesへ端末データは自動移行しない。
