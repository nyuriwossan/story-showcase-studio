# 作品紹介画像工房 — Story Showcase Studio

## Phase 6C　検証版提出・承認待ち

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6c/) ｜ [実装報告](docs/PHASE_6C_REPORT.md) ｜ [60書体・権利台帳](docs/PHASE_6C_FONTS.md) ｜ [30スタイル](docs/PHASE_6C_STYLES.md) ｜ [自動試験](docs/PHASE_6C_TESTS.md) ｜ [実機票](docs/PHASE_6C_QUICK_CHECK.md)

承認タグ phase-6b-approved（623ddd0）から feature/phase-6c-fonts-styles を作成。Project v6を維持し、保存先をv6cに分離した。既存184件を維持し、UX6C-01・02を別記。次は利用者による実機確認とレビュー。6C・Phase 6全体は未承認。承認タグ追加、Phase 7以降への着手、main統合、本番公開、既存工房とPhase 0〜6Bの変更は禁止。[次工程への申し送り](docs/PHASE_7_HANDOFF.md)は記録のみ。

## 以下は以前の判断と引き継ぎ

**Phase 6B正式承認**　[両端末8項目合格](docs/PHASE_6B_QUICK_CHECK.md)。phase-6b-approved。6Cのみ許可。Phase 6全体は未承認。

**Phase 6B承認基点**。[報告](docs/PHASE_6B_REPORT.md)と[実機票](docs/PHASE_6B_QUICK_CHECK.md)を参照。feature/phase-6b-decorations-catalog、Project v6、v6b。6Cのみ許可。7以降・Phase 6全体タグは不可。確定182件と追加UX6B-01・02を区別する。

**Phase 6A正式承認**　[実機6項目合格](docs/PHASE_6A_QUICK_CHECK.md)。承認タグ phase-6a-approved。6Bのみ許可。Phase 6全体は未承認。

## Phase 6A 承認基点

Phase 6A正式承認。Phase 6Bのみ着手許可。Phase 6承認タグ、main統合、本番公開は禁止。 [報告・制約](docs/PHASE_6A_REPORT.md)と[試験](docs/PHASE_6A_TESTS.md)を確認。feature/phase-6a-effects-catalog、Project v6、保存領域 v6a。Phase 0〜5は配信・保存とも保全。素材版1の表示を変更しない。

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
- 開発用ビルドと検証用ビルドを分ける。配信を依頼された場合だけ nyuriwossan/story-showcase-studio-staging- の gh-pages の対象ディレクトリを更新。Phase 6C検証版は配信済み。phase-6b/までの承認版を保全。[提出報告](docs/PHASE_6C_REPORT.md)参照。ルートのPhase 0、phase-1/、phase-2/、phase-3/、phase-4/、phase-5/、本番を変更しない。許可した静的ファイルのみ配信し、差分・HTTPS・実バイト・配信後の操作を確認する。

## 試験・報告

[再現手順](docs/PHASE_6C_TESTS.md)で自動試験を行う。画像出力の画質は編集プレビューとは独立の受入項目。Linux WebKit、画面サイズ模擬、共有関数への受け渡し、実機での写真保存後の確認を混同しない。省略・未確認・失敗を明記する。実機確認は人間にしか判断できない項目に絞る。

終了時に正式仕様・対応表・実装報告・設計判断・自動試験結果と証拠・既知の制約・実機票・状況と引き継ぎを更新する。日本語で変更範囲、測定値、未確認事項、確認URL、作業ブランチとコミットID、GitHub直接リンクを提示する。未承認の次工程へは進まない。
