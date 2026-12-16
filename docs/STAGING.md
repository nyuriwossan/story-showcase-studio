# GitHub Pages 検証環境

**Phase 3 追加修正提出・正式承認保留。iPhone 16e再確認待ち。** [修正報告](PHASE_3_REVISION.md) ｜ [試験と証跡](PHASE_3_REVISION_TESTS.md) ｜ [再確認3項目](PHASE_3_QUICK_CHECK.md)

[開発ブランチ](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-3-typography) の追加修正42fc6dcと2abf7f0。最終配信[acc16e0](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/acc16e0eda1518a223d48c7b107bb84cbd859e3e)。[修正版エディター](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-3/)

[文字編集の検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-3/)を同じパスで更新。Phase 0〜2と保存領域は維持。

## Phase 3 文字編集・日本語組版（初回提出の履歴）

[検証用エディター](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-3/) ｜ [提出資料](PHASE_3_REPORT.md) ｜ [検査結果](PHASE_3_TEST_RESULTS.md)。実装6740bc8、配信c8f6295。配信対象は phase-3/ のみ。保存先は story-showcase-studio:editor:staging:v3。Phase 2からは作品ZIPで移行する。ブラウザーの容量割当は同じオリジンで共有する。

## Phase 2 追加修正版

[編集](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-2/) ・ [新しい画質比較](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-2/quality/) ・ [旧2ファイル比較](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-2/quality/reference.html)。開発実装81d3c83、配信c0b344e。[実バイト照合](../evidence/review/pages/files.json)と[配信後の試験](../evidence/review/pages/webkit.json)。以降は過去の記録。

## Phase 2 初回配信

- [画像編集](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-2/) と [画質比較](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-2/quality/) を配信。iPhoneのホーム画面へ追加するときは画像編集のURLを使う。
- [作業ブランチ](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-2-images)の実装 cdcc2d9 を npm ci、npm run staging で再現。staging-dist の内容だけを検証用 gh-pages の phase-2/ に配置。既存ルートと phase-1/ はそのまま維持する。
- [配信コミット 814003b](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/814003b83fa30022a90d9ed78895eaf2fe6f5710)。親は4acd65a。新規17ファイル。GitHub APIで該当コミットのbuiltとHTTPS強制を確認。[制御ファイルを除く16件の照合](../evidence/phase2/pages/files.json) と[配信先の操作](../evidence/phase2/pages/webkit.json)を実施した。
- DB名 story-showcase-studio:editor:staging:v2。旧版DBの自動読込・更新・削除は行わない。作品ZIPを使って移行する。画質比較のファイル処理も端末内で完結する。外部API、サービスワーカー、本番配信は使用しない。

## Phase 1 承認版の配信記録

- [Phase 1 編集・保存基盤](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-1/) は新しいサブディレクトリ。初回はオリジナルのサンプル表紙を開く。Safariの共有メニューからホーム画面へ追加する場合はこのURLを使う。
- [Phase 0 承認版](https://nyuriwossan.github.io/story-showcase-studio-staging-/) は従来のルート。末尾ハイフンを維持。[復帰修正の配信](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/806244eebd49a25357102575be071b6ec2a54fd1) は旧URLと保存領域を引き継いだ。
- [配布コミット 4acd65a](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/4acd65aa456926a6120d9ea6d381a173d9dff451) は gh-pages の phase-1/ のみに9ファイルを追加。GitHub APIで built と HTTPS強制を確認。staging-dist を再生成し全9ファイルを照合、.nojekyll を除く8ファイルはHTTPSでも[実バイトを確認](../evidence/phase1/pages/files.json)。[操作試験](PHASE_1_TEST_RESULTS.md)。
- 開発用は [独立した作業ブランチ](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-1-editor)。アプリは静的配布、ログイン不要。機密画像を使わない。試験データ以外の画像や端末保存データは配布しない。DBは story-showcase-studio:editor:staging:v1。Phase 0のspike用DBを開かない。同一オリジンでの容量共有に注意。
- 再作成は npm ci → npm run staging。配信元の phase-1/ のみに staging-dist の内容を配置する。旧版ルートは [タグ](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-0-approved) から別に再現できる。開発用Pagesと本番公開は無効のまま。

---

以下はPhase 0での過去の配信記録。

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
