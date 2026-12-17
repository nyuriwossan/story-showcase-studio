# Phase 5　図形・装飾の実装報告

**Phase 5正式承認済み。** 利用者がiPhone 16e・Windows PCで各3項目、計6項目の合格を確認し、Phase 5を正式承認した。

[検証版を開く](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-5/) ｜ [実機承認記録](PHASE_5_QUICK_CHECK.md) ｜ [試験と再現手順](PHASE_5_TEST_RESULTS.md) ｜ [制約](PHASE_5_LIMITATIONS.md)

## 確認の入口

「追加」から「図形・装飾を追加」を開き、アンティークを選ぶ。選択中は辺をドラッグして縦横を変えられる。「連動対象」でタイトルを選び、「追従余白」を増やすと文字から枠を離せる。文字を選び直すときはレイヤー一覧を使う。連動を外すには「現在位置で固定・連動解除」を押す。PCは左の追加、中央のキャンバス、右のレイヤーと設定を使う。

![作品例](../evidence/phase5/decor-cover.png)

星降る湖の表紙にアンティーク枠、月星罫、イニシャル入り封蝋を配置した。試験用の自作画像を使用。[PC画面](../evidence/phase5/pages/webkit-decor-pc.png) ｜ [スマートフォン画面](../evidence/phase5/pages/webkit-decor-phone.png) ｜ [図形マスクの作例](../evidence/phase5/decor-mask.png)

## 提出した範囲

- [図形21種・装飾26点・4組の台帳と作例](PHASE_5_MATERIALS.md)。装飾は12カテゴリを網羅。基本図形、持ち込み素材、色違い、同じ素材の別配置を26点に含めない。
- [共通描画と追従](PHASE_5_DESIGN.md)。四隅と辺の独立描画、中央と両端を保つ罫線、文字やシンボルを変えられる紋章と印、7種の会話表現、反復模様、図形マスクを追加。グループの座標変換、対象削除時の選択、複製時のID更新に対応。
- 作品内で自作セットを再利用。静止PNG・WebPと許可した範囲のSVGに対応。編集内容を利用者の端末で処理。[Project v5](03_DATA_MODEL.md)の作品ZIPで旧版から移行する。[保存と出力](09_STORAGE_EXPORT.md)も参照。
- Chromium、WebKit、FirefoxでPhase 4作品の移行前後の完成プレビューが一致。通常1倍・透過1/2/3倍の同寸比較で最大α差0、乗算済みRGB差は最大1.883未満。[182件の対応表](REQUIREMENTS_TRACEABILITY.md)はID、本文、順序を維持。各要求の完成度は個別に管理する。

## 変更履歴

|区分|参照|
|---|---|
|Phase 4の最終実装と配信|[6cb0ff6](https://github.com/nyuriwossan/story-showcase-studio/commit/6cb0ff60dc532c4eb8cd80da818ef68bf883ae3b)・[44ad98a](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/44ad98a708b82039e707b286ce7014420b698d4c)|
|承認・作業基点|[phase-4-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-4-approved)・[3e63b0f](https://github.com/nyuriwossan/story-showcase-studio/commit/3e63b0f01b6c54b0c77b7c9a801a780209712b15)。文書9件のみ。両端末の[6項目](PHASE_4_QUICK_CHECK.md)を合格として記録。リモート照合後に分岐|
|Phase 5|[feature/phase-5-decorations](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-5-decorations)・[実装56e435c](https://github.com/nyuriwossan/story-showcase-studio/commit/56e435c18edc535ae7990ee66f5c472d7532bfd1)。試験の補足と資料を後続コミットに収録|
|配信|[40795f7](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/40795f72b746d26cf70481e5cb6863e5feabdbc5)。gh-pagesのphase-5/だけを追加。Phase 0〜4のファイル、URL、保存領域を保全|

[次工程への申し送り](PHASE_6_HANDOFF.md)は計画の記録。承認タグは[phase-5-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-5-approved)。Phase 6Aは未着手。新規チャットで利用者の実装指示を受けてから開始する。
