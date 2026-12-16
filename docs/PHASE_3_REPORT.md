# Phase 3　文字編集・日本語組版

**Phase 3正式承認。利用者の再確認で8項目合格。Phase 4のみ着手許可。** [評価の内訳](PHASE_3_QUICK_CHECK.md)。開発da637174126c6bf9be171701fc13bd801b36cc53、配信acc16e0eda1518a223d48c7b107bb84cbd859e3e。実機未確認の個別機能、画素値、保存経路別比較、大容量画像のメモリ限界は後続QA。承認記録のみで実装・配信は不変。

## 以下は承認前の履歴

**Phase 3 追加修正提出・正式承認保留。iPhone 16e再確認待ち。** [修正報告](PHASE_3_REVISION.md) ｜ [試験と証跡](PHASE_3_REVISION_TESTS.md) ｜ [再確認3項目](PHASE_3_QUICK_CHECK.md)

## 以下は初回提出版の報告

**レビュー提出版。iPhone実機評価と利用者承認は未了。** [検証用エディター](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-3/) ｜ [3項目の実機票](PHASE_3_QUICK_CHECK.md) ｜ [試験結果](PHASE_3_TEST_RESULTS.md) ｜ [制約](PHASE_3_LIMITATIONS.md)

## 引き継いだ版

[155cee2](https://github.com/nyuriwossan/story-showcase-studio/commit/155cee2bf6b52f70deecde9f1b94f55f45d93e27) から文書18件だけを更新。利用者のiPhone 16eでの3点の評価とChatGPTによる技術レビューを記録し、[eb2e8c4](https://github.com/nyuriwossan/story-showcase-studio/commit/eb2e8c4835fd7428cc0484af544a8e50c272c313) に [phase-2-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-2-approved) を付与した。添付原本14件と照合し、00・05〜10・12・13を補完。11は同一。01〜04の既存更新を維持。182要求のIDと本文は不変。

[feature/phase-3-typography](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-3-typography) の[実装 6740bc8](https://github.com/nyuriwossan/story-showcase-studio/commit/6740bc8643cffaa75739c9c76ec9d4b98b0cbc16)は承認タグの直接の子。ステージングは [gh-pages c8f6295](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/c8f6295f3c2fd30b9b56e6a12b0671a8eba325c6) の phase-3/ だけ。既定ブランチ・承認済み配信・本番は変更していない。

## 操作と確認範囲

- 「追加」からテキストを追加。見本と旧作品は互換表示で開く。「文字組版を有効化」または新しい設定の変更で切り替わる。縦組みでは先に枠の高さを広げる。行・列内の揃えとレイヤーの整列は別操作。
- 「文字内容」で範囲を選び「部分・ルビ」から読み、傍点、縦中横、部分書式を設定。「組版・枠」で自動拡張・縮小下限・字下げ等を指定する。文字枠を超えても本文は残す。ページ外はPNGに含まれない。
- 「フォント」で任意の見本文字を入力し、日本語・欧文に別々に適用。持ち込みは端末内で再利用。代替や未対応ウェイトの出力前に確認する。ZIPはフォントファイルを含まない。
- 「文字装飾」で効果を追加し展開して調整。指定17種と打ち消しを区別。「背面」は10方式、「特殊配置」は6方式。「スタイル」は8例と作品内の自作保存。収録目標の残りは[07の全候補](07_FONT_TYPOGRAPHY.md)を維持。
- 「Markdown」で原文を入力し「ブロックに変換」。元レイヤーを残してブロックを追加するので、必要に応じて直下の元レイヤーを非表示にする。表は行をブロック、セルを文字レイヤーとして編集。掲載用原文を別に保持する。

## 実描画の作例

WebKitの共通描画から採取したレビュー資料。下の作例はカタログの追加素材に数えない。承認後の回帰基準は改めて確定する。

[縦書きPNG](../evidence/phase3/webkit-vertical.png) ・ [透過PNG](../evidence/phase3/webkit-vertical-alpha.png) ・ [画像と帯を重ねた例](../evidence/phase3/webkit-composite.png) ・ [αマスクと縦書き](../evidence/phase3/webkit-masked.png) ・ [390pxの編集画面](../evidence/phase3/mobile/webkit.png)

![搭載8書体](../evidence/phase3/webkit-fonts.png)
![指定8スタイル](../evidence/phase3/webkit-presets.png)
![文字装飾と打ち消し](../evidence/phase3/webkit-effects.png)
![背面10方式](../evidence/phase3/webkit-plates.png)
![特殊配置6方式](../evidence/phase3/webkit-paths.png)

[書体・ライセンス台帳](PHASE_3_FONTS.md) ・ [組版設計](PHASE_3_DESIGN.md) ・ [データ契約](03_DATA_MODEL.md) ・ [正式仕様](01_MASTER_SPECIFICATION.md) ・ [対応表](REQUIREMENTS_TRACEABILITY.md) ・ [次工程の留意点](PHASE_4_HANDOFF.md)
