# ステージングの引き渡し

## 本開発用の反映
本開発用の nyuriwossan/story-showcase-studio には既存の履歴を保ち、Phase 0の追加検証を同じブランチに反映した。作業ブランチは feature/phase-0-spike、従来のPhase 0追加検証時点は c06f476、develop は基点 90e3afd。mainは作成せず、本開発用のPagesは無効。追加の横画面試験は PHASE_0_TEST_RESULTS.md を参照。

## 公開状況
[Phase 0 実機検証専用ページ](https://nyuriwossan.github.io/story-showcase-studio-staging-/) は認証不要の公開サイト。試験データだけを使う。GitHub Pages の公開元は [検証専用リポジトリの gh-pages ブランチ](https://github.com/nyuriwossan/story-showcase-studio-staging-/tree/gh-pages) のルート。配信コミット [f937c2e](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/f937c2e7baff1cf8ac0467f0ae65bcdcd8e567f4)。2026-12-15 に GitHub APIで built と HTTPS 強制を確認した。

利用者の指定どおり末尾のハイフンを維持した。リポジトリIDは1497510557。Viteの相対パス ./ で素材を解決する。[保存・出力テスト](https://nyuriwossan.github.io/story-showcase-studio-staging-/#test-A) に直接移動できる。画面に新しい入口が見当たらなければ、一度再読み込みする。

## 公開したファイル
本開発リポジトリで npm ci と npm run staging を実行すると staging-dist に配信物を生成する。staging.mjs は構成、同梱画像と書体の原本一致、代表的な秘密情報の形式を検査する。Phase0-Pages.zip には配信コミットの次の9ファイルだけを収録。

- index.html、.nojekyll
- assets/ 以下の JS 2本と CSS 1本
- dusk.png、test.ttf、OFL.txt、LICENSES.txt

本番用のビルド、個人作品、認証情報、試験ログ、レビュー資料、Git履歴をサイトに含めない。noindex,nofollow はアクセス制御ではない。

## 公開後の確認
ビルド完了後、HTMLと7つの関連ファイルをHTTPSで取得して200を確認し、配信した原本とバイト単位で一致した。設定用の .nojekyll は取得対象外。ファイルのハッシュは evidence/save-ui/pages/sha256.txt を参照。公開URLでのWebKit自動試験は [試験記録](PHASE_0_TEST_RESULTS.md) に記載。iPhone実機では [実機確認票](DEVICE_CHECKLIST.md) を使用する。

## 保存の分離
IndexedDB名は `story-showcase-studio:spike:staging`。通常の test 枠と、C1・C2の device-test-v1- で始まる試験枠を分離した。試験結果は専用の localStorage キー `story-showcase-studio:spike:staging:phone-v1` に保存する。初期化は試験2枠、試験結果、現在の編集状態のみが対象。production、development、standalone はMODEごとに別名となる。他工房のDBやキーを列挙・消去せず、SWとCache APIを使用しない。

GitHub Pagesの同一オリジン内では容量・サイトデータ削除・アクセス権限を共有する。DB名とキーによる誤上書き防止の範囲を超えた分離には別オリジンが必要。過去の一時プレビューからの自動移行は行わない。
