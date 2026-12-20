# 素材と利用条件

|対象|出所と原文|
|---|---|
|アプリアイコン|利用者が提供し本アプリ用に採用した[PNG原本](../artwork/icon.png)・[SHA-256](../artwork/SHA256SUMS.txt)|
|効果100・セット20|[手続き描画と全ID](PHASE_6A_CATALOG.md)|
|装飾180・セット30・図形21|[装飾台帳](PHASE_6B_CATALOG.md)・[図形](PHASE_5_MATERIALS.md)|
|和文31・欧文30|[追加書体](#追加書体-pretendard-jp)・[書体別の権利者、配布元、OFL 1.1](PHASE_6C_FONTS.md)・[同梱原文](../public/fonts/)・[照合](../evidence/rc/assets.json)|
|文字スタイル30|[スタイルと使用書体](PHASE_6C_STYLES.md)|
|テーマ43・配置98・構成10|[テーマ](PHASE_7_THEMES.md)・[配置](PHASE_7_LAYOUTS.md)・[構成](PHASE_7_COMPOSITIONS.md)|
|アプリと依存ライブラリ|[package.json](../package.json) の ISC 表記、[ロックファイル](../package-lock.json)、[配信時のライセンス集](https://nyuriwossan.github.io/story-showcase-studio/LICENSES.txt)、[試験書体](../public/OFL.txt)|

工房の効果・装飾・テンプレートはプロジェクトの独自定義。検証用の湖・細線・背景色試験は見本用。第三者のキャラクターや投稿を同梱しない。フォント本体を再配布するときは書体別の著作権表示と許諾文を保持し、単体販売禁止や予約名の条件を確認する。持ち込み画像・書体は利用者が利用と移行の権利を確認する。ZETAの専有書体やロゴは同梱していない。配布ファイルの存在とハッシュ照合は権利の法的な最終判断とは区別する。

## 追加書体 Pretendard JP

既存和文30、欧文30を維持し、和文に1書体追加。和欧混植に使える可変書体です。ZETAでの採用は未確認です。

- [公式 v1.3.9](https://github.com/orioncactus/pretendard/tree/5c41199ea0024a9e0b2cb31735265056e5472d76/packages/pretendard-jp/dist)（内部 Version 1.309、wght 45〜930）。[配布原本](https://raw.githubusercontent.com/orioncactus/pretendard/v1.3.9/packages/pretendard-jp/dist/public/variable/PretendardJPVariable.ttf)・[公式ライセンス](https://github.com/orioncactus/pretendard/blob/main/packages/pretendard-jp/dist/LICENSE.txt)・[同梱原文](../public/fonts/PretendardJP.txt)
- Copyright (c) 2021, Kil Hyung-jin (https://github.com/orioncactus/pretendard), with Reserved Font Name Pretendard JP. SIL Open Font License 1.1.
- 原本13,087,888バイト。SHA-256 `bc1d77db0f3cb9c20986b8939aa8a28d5216552d777d082955da22f420535cbb`。許諾文 SHA-256 `6cb2adce04090e5e321168d5b47e12d1cb703da64929a4f34dba9162eb55eb98`。
- 配信は原本のバイト列を PretendardJP.part00〜06 に順次分割。必要時に連結・照合し、端末内に保存。字形や名称の変更なし。[全61書体の照合記録](../evidence/rc/assets.json)
