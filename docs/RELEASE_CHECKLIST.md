# v1.0 公開チェックリストと運用手順

**2026年12月20日（日本時間）　利用者がv1.0.0とPhase 9を正式承認。** 公開後の実機確認とChatGPTの最終レビューが完了した。 [本番公開記録](V1_0_0_RELEASE.md)と[正式承認記録](PHASE_9_REPORT.md)を分けて保持。以下のチェックは実施した確認と判断に限定。

- [x] 2026年12月20日（日本時間）追加修正版の機能・実用面合格とChatGPTレビュー完了を記録
- [x] [212要求の対応](PHASE_9_AUDIT.md)、[受入制約と将来候補](PHASE_9_BLOCKERS.md)、[対応Markdown](GUIDE.md#markdown)、[ライセンス](LICENSES.md)を更新・照合
- [x] 本番専用ビルド、検証素材除外、アイコン寸法と安全領域、保存先・キャッシュ分離、作品ZIPの移行を隔離環境で確認
- [x] 旧検証版から更新後の保存復元・オフライン起動を自動試験。旧キャッシュの削除は同一スコープの自アプリに限定
- [x] [公開後3項目](PHASE_9_QUICK_CHECK.md)の報告を記録。iPhone 16eの正式アイコンとホーム画面起動は正常
- [x] S09-26を受入。オフライン編集・保存・画像出力は正常
- [x] 透過PNG自動比較の利用者評価「非常に満足」を記録。実機150%・200%の画素差は未提出のため数値の合否判定なし
- [x] S10-15の最終判断、ChatGPTの最終レビュー完了、利用者によるv1.0.0とPhase 9の正式承認を記録
- [x] 公開ソースの v1.0.0 を保持し、承認記録は [phase-9-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-9-approved) で識別。承認に伴う再配信なし
- [x] 配信元・本番URL、利用許諾文の収録、Pagesの制約と容量、初回停止手段を確認。配信後の自動試験を実施

## 環境

|項目|検証版|本番（開発リポジトリの gh-pages 直下）|
|---|---|---|
|配信先|story-showcase-studio-staging- の gh-pages / phase-9/|専用プロジェクトパス https://nyuriwossan.github.io/story-showcase-studio/ （初回設定前はPages無効・404と確認）|
|コマンド・出力|npm run staging → staging-dist/|npm run release → release-dist/|
|作品DB|story-showcase-studio:editor:staging:v9|story-showcase-studio:editor:release:v9|
|書体DB|story-showcase-studio:fonts:staging:v9|story-showcase-studio:fonts:release:v9|
|設定|story-showcase-studio:staging:v9:、sss:v9:staging:right|story-showcase-studio:release:v9:、sss:v9:release:right|
|SWキャッシュ接頭辞|studio-v9: ＋ scope URL|studio-release-v9: ＋ scope URL|

両ビルドとも manifest の id・scope・start_url と SW の scope は相対 ./。末尾のスラッシュを維持する。サイト直下に広域SWを置かない。同一ホストの容量・一括消去は共有され得るため、サイトデータ消去は更新手順に含めない。v9はデータ形式。releaseモードで保存領域を分離し、旧DBを直接開いて一括移行しない。

## 公開と更新手順

1. 配信先と直前の正常なコミット、配信ファイル・ハッシュ、SW、DBの互換性、既存利用者の退避手段を確定。独立した作業コピーで承認されたSHAを取得し npm ci。Node 24系、Playwright 3環境、Pillowを用意。
2. npm run staging と npm run release を実行し、python3 tests/final-assets.py、node tests/final-ui.mjs、[回帰・更新試験](PHASE_9_TESTS.md)を実施。アイコン原本の変更時のみ artwork/icon.png を置換し npm run icons（ImageMagick 7）で事前に再作成。寸法、切れ、使用権、色を確認。同梱値を基準に sha256sum -c artwork/SHA256SUMS.txt を実行。
3. **公開物は release-dist/ の中身だけ**。npm run build、staging-dist/、public/、リポジトリ全体は使用しない。ビルド時の許可リストで素材128ファイル（61書体の本体・分割片・許諾文）、アプリJS・CSS、ライセンス、6アイコン、Webマニフェスト、SW、トップHTML等を確認。quality/、試験ZIP・画像・書体、開発表示、旧版リンク、ソースマップ、秘密情報の混入があれば停止。公開操作は自動化していない。
4. 配信許可後、対象専用パスへ一括反映する。新しいアセットが揃う前にSWを切り替えない。アイコンは内容ハッシュ付きURLで再取得し、SWはシェルの全取得に成功した場合だけ待機に入る。開いている編集タブで保存完了を確認後、全タブとホーム画面版を閉じて再起動する。
5. 移行は旧端末・旧版でZIPを保存し、新環境で別作品として読み込む。全件の分割控えは全ファイルを同時選択。持ち込み書体は許諾を確認し同一原本を再導入。旧領域は保持し、元と移行先の文字・原本画像・版・PNGを照合する。

## 公開後試験

HTTPS配信物の全件を release-dist/ と照合し、パス外の変更がないこと、トップ・MIME・マニフェスト・アイコン・SW範囲、検証ページが存在しないことを確認する。新規利用と更新利用の別プロファイルで新規作成、ZIP移行、保存、再起動、端末内書体、PNG生成、オフライン再開を検査する。外部APIへの送信がないことを確認し、Safariホーム画面とWindowsでの判定・時刻・SHAを記録。共有・投稿は行わない。

## ロールバック（未実施）

異常時は更新停止、作品退避、書込互換性の確認を優先。新データを旧版で安全に読めなければ、旧版で上書きせず、互換読込・退避用の修正版を先に用意する。本番は直前の正常な静的ファイル一式を同じ専用パスに新規コミットで戻す。初回で正常版がなければ該当パスだけを停止し、オフライン利用者の退避経路を保つ。履歴の強制変更やDB消去をしない。SWの更新と有効化を確認し公開後試験を再実行する。

検証版の今回の復旧元は [725add5](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/725add5e133eab250aef5c13239822c286fe5e26)。対象の gh-pages の先端を確認し、後続の変更がなければ隔離コピーで `git restore --source=725add5e133eab250aef5c13239822c286fe5e26 --staged --worktree -- phase-9/` を実行。差分が対象内のみであることを確認して新規コミットを作成。前々回の [b6ead5cへの切戻し条件](https://github.com/nyuriwossan/story-showcase-studio/blob/f504e894a84e648e89dd23e57eb44690e68cb295/docs/RELEASE_CHECKLIST.md)も保持する。
