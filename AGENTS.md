# 作品紹介画像工房 — Story Showcase Studio

**[v1.0.0 本番先行公開・配信後試験](docs/V1_0_0_RELEASE.md)**　2026年12月20日、main統合と本番配信を完了。実機3項目は未確認。

## 現在の基点と作業範囲

Phase 0〜8正式承認済み。利用者はiPhone 16eとWindows PCで各6項目、合計12/12に満足し、ChatGPTレビュー完了後にPhase 8を正式承認した。基点は [phase-8-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-8-approved)。承認ブランチは `feature/phase-8-publication-storage-export`、承認コミットの親は最終提出 `2fa033c5ebc40b084cc04de7357d1262ac3649ba`。[承認記録](docs/PHASE_8_REPORT.md)・[実機記録](docs/PHASE_8_QUICK_CHECK.md)・[新規チャットの再開手順](docs/NEXT_SESSION_HANDOFF.md)を確認する。

Phase 9は feature/phase-9-quality-release で[最終確認用の検証版](docs/PHASE_9_REPORT.md)を提出。2026年12月20日、利用者によるv1.0の機能・実用面合格、追加修正版のChatGPTレビュー完了。[最終3項目](docs/PHASE_9_QUICK_CHECK.md)は未確認。利用者が本番先行公開とmain統合を許可。正式承認タグ・全件受入は別途。次回の明示指示まで追加開発・配信、タグ、main統合、本番公開、他工房の変更をしない。[212件](docs/PHASE_9_AUDIT.md)の本文と[制約付き受入](docs/PHASE_9_BLOCKERS.md)を維持。検証版はphase-9/とstaging:v9、本番候補は npm run release の release-dist/ と release:v9 のみ。検証ファイルを本番へ混入させない。ZETA #151516 は利用者同化確認、#B9B9BB・Pretendard JPは推奨候補。利用者提供の Story_Showcase_Studio_Icon_Original.zip から正式原本（1254×1254）を無加工で保存。同梱の SHA256SUMS.txt と一致。SHA-256 `99c83e6175ff2ea7f8a9472ea553750f9d58221b6dcfe744724b6ebb210d42bb`。全6サイズを原本から作り直し、再現版を置換。

## PC・スマートフォン共通の編集方針

機能・描画品質・正規データは共通とし、スマートフォン単独で制作から保存まで完結させる。PCでは大画面の3列、マウスによる精密操作、ショートカット、多層の管理と詳細設定へのアクセスを優先する。スマートフォンではプレビューを固定し、独立スクロールの下部パネル、指での直接操作、基本と詳細の分離、主要操作44 CSS px程度を維持する。今後の実機確認はiPhoneとWindows PCの両方で行う。

AIチャット・SNS・創作作品向けの紹介画像をブラウザーで組み立てる端末内編集ツール。利用者は日本語でレビューする。

## 着手時

1. [プロジェクト状況](docs/PROJECT_STATUS.md)、[次のセッションへの引き継ぎ](docs/NEXT_SESSION_HANDOFF.md)と最新の利用者指示を確認する。**最新の進行可否は冒頭を参照。**[原本目次](docs/00_README.md)と文書13は初回用。既存194件（確定182件＋UX6B・UX6C・UX7・UX8の12件）と新規UX9の4件（計198件）とRC9-01〜14（合計212件）、承認済み判断と利用者指示を優先。既存の不具合修正も依頼範囲に限定する。各Phaseの承認前に次へ進まない。
2. [正式仕様](docs/01_MASTER_SPECIFICATION.md)、[仕様対応表](docs/REQUIREMENTS_TRACEABILITY.md)、[開発ロードマップ](docs/11_DEVELOPMENT_ROADMAP.md)と担当章を参照。完成要求、試作、実装範囲、実機受入を区別する。確定仕様の無断削除、素材数の水増し、未実装機能の偽装、試験結果の捏造は禁止。困難な場合は理由・検証結果・代替案・残課題を記録する。
3. git status、現在のブランチ、履歴とリモートの対象を確認する。開発は nyuriwossan/story-showcase-studio の該当作業ブランチで行う。既定ブランチが最新版とは限らない。承認時点のコミットとタグを保持し、履歴やタグを上書きしない。承認後だけ対応する承認タグを作る。無断のmain統合・本番公開・既存工房の変更は禁止。

## 開発原則

- TypeScript・React・Vite。独自のProjectが唯一の正規データ。Konvaは選択と変形の操作、Canvas 2Dは共通の描画・合成・プレビュー・出力。Konvaのシリアライズには依存しない。[データモデル](docs/03_DATA_MODEL.md)と[描画エンジン](docs/04_RENDERING_ENGINE.md)を参照。
- 原本のバイト列・ハッシュ・寸法と参照を保ち、編集設定は独立。元画像から描画し、低解像度面の引き伸ばし・累積再圧縮・自動シャープ・AI補完を避ける。色調だけの変更で空間補間を追加しない。透過PNGの暫定基準を根拠なく緩和しない。
- iPhone Safariを優先。上部プレビューと独立スクロールの設定パネル、44 CSS px程度の主要操作領域、明確な復帰、IME、キーボード、回転、連続変更の履歴集約、原寸img長押しを維持。PCの3列とショートカットも確認する。
- 利用者の画像・作品・識別情報を外部へ送らない。端末で処理し、公開する試験証跡は自作・許諾済みの試験データだけにする。IndexedDBの原子性と旧データ保護、保存失敗の明示、別版の保存領域を守る。承認済み版からは作品ZIPで移行する。
- 開発用ビルドと検証用ビルドを分ける。配信を依頼された場合だけ nyuriwossan/story-showcase-studio-staging- の gh-pages の対象ディレクトリを更新。phase-8/までの承認版とv8を含む全保存領域を保全。[提出報告](docs/PHASE_8_REPORT.md)参照。ルートのPhase 0、phase-1/、phase-2/、phase-3/、phase-4/、phase-5/、本番を変更しない。許可した静的ファイルのみ配信し、差分・HTTPS・実バイト・配信後の操作を確認する。

## 試験・報告

[再現手順](docs/PHASE_9_TESTS.md)で自動試験を行う。画像出力の画質は編集プレビューとは独立の受入項目。Linux WebKit、画面サイズ模擬、共有関数への受け渡し、実機での写真保存後の確認を混同しない。省略・未確認・失敗を明記する。実機確認は人間にしか判断できない項目に絞る。

終了時に正式仕様・対応表・実装報告・設計判断・自動試験結果と証拠・既知の制約・実機票・状況と引き継ぎを更新する。日本語で変更範囲、測定値、未確認事項、確認URL、作業ブランチとコミットID、GitHub直接リンクを提示する。未承認の次工程へは進まない。
