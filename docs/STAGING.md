# ステージングの引き渡し

## 本開発用の反映
本開発用の nyuriwossan/story-showcase-studio には既存の3コミットを履歴ごと反映した。作業ブランチは feature/phase-0-spike、従来のPhase 0追加検証時点は c06f476、develop は基点 90e3afd。mainは作成せず、本開発用のPagesは無効。追加の横画面試験は PHASE_0_TEST_RESULTS.md を参照。

## 検証用の提供状況
2026-12-15 時点で GitHub Pages は未公開。GitHub 連携先で同名リポジトリを検索し、該当なし。GitHub CLI で認証アカウントを照合して POST /user/repos により専用リポジトリ作成を試みたところ、HTTP 403 Resource not accessible by integration となった。現在の接続には作成権限がない。作成後の内容書き込み・Pages設定可否は未判定。GitHub Pages の稼働URLは存在を確認できていない。検証先および他工房への書き込みや本番公開はしていない。

再確認時、末尾にハイフンが1つ多い story-showcase-studio-staging- が新規作成されていた。指定先と異なるため未変更。名前をそのまま使用する場合は配信用baseも変更して再ビルドする。現時点の配布用ZIPは当初指定どおりハイフンなしの末尾を想定。

チャットに記載した認証付き一時HTTPSプレビューで同じ配布ファイルを提供。Safariで本人のアカウントにサインインし「実機検証を開く」を選択する。クラウド環境の停止中は利用できない。ローカル側でページ、配布JS、素材の配信と検証用アプリの起動を確認した。iPhoneからの認証、GitHub Pages固有の配信・キャッシュ・ファイル共有動作は未実施。

## 公開対象
専用のローカルGitリポジトリ story-showcase-studio-staging、ブランチ gh-pages、コミット 65396c645b037df8ebef4a4899c0b6dfb6876e7c を作成。Phase0-Pages.zip はそのルートをアーカイブしたもの。アプリ本体は npm ci → npm run staging で再作成できる。ステージング用 base は /story-showcase-studio-staging/。staging.mjs がファイル構成を照合し、試験用画像・フォント・利用条件の一致と秘密情報の代表的な形式を検査する。配布対象は以下の9ファイルのみ。

- index.html、.nojekyll
- assets/ 以下の JS 2本と CSS 1本
- dusk.png、test.ttf、OFL.txt、LICENSES.txt

検証用の固定素材と既存ライブラリのライセンスだけを同梱。レビューZIP、仕様書、試験ログ、ソースマップ、個人作品、認証情報、Git履歴はサイトに含めない。meta robots に noindex,nofollow を指定。公開設定にした場合はURLを知る人以外も閲覧できる。noindex はアクセス制御ではない。

## GitHub 側が利用可能になったときの手順
1. GitHub で nyuriwossan/story-showcase-studio-staging の空リポジトリを用意し、接続に対象リポジトリの書き込みを許可する。Pagesの設定には管理権限が必要。既存ファイルがあれば上書きせず状態を確認する。
2. 専用リポジトリの gh-pages ブランチに上記9ファイルをルート直下の構成で配置する。作業用リポジトリやレビュー用ZIPをプッシュしない。
3. Settings → Pages → Deploy from a branch で gh-pages と /(root) を指定。HTTPSを有効にし、デプロイ成功と実際のURLを確認する。
4. HTTPSで初期表示、Konvaへの切替、欧文試験書体、画像読込を確認し、DEVICE_CHECKLIST.md を実行する。GitHubの所有者共通ドメインではサブパス間でオリジンが同じになり得る。機密情報は入力しない。

## 保存の分離
DB名は story-showcase-studio:spike:staging。production、development、standalone の各ビルドは別名。アプリが開くDB名を全3エンジンで記録した。DB列挙・削除、他工房のキー検索、localStorage、SW、Cache APIへの書込みなし。容量推定・永続化はオリジン単位。サブパスやDB名だけではOS容量、削除処理、セキュリティ境界の完全な独立は得られない。完全分離が必要なら別オリジンが必要。一時プレビューからPagesへ端末データは自動移行しない。
