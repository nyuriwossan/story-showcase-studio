# Phase 4　エフェクト編集の実装報告

**Phase 4正式承認。** 利用者によるiPhone 16e・Windows PCの実機確認は各3項目、計6項目が満足・合格。[評価記録](PHASE_4_QUICK_CHECK.md)。対象は開発6cb0ff60dc532c4eb8cd80da818ef68bf883ae3b、配信44ad98a708b82039e707b286ce7014420b698d4cの提出範囲。14素材・4組を承認。残り86素材・16組以上はPhase 6へ維持。未実施の個別試験、実機の厳密な画素比較・保存経路別比較・大容量画像のメモリ限界は後続QA。Phase 5のみ進行許可。

## 以下はPhase 4提出時点までの記録

**ステージング提出。正式承認と次工程は保留。** [検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-4/) ｜ [実機確認票](PHASE_4_QUICK_CHECK.md) ｜ [収録台帳と作例](PHASE_4_MATERIALS.md) ｜ [自動試験と再現手順](PHASE_4_TEST_RESULTS.md)

## 変更範囲

Phase 3は利用者の[実機8項目](PHASE_3_QUICK_CHECK.md)で正式承認。実装da63717、配信acc16e0の状態を確認し、承認記録9文書だけを変更した[77a244d](https://github.com/nyuriwossan/story-showcase-studio/commit/77a244d918e543feb3c4b59e1423dc800b274ee3)に[phase-3-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-3-approved)を設定。リモートのブランチとタグが同じコミットを指すことを確認後に分岐した。

|対象|確認先|
|---|---|
|開発|[feature/phase-4-effects](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-4-effects) ・ [実装 d375f502223ea408d1ae768474a27da464877867](https://github.com/nyuriwossan/story-showcase-studio/commit/d375f502223ea408d1ae768474a27da464877867)|
|ステージング|[44ad98a708b82039e707b286ce7014420b698d4c](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/44ad98a708b82039e707b286ce7014420b698d4c) ・ gh-pages の phase-4/ だけを新設|
|仕様|[182要求](01_MASTER_SPECIFICATION.md) ・ [対応表](REQUIREMENTS_TRACEABILITY.md) ・ [両端末の操作方針](02_UI_UX_SPECIFICATION.md)|

## 利用方法

1. 「追加」→「エフェクトを追加」でカテゴリを選び、見本または組み合わせを押す。PCでは左の素材欄にある。持ち込みは同じ欄の「画像を粒子にする」で静止画を複数選択できる。
2. 「編集」で適用範囲を指定する。ページ、ブロック、画像枠に追従させるか、自由枠をドラッグする。配置パターンで枠内の分布を調整する。文字の上を空けたいときは「配置・除外範囲」で「両方」を選び、プレビューで除外枠を描く。
3. 「再配置」で乱数を変える。再現したい場合は詳細設定でシードを確認・指定・コピー・復帰する。単独の効果はレイヤー一覧で選択し直せる。重ねた効果は「効果セットを作品に保存」から再利用できる。
4. 完成プレビューで確認してPNGを出力する。別端末へ作品を渡すときは利用者自身が権利を確認し、画像を含む作品ZIPを利用する。

## 実装と判定

[7方式の共通エンジン](PHASE_4_DESIGN.md)を追加。粒子、光源、霧・煙、模様、図形、質感、歪みを10カテゴリ14素材で検査した。12配置、矩形除外、辺別・全周フェード、混合、合成、セット、原本参照を[Project v4](03_DATA_MODEL.md)で保持。FX096は暗赤色の染み・方向のある小滴・飛散粒子を組み合わせた。承認版からの作品移行はZIP経由。画像処理・組版エンジンの既存アルゴリズムは維持した。

[Chromium・WebKit・Firefoxの集計](../evidence/phase4/summary.log)で各63件の効果描画・保存記録とUI操作を検査。通常PNG・透過PNGの同寸比較は最大α差0、最大乗算済みRGB差1.882353以下。配信後は35ファイルをHTTPS照合し、WebKitの操作試験と旧4 URLのHTML照合を実施。ステージング以外の公開、main統合、Phase 4の承認タグ作成は行っていない。

[画面例 PC](../evidence/phase4/fx-ui/chromium-pc.png) ｜ [スマートフォン](../evidence/phase4/fx-ui/webkit-phone.png) ｜ [作品例](../evidence/phase4/cover.png)

残件は[既知の制約](PHASE_4_LIMITATIONS.md)に記録。Phase 5は[申し送り](PHASE_5_HANDOFF.md)のみ。素材86種・組み合わせ最低16組は[Phase 6の拡充記録](PHASE_6_EFFECTS_HANDOFF.md)に残した。正式受入はiPhoneとWindows PCの実機評価とレビューで判断する。
