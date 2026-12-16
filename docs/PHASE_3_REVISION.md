# Phase 3 追加修正　書字方向と指でのサイズ調整

**Phase 3正式承認。利用者の再確認で8項目合格。Phase 4のみ着手許可。** [評価の内訳](PHASE_3_QUICK_CHECK.md)。開発da637174126c6bf9be171701fc13bd801b36cc53、配信acc16e0eda1518a223d48c7b107bb84cbd859e3e。実機未確認の個別機能、画素値、保存経路別比較、大容量画像のメモリ限界は後続QA。承認記録のみで実装・配信は不変。

## 以下は承認前の履歴

[修正版を開く](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-3/) ｜ [再確認は3項目](PHASE_3_QUICK_CHECK.md) ｜ [試験結果](PHASE_3_REVISION_TESTS.md) ｜ [制約](PHASE_3_LIMITATIONS.md)

**正式承認保留。** 初回提出 [2bfa289](https://github.com/nyuriwossan/story-showcase-studio/commit/2bfa289e8f173deeee109a7cbb062a79a15ffce8) のiPhone 16e評価を受けた修正。日本語入力・文字編集、縦書き・ルビ・文字装飾の2項目は「問題あり」。長押し保存後の画質は「満足」。挿入画像の大幅拡大時のわずかなぼやけは実用上許容。画像エンジンや補間の変更、自動シャープ、AI拡大は行っていない。

## 再現した原因

見本「星降る湖の夜」は文字サイズ96px、枠631×112px。旧版は方向だけを切り替え、縦方向に使える長さが112pxのままだった。1列に1字しか入らず、6列が右から左へ並ぶため横書きが反転したように見えた。初回の操作試験は縦にした後で高さを400に指定しており、切替単独の結果を検査できていなかった。

操作画面にも問題があった。390×844のWebKitで、初期状態の縦書きは画面上端から約967px、文字サイズは約1,413pxにあった。Konvaの四隅は枠の短辺に合わせて当たり判定を縮めていた。見本の高さは画面上約31pxで、操作直径は約27px。辺を動かして改行だけを調整する操作もなかった。実機で利用者がどの位置に触れたかは不明。

## 修正後の同じ操作

|見本のタイトル|初回提出|追加修正|
|---|---|---|
|横書き・初期画面|[修正前](../evidence/phase3-fix/webkit-before-horizontal.png)|[修正後](../evidence/phase3-fix/webkit-after-horizontal.png)|
|縦書きを1回押した直後|[631×112・6列](../evidence/phase3-fix/webkit-before-vertical.png)|[112×631・1列](../evidence/phase3-fix/webkit-after-vertical.png)|

同じ見本で修正後は縦書きが約653px、文字サイズが約702pxの位置。入力直下で選べる。文字サイズを[70pxに変更した例](../evidence/phase3-fix/webkit-after-sizing.png)。画像はLinuxのWebKit、390×844 CSS px、DPR 2の自動試験で採取。プレビュー上のガイドは完成PNGには含まれない。

## 操作の使い分け

|目的|操作|変わる値|
|---|---|---|
|文字だけ大きくする|「文字サイズ」の＋／−、数値、スライダー|基本の文字サイズ。枠寸法は維持|
|折り返しを変える|四角い辺のハンドル、または「文字枠の寸法」の幅・高さ|指定した一辺。基準文字サイズと全体倍率は維持|
|文字と枠をまとめて拡縮|丸い四隅、文字全体の倍率、または「文字ピンチ」を選んで2本指|文字・ルビ・字間・装飾を含むレイヤーの倍率と枠|
|細部を見る|通常のピンチ、上部のズームボタン|キャンバス表示倍率。出力寸法・文字・枠は維持|

文字ピンチを終了すると通常のピンチに戻る。単独選択時は対象名、方向、全体倍率と操作の凡例を表示する。方向を変えると枠の長辺を新しい方向に合わせる。周囲のレイヤーとは重なる場合があるため配置は確認する。自動縮小・自動拡張は組版結果を変え得る。寸法の独立性を確認する場合は固定枠を使う。

## 追試で見つかった点

- スマートフォンで文字色にフォーカスが残ると、キーボード用CSSがプレビュー操作欄を隠した。色の入力欄をこの条件から外した。
- Firefoxで同じ文の完成面とPNGを比較した際、文字の着色領域に高さ2pxの差を検出。HTMLに置いたCanvasは日本語の言語設定を継承し、書き出し用の独立Canvasでは端末の総称書体の扱いが異なった。計測・描画・効果用のCanvasに日本語を明示した。
- 保存領域は従来のstaging:v3を維持。旧作品の全体倍率は100%。書体や画像を外部送信する機能の追加なし。旧URL、承認タグ、本番、既存工房、mainに変更なし。

[組版・変形設計](PHASE_3_DESIGN.md) ｜ [更新データモデル](03_DATA_MODEL.md) ｜ [182要求](REQUIREMENTS_TRACEABILITY.md) ｜ [状況](PROJECT_STATUS.md) ｜ [引き継ぎ](NEXT_SESSION_HANDOFF.md)

## リポジトリ

- [feature/phase-3-typography](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-3-typography) の[操作修正42fc6dc](https://github.com/nyuriwossan/story-showcase-studio/commit/42fc6dc3090b2291dd33865e67a63d0e803f3a1e)、[描画言語修正2abf7f0](https://github.com/nyuriwossan/story-showcase-studio/commit/2abf7f0e999d99e3882eda548208a01b28e4a6a8)。報告・試験資料はその次の提出コミットに収録。
- [検証配信087ccea](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/087ccea304fa5c27005e8617dd796619099e9a09) から[最終配信acc16e0](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/acc16e0eda1518a223d48c7b107bb84cbd859e3e)に更新。初回提出c8f6295からの変更はphase-3/内のみ。
