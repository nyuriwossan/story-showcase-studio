# Phase 6B　装飾拡充と操作改善の提出報告

**Phase 6B正式承認**　[両端末8項目合格](PHASE_6B_QUICK_CHECK.md)。phase-6b-approved。6Cのみ許可。Phase 6全体は未承認。

**以下は提出時の記録。** [ステージングを開く](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6b/) ｜ [両端末の確認票](PHASE_6B_QUICK_CHECK.md)

[180点と30組の実描画・ライセンス台帳](PHASE_6B_CATALOG.md) ｜ [設計](PHASE_6B_DESIGN.md) ｜ [自動試験・計測・再現手順](PHASE_6B_TESTS.md) ｜ [要求対応表](REQUIREMENTS_TRACEABILITY.md) ｜ [6Cへの申し送り](PHASE_6C_HANDOFF.md)

## 承認と配信の対象

|対象|照合結果|
|---|---|
|6A提出|feature/phase-6a-effects-catalog の [8fcd4b4](https://github.com/nyuriwossan/story-showcase-studio/commit/8fcd4b4ced76e8cc39397516a87597165e1a9c7d)。配信は [f599ab2](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/f599ab2305c62793af26d784a4f1163a5fb6d93f)|
|6A承認|[記録のみの666ab84](https://github.com/nyuriwossan/story-showcase-studio/commit/666ab840bf9f85c4b474cb8a61e4a78a3d1a3db6) に [phase-6a-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-6a-approved)。[iPhone 16e・Windows PCの計6項目合格](PHASE_6A_QUICK_CHECK.md)|
|6B実装|承認タグから [feature/phase-6b-decorations-catalog](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-6b-decorations-catalog) に分岐。[7e3910c](https://github.com/nyuriwossan/story-showcase-studio/commit/7e3910cdb092e1f0335d24744f03e8f2ae3de319) をビルド。後続は報告、証跡と追加検査|
|6B配信|[292eeb4](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/292eeb444980ffda88ef5c9487b1576ec3e9a4e5)。gh-pagesのphase-6b/だけに36ファイル追加。公開35ファイルを[バイト照合](../evidence/phase6b/pages/files.json)。[6Aも配信前後で35ファイル一致](../evidence/phase6b/pages/phase-6a.json)|

## 変更内容

装飾を26点から全12カテゴリ180点へ、セットを4組から30組へ拡充した。基本図形21種は別集計。背景模様20点、飾り枠20点、植物15点などの見本をカテゴリ順に掲載した。素材の検索・実描画サムネイル・お気に入り・履歴と、セット適用後の個別編集が利用できる。

「追加」から装飾・効果の単体やセットを選ぶと、一覧を見ながら作品上で試せる。追加と差し替えは一覧に残る。「編集」は確定してプロパティを開く。未確定の候補は保存と書き出しに入らない。左手向けの戻るを下部左側に置き、左右切替を追加した。

|環境|変更前|変更後|
|---|---|---|
|スマートフォン模擬|[6Aの追加画面](../evidence/phase6b/trial/chromium-before.png)|[6Bの比較中](../evidence/phase6b/trial/chromium-compare.png)・[幅320で差し替え](../evidence/phase6b/trial/chromium-swap.png)|
|PC模擬|[6Aで枠を選択](../evidence/phase6b/trial/chromium-6a-desk.png)|[6Bで同じ枠を選択](../evidence/phase6b/trial/chromium-6b-desk.png)・[効果の比較](../evidence/phase6b/trial/chromium-pc.png)|

## 制約と未確認項目

- 自動試験の描画成功や画素の相違だけでは、図案の好みや使いやすさは確定しない。iPhone 16eとWindows PCで各4項目の確認を待つ。キーボード・ホーム画面追加版・セーフエリアの実機挙動、保存後の厳密な画素差と経路差、大容量画像のメモリ限界は未確認。
- [従来の制約](PHASE_5_LIMITATIONS.md)のうち、連動は対象の矩形基準、図形内の直接塗り模様は市松・星柄、持込SVGは許可した要素のみ、極端に狭い枠や長い紋章文字では細部を保てない場合がある。背景模様20点は独立した矩形レイヤー。自作セットは作品内で管理し、親グループの構造を保持しない。
- 差し替え時は選択順と素材順で対応付ける。異なる組数や縦横比の置き換えでは個別の位置調整が必要な場合がある。直前のセットを編集した後は、入れ替える層を選び直す。試し表示中も別の編集を行えば候補は解除される。
- ステージングの主JSは768.53 kB、gzip 250.05 kB。Viteの500 kB超警告あり。起動時に全素材を描画しない。複雑な作品や高密度の模様では遅延・描画制限があり得る。模擬操作の最長値も[測定表](PHASE_6B_TESTS.md)に掲載した。

Phase 0〜6Aの承認環境と保存領域を保全。Phase 6Bの承認、Phase 6全体のタグ、Phase 6C以降、main統合、本番公開、既存工房の変更は行っていない。
