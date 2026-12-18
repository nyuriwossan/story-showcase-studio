# 作品紹介画像工房 — Story Showcase Studio

## 最新　Phase 7検証版提出・正式承認待ち

[提出報告](docs/PHASE_7_REPORT.md)、[状態](docs/PROJECT_STATUS.md)、[再開手順](docs/NEXT_SESSION_HANDOFF.md)を先に読む。作業先 feature/phase-7-themes-templates。承認済みはPhase 6まで。利用者の実機確認とChatGPTレビューを待ち、無断で承認、次工程、main統合、本番公開を行わない。検証版はphase-7/、保存キーはv7。確定182件、UX6の4件、UX7の4件を維持。以下の開始前の記述はPhase 6承認時の履歴。

## 現在の基点と作業範囲

Phase 0〜6正式承認済み。6Cは両端末8項目、Phase 6全体は22項目合格。[承認記録](docs/PHASE_6C_REPORT.md)と[新規チャットの再開手順](docs/NEXT_SESSION_HANDOFF.md)を先に読む。全体の承認タグ [phase-6-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-6-approved) と個別の [phase-6c-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-6c-approved) は同じ承認コミットを指す。次の基点は `phase-6-approved`。承認ブランチは `feature/phase-6c-fonts-styles`。

Phase 7は未着手。新しいチャットで利用者の開始指示を待つ。開発ブランチの作成、実装、main統合、本番公開、既存工房・Phase 0〜6Cの配信ファイルや保存領域の変更は許可されていない。 [Phase 7の申し送り](docs/PHASE_7_HANDOFF.md)には新規作成の改善要求と未解決の画像品質調査がある。過去の許可や試験結果は当時の範囲に限る。

## PC・スマートフォン共通の編集方針

機能・描画品質・正規データは共通とし、スマートフォン単独で制作から保存まで完結させる。PCでは大画面の3列、マウスによる精密操作、ショートカット、多層の管理と詳細設定へのアクセスを優先する。スマートフォンではプレビューを固定し、独立スクロールの下部パネル、指での直接操作、基本と詳細の分離、主要操作44 CSS px程度を維持する。今後の実機確認はiPhoneとWindows PCの両方で行う。

AIチャット・SNS・創作作品向けの紹介画像をブラウザーで組み立てる端末内編集ツール。利用者は日本語でレビューする。

## 着手時

1. [プロジェクト状況](docs/PROJECT_STATUS.md)、[次のセッションへの引き継ぎ](docs/NEXT_SESSION_HANDOFF.md)と最新の利用者指示を確認する。**最新の進行可否は冒頭を参照。**[原本目次](docs/00_README.md)と文書13は初回用。確定182要求と追加UX6B・UX6Cの4要求、承認済み判断と利用者指示を優先。既存の不具合修正も依頼範囲に限定する。各Phaseの承認前に次へ進まない。
2. [正式仕様](docs/01_MASTER_SPECIFICATION.md)、[仕様対応表](docs/REQUIREMENTS_TRACEABILITY.md)、[開発ロードマップ](docs/11_DEVELOPMENT_ROADMAP.md)と担当章を参照。完成要求、試作、実装範囲、実機受入を区別する。確定仕様の無断削除、素材数の水増し、未実装機能の偽装、試験結果の捏造は禁止。困難な場合は理由・検証結果・代替案・残課題を記録する。
3. git status、現在のブランチ、履歴とリモートの対象を確認する。開発は nyuriwossan/story-showcase-studio の該当作業ブランチで行う。既定ブランチが最新版とは限らない。承認時点のコミットとタグを保持し、履歴やタグを上書きしない。承認後だけ対応する承認タグを作る。無断のmain統合・本番公開・既存工房の変更は禁止。

## 開発原則

- TypeScript・React・Vite。独自のProjectが唯一の正規データ。Konvaは選択と変形の操作、Canvas 2Dは共通の描画・合成・プレビュー・出力。Konvaのシリアライズには依存しない。[データモデル](docs/03_DATA_MODEL.md)と[描画エンジン](docs/04_RENDERING_ENGINE.md)を参照。
- 原本のバイト列・ハッシュ・寸法と参照を保ち、編集設定は独立。元画像から描画し、低解像度面の引き伸ばし・累積再圧縮・自動シャープ・AI補完を避ける。色調だけの変更で空間補間を追加しない。透過PNGの暫定基準を根拠なく緩和しない。
- iPhone Safariを優先。上部プレビューと独立スクロールの設定パネル、44 CSS px程度の主要操作領域、明確な復帰、IME、キーボード、回転、連続変更の履歴集約、原寸img長押しを維持。PCの3列とショートカットも確認する。
- 利用者の画像・作品・識別情報を外部へ送らない。端末で処理し、公開する試験証跡は自作・許諾済みの試験データだけにする。IndexedDBの原子性と旧データ保護、保存失敗の明示、別版の保存領域を守る。承認済み版からは作品ZIPで移行する。
- 開発用ビルドと検証用ビルドを分ける。配信を依頼された場合だけ nyuriwossan/story-showcase-studio-staging- の gh-pages の対象ディレクトリを更新。Phase 6Cは承認済み。phase-6c/までの承認版とv6cを含む全保存領域を保全。[提出報告](docs/PHASE_6C_REPORT.md)参照。ルートのPhase 0、phase-1/、phase-2/、phase-3/、phase-4/、phase-5/、本番を変更しない。許可した静的ファイルのみ配信し、差分・HTTPS・実バイト・配信後の操作を確認する。

## 試験・報告

[再現手順](docs/PHASE_6C_TESTS.md)で自動試験を行う。画像出力の画質は編集プレビューとは独立の受入項目。Linux WebKit、画面サイズ模擬、共有関数への受け渡し、実機での写真保存後の確認を混同しない。省略・未確認・失敗を明記する。実機確認は人間にしか判断できない項目に絞る。

終了時に正式仕様・対応表・実装報告・設計判断・自動試験結果と証拠・既知の制約・実機票・状況と引き継ぎを更新する。日本語で変更範囲、測定値、未確認事項、確認URL、作業ブランチとコミットID、GitHub直接リンクを提示する。未承認の次工程へは進まない。
