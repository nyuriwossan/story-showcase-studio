# 正式公開チェックリストと運用手順

追加修正版を提出して停止。正式承認・本番公開は保留。

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/) ｜ [実装 c1c8ee2](https://github.com/nyuriwossan/story-showcase-studio/commit/c1c8ee20f676a09d37e14b9b78f35ac9a9e45357) ｜ [配信 61b9f38](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/61b9f3870e5520b834572c3a91992691398689a0)

- [x] 承認タグ、親、原文182件＋追加16件＋追加修正14件、旧配信とv9の分離を確認
- [x] 素材数、全61書体の原本と許諾文、ステージング許可リストを照合
- [x] 3エンジンの回帰試験、障害注入、専用HTTPS配信とバイト照合
- [x] [利用ガイド](GUIDE.md)、[ライセンス](LICENSES.md)、[変更履歴](../CHANGELOG.md)を用意
- [x] 初回版の主要機能・実用性とChatGPTレビュー結果を記録
- [ ] iPhone指操作・回転・オフライン更新・端末間移行・透過測定・書体候補を再確認
- [ ] 利用者提供・承認のアイコンで差替え。安全円、iOS、favicon、manifest、SW更新を再確認
- [ ] [部分実装と判定待ち](PHASE_9_BLOCKERS.md)を解決し、必要な個別判断を記録
- [ ] [実機確認票](PHASE_9_QUICK_CHECK.md)の両端末・PWA・PUB03・画質を受入基準に照合
- [ ] 重大な不具合なし、権利とプライバシー、本番URL、キャッシュ・データ移行の最終確認
- [ ] ChatGPTの最終レビューと利用者の明示承認。統合・本番配信も個別の指示を待つ

## 本番配信と更新（未実施）

1. 対象リポジトリ、配信元、URLと権限を確定します。直前の公開コミット・ファイル一覧・SHA-256・SW・DB互換表を保管し、ローカル退避を案内します。初回の場合は非公開へ戻す手順を合意します。
2. 承認されたSHAを隔離して npm ci、型検査と[回帰](PHASE_9_TESTS.md)を実行します。本番配信専用にViteのbase、MODE、DB名、SW・manifestのscope、登録条件、robots、検証用リンクを整備します。現状の npm run build は試作用ページを含み、npm run staging は検証専用です。両出力をそのまま本番に使わないでください。
3. 本番用の静的ファイル許可リストで見本・権利文を照合し、テストデータ、ソース、秘密情報、他アプリへの変更がないことを確認します。GitHub Pagesの最新制約を再確認し、本番相当の隔離環境で新規・更新・オフライン・復元・旧作品の移行を検証します。
4. 配信許可後、対象パスだけを更新し、Pagesの完了、HTTPS全件ハッシュ、画面、保存、画像、ZIP、SW更新を確認します。新SWは全資産取得後に待機。旧タブを閉じてから新SWの有効化を確認し、DB・他スコープは消去しません。更新日時と差分を記録します。

## ロールバック（未実施）

異常時は追加配信を停止し、編集内容を退避します。直前の正常な静的ファイルを対象パスだけに戻す新しいコミットを作成します。履歴やタグを上書きしません。旧版が新データを読めない場合は旧エディターで上書きせず、書込みを止め、互換読込版や退避用の画面を先に用意します。SWを更新し、全タブを閉じて通常・ホーム画面の再起動と退避データの復元を確認します。サイトデータの一括消去は禁止です。


今回の検証版の復旧元は[初回提出 8e0a60a](https://github.com/nyuriwossan/story-showcase-studio/commit/8e0a60a600a10b6f2b3f8c2c4ec36d0cd3db4471)・[前回配信 b6ead5c](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/b6ead5c66c21620e3ce270b3e8427cccd641e91a)。許可後に隔離した gh-pages 作業コピーで、先端に他者の変更がないことを確認し、git restore --source=b6ead5c66c21620e3ce270b3e8427cccd641e91a --staged --worktree -- phase-9/ を使用。phase-9/ 以外に差分がないことを確認して新規コミット。新しい反転・連続装飾フィールド、分割形式、追加書体を旧版が解釈できない場合があるため、復元試験済みの控えと互換性の確認ができなければ旧版に戻さず互換修正版で復旧する。
