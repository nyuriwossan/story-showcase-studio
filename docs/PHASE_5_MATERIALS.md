# Phase 5　収録台帳・ライセンス・実描画一覧

[全定義と未収録IDのJSON](../evidence/phase5/materials.json) ｜ [素材定義](../src/editor/decor/catalog.ts) ｜ [正式候補](06_DECORATION_CATALOG.md) ｜ [次工程](PHASE_6_HANDOFF.md)

基本図形21種をSH、装飾26点をDCとして別集計した。下表の全項目は版1。サムネイルは各IDを指定してCanvasで生成。塗りや線などの対応項目は機械可読台帳のparameters、初期値はinitialを参照。実装の表示名は候補名に「罫」「セリフ」を補ったものを含む。

|分類|IDと収録名|描画処理|
|---|---|---|
|基本図形|SH001 四角形、SH002 角丸四角形、SH003 円、SH004 楕円、SH005 三角形、SH006 菱形、SH007 五角形、SH008 六角形、SH009 八角形、SH010 星、SH011 ハート、SH012 直線、SH013 矢印、SH014 曲線、SH015 波線、SH016 十字、SH017 三日月、SH018 リング、SH019 扇形、SH020 多角形、SH021 自由形状|shape|
|飾り枠|DC001 アンティーク、DC002 ゴシック、DC013 二重枠|frame|
|コーナー装飾|DC021 唐草|corner|
|装飾罫線|DC036 直線罫、DC041 宝石罫、DC042 月星罫|rule|
|紋章・エンブレム|DC057 盾、DC070 円形メダリオン|badge|
|リボン・ラベル|DC072 折り返し帯、DC079 角丸ラベル|ribbon|
|封蝋・スタンプ|DC087 不規則封蝋、DC091 機密印|badge|
|植物装飾|DC100 月桂樹|vine|
|宝石・アクセサリー|DC111 ダイヤ|gem|
|和風装飾|DC124 扇|fan|
|機械・SF装飾|DC136 歯車|gear|
|吹き出し|DC151 丸型、DC153 思考、DC154 叫び、DC157 チャット左、DC158 チャット右、DC159 セリフ引用カード、DC160 一問一答|card|
|背景模様|DC163 市松、DC170 星柄|pattern|

## 4組の装飾セット

- 月下の物語　SH017、SH010、DC042
- 星詠み　SH010、SH017、DC070
- 漫画の一幕　DC154、DC153、DC151
- ミニマル　DC013、DC036、DC079

## 権利の記録

|対象|出所・利用条件|配信時の扱い|
|---|---|---|
|上表のSH全21点・DC全26点・セット4組|本開発で独自作成したパス、描画手続き、組み合わせと短文。登録区分は「工房オリジナル」。外部の素材集や画像のトレースを使っていない|アプリのコードとともに配信。第三者素材ごとの追加表示なし。素材単体の再配布について独自の許諾条件を新設していない|
|作例|既存の[湖のサンプル](../src/editor/sample.ts)と自作のテストデータ。書体は既存の管理方式を使用|既存の[ライセンス表示](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-5/LICENSES.txt)・[OFL](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-5/OFL.txt)を維持|
|USER|利用者が権利を管理する静止PNG・WebP・SVG。定義は読込口のみ|標準収録数から除外。外部送信なし。作品ZIPの共有前に原本の同梱可否を確認する。SVG原文はJSONにも残る。持ち込み書体のバイナリは含めない|

## 実描画

Chromiumで共通描画関数を通した作例。色替えやテスト画面の枚数を収録点数に足していない。

![基本図形](../evidence/phase5/decor-SH.png)

![12カテゴリ](../evidence/phase5/decor-DC.png)

### 角と罫線の保護

縦長と横長で角72・線幅3・余白14を共通にした。右下は長さを変えた宝石罫。

![伸縮](../evidence/phase5/decor-stretch.png)

### 文字への追従

左は短いタイトル、右は5行。枠の余白は同じ設定で、変更したのは文字列だけ。

![追従](../evidence/phase5/decor-follow.png)

[表紙](../evidence/phase5/decor-cover.png) ｜ [マスク](../evidence/phase5/decor-mask.png) ｜ [PC](../evidence/phase5/pages/webkit-decor-pc.png) ｜ [スマートフォン](../evidence/phase5/pages/webkit-decor-phone.png)
