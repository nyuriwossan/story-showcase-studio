# Phase 6A　素材・ライセンス台帳と作例

[仕様05](05_EFFECT_CATALOG.md) ｜ [初期値・設定スキーマ](../src/editor/fx/catalog.ts) ｜ [描画記録](../evidence/phase6a/chromium-gallery.json) ｜ [実装報告](PHASE_6A_REPORT.md)

全行共通の制作者・出所は作品紹介画像工房プロジェクト（Codexによる独自の手続き描画）。版は各行に記載。コードのライセンスは[package.json](../package.json)のISC表記に従い、配布・改変時は著作権・許諾表示を維持する。素材単体の別ライセンスは設定していない。第三者素材の取り込みなし。利用者画像の権利は利用者管理。試験画像は自作の単色背景、グリッチには変位を確認できる縞を合成。

[生成試験](../tests/effects-gallery.mjs)で共通レンダラーを使用し、800×500の論理面を640×400で描いたChromium見本。閲覧用JPEG。透明度・書き出し画質の判定には[別のPNG試験](PHASE_6A_TESTS.md)を使用する。

[花・植物](#花植物) ｜ [天候・季節](#天候季節) ｜ [光・輝き](#光輝き) ｜ [水・海](#水海) ｜ [炎・熱](#炎熱) ｜ [霧・煙・闇](#霧煙闇) ｜ [魔法・幻想](#魔法幻想) ｜ [生き物・羽根](#生き物羽根) ｜ [和風](#和風) ｜ [SF・デジタル](#sfデジタル) ｜ [レトロ・質感](#レトロ質感) ｜ [ポップ・キュート](#ポップキュート) ｜ [ダーク・ホラー](#ダークホラー) ｜ [20セット](#組み合わせ) ｜ [改善比較](#新旧比較)

## 花・植物

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX001 桜|[粒子 v1](../src/editor/fx/motifs.ts)|花・植物 / 粒子 / 桜|![FX001](../evidence/phase6a/gallery/FX001.jpg)|
|FX002 薔薇|[粒子 v1](../src/editor/fx/art.ts)|花・植物 / 薔薇 / ローズ|![FX002](../evidence/phase6a/gallery/FX002.jpg)|
|FX003 藤|[粒子 v1](../src/editor/fx/art.ts)|花・植物 / 藤 / 春|![FX003](../evidence/phase6a/gallery/FX003.jpg)|
|FX004 彼岸花|[粒子 v1](../src/editor/fx/art.ts)|花・植物 / 彼岸花 / 曼珠沙華|![FX004](../evidence/phase6a/gallery/FX004.jpg)|
|FX005 椿|[粒子 v1](../src/editor/fx/art.ts)|花・植物 / 椿 / 冬|![FX005](../evidence/phase6a/gallery/FX005.jpg)|
|FX006 紫陽花|[粒子 v1](../src/editor/fx/art.ts)|花・植物 / 紫陽花 / あじさい|![FX006](../evidence/phase6a/gallery/FX006.jpg)|
|FX007 紅葉|[粒子 v1](../src/editor/fx/art.ts)|花・植物 / 紅葉 / 秋|![FX007](../evidence/phase6a/gallery/FX007.jpg)|
|FX008 銀杏|[粒子 v1](../src/editor/fx/art.ts)|花・植物 / 銀杏 / 秋|![FX008](../evidence/phase6a/gallery/FX008.jpg)|
|FX009 木の葉|[粒子 v1](../src/editor/fx/motifs.ts)|花・植物 / 粒子 / 木の葉|![FX009](../evidence/phase6a/gallery/FX009.jpg)|
|FX010 花びらミックス|[粒子 v1](../src/editor/fx/art.ts)|花・植物 / 花びらミックス / 春|![FX010](../evidence/phase6a/gallery/FX010.jpg)|

## 天候・季節

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX011 雪|[粒子 v1](../src/editor/fx/art.ts)|天候・季節 / 雪 / 冬|![FX011](../evidence/phase6a/gallery/FX011.jpg)|
|FX012 粉雪|[粒子 v1](../src/editor/fx/motifs.ts)|天候・季節 / 粒子 / 粉雪|![FX012](../evidence/phase6a/gallery/FX012.jpg)|
|FX013 吹雪|[粒子 v1](../src/editor/fx/art.ts)|天候・季節 / 吹雪 / 冬|![FX013](../evidence/phase6a/gallery/FX013.jpg)|
|FX014 雪の結晶|[粒子 v1](../src/editor/fx/art.ts)|天候・季節 / 雪の結晶 / 冬|![FX014](../evidence/phase6a/gallery/FX014.jpg)|
|FX015 雨|[粒子 v1](../src/editor/fx/art.ts)|天候・季節 / 雨 / 梅雨|![FX015](../evidence/phase6a/gallery/FX015.jpg)|
|FX016 霧雨|[粒子 v1](../src/editor/fx/art.ts)|天候・季節 / 霧雨 / 梅雨|![FX016](../evidence/phase6a/gallery/FX016.jpg)|
|FX017 雷光|[粒子 v1](../src/editor/fx/art.ts)|天候・季節 / 雷光 / 雷|![FX017](../evidence/phase6a/gallery/FX017.jpg)|
|FX018 霜|[粒子 v1](../src/editor/fx/art.ts)|天候・季節 / 霜 / 冬|![FX018](../evidence/phase6a/gallery/FX018.jpg)|
|FX019 氷の結晶|[粒子 v1](../src/editor/fx/art.ts)|天候・季節 / 氷の結晶 / 冬|![FX019](../evidence/phase6a/gallery/FX019.jpg)|

## 光・輝き

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX020 金粉|[粒子 v1](../src/editor/fx/motifs.ts)|光・輝き / 粒子 / 金粉|![FX020](../evidence/phase6a/gallery/FX020.jpg)|
|FX021 銀粉|[粒子 v1](../src/editor/fx/art.ts)|光・輝き / 銀粉 / 銀|![FX021](../evidence/phase6a/gallery/FX021.jpg)|
|FX022 星屑|[粒子 v1](../src/editor/fx/art.ts)|光・輝き / 星屑 / 星空|![FX022](../evidence/phase6a/gallery/FX022.jpg)|
|FX023 蛍|[粒子 v1](../src/editor/fx/art.ts)|光・輝き / 蛍 / 夏|![FX023](../evidence/phase6a/gallery/FX023.jpg)|
|FX024 ボケ光|[光源 v2](../src/editor/fx/motifs.ts)|光・輝き / 光源 / ボケ光|![FX024](../evidence/phase6a/gallery/FX024.jpg)|
|FX025 光芒|[光源 v1](../src/editor/fx/motifs.ts)|光・輝き / 光源 / 光芒|![FX025](../evidence/phase6a/gallery/FX025.jpg)|
|FX026 レンズフレア|[粒子 v1](../src/editor/fx/art.ts)|光・輝き / レンズフレア / 太陽|![FX026](../evidence/phase6a/gallery/FX026.jpg)|
|FX027 十字光|[粒子 v1](../src/editor/fx/art.ts)|光・輝き / 十字光 / 星|![FX027](../evidence/phase6a/gallery/FX027.jpg)|
|FX028 虹色光|[粒子 v1](../src/editor/fx/art.ts)|光・輝き / 虹色光 / 虹|![FX028](../evidence/phase6a/gallery/FX028.jpg)|
|FX029 宝石の輝き|[粒子 v1](../src/editor/fx/art.ts)|光・輝き / 宝石の輝き / 王宮|![FX029](../evidence/phase6a/gallery/FX029.jpg)|

## 水・海

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX030 泡|[粒子 v1](../src/editor/fx/art.ts)|水・海 / 泡 / 海|![FX030](../evidence/phase6a/gallery/FX030.jpg)|
|FX031 水滴|[粒子 v1](../src/editor/fx/art.ts)|水・海 / 水滴 / 雫|![FX031](../evidence/phase6a/gallery/FX031.jpg)|
|FX032 水しぶき|[粒子 v1](../src/editor/fx/art.ts)|水・海 / 水しぶき / 海|![FX032](../evidence/phase6a/gallery/FX032.jpg)|
|FX033 波紋|[粒子 v1](../src/editor/fx/art.ts)|水・海 / 波紋 / 海|![FX033](../evidence/phase6a/gallery/FX033.jpg)|
|FX034 水面の揺らめき|[粒子 v1](../src/editor/fx/art.ts)|水・海 / 水面の揺らめき / 海|![FX034](../evidence/phase6a/gallery/FX034.jpg)|
|FX035 水中の光|[粒子 v1](../src/editor/fx/art.ts)|水・海 / 水中の光 / 深海|![FX035](../evidence/phase6a/gallery/FX035.jpg)|
|FX036 波|[粒子 v1](../src/editor/fx/art.ts)|水・海 / 波 / 海|![FX036](../evidence/phase6a/gallery/FX036.jpg)|

## 炎・熱

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX037 火の粉|[粒子 v1](../src/editor/fx/art.ts)|炎・熱 / 火の粉 / 戦闘|![FX037](../evidence/phase6a/gallery/FX037.jpg)|
|FX038 炎|[粒子 v1](../src/editor/fx/art.ts)|炎・熱 / 炎 / 戦闘|![FX038](../evidence/phase6a/gallery/FX038.jpg)|
|FX039 灰|[粒子 v1](../src/editor/fx/art.ts)|炎・熱 / 灰 / 灰燼|![FX039](../evidence/phase6a/gallery/FX039.jpg)|
|FX040 燐火|[粒子 v1](../src/editor/fx/art.ts)|炎・熱 / 燐火 / 鬼火|![FX040](../evidence/phase6a/gallery/FX040.jpg)|
|FX041 溶岩の輝き|[粒子 v1](../src/editor/fx/art.ts)|炎・熱 / 溶岩の輝き / 火山|![FX041](../evidence/phase6a/gallery/FX041.jpg)|

## 霧・煙・闇

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX042 薄霧|[霧・煙 v2](../src/editor/fx/motifs.ts)|霧・煙・闇 / 霧・煙 / 薄霧|![FX042](../evidence/phase6a/gallery/FX042.jpg)|
|FX043 濃霧|[粒子 v1](../src/editor/fx/art.ts)|霧・煙・闇 / 濃霧 / 雲|![FX043](../evidence/phase6a/gallery/FX043.jpg)|
|FX044 煙|[粒子 v1](../src/editor/fx/art.ts)|霧・煙・闇 / 煙 / 蒸気|![FX044](../evidence/phase6a/gallery/FX044.jpg)|
|FX045 黒煙|[粒子 v1](../src/editor/fx/art.ts)|霧・煙・闇 / 黒煙 / 戦闘|![FX045](../evidence/phase6a/gallery/FX045.jpg)|
|FX046 暗雲|[粒子 v1](../src/editor/fx/art.ts)|霧・煙・闇 / 暗雲 / 嵐|![FX046](../evidence/phase6a/gallery/FX046.jpg)|
|FX047 黒い靄|[粒子 v1](../src/editor/fx/art.ts)|霧・煙・闇 / 黒い靄 / 闇|![FX047](../evidence/phase6a/gallery/FX047.jpg)|
|FX048 影の触手|[粒子 v1](../src/editor/fx/art.ts)|霧・煙・闇 / 影の触手 / 闇|![FX048](../evidence/phase6a/gallery/FX048.jpg)|

## 魔法・幻想

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX049 魔法陣|[図形 v1](../src/editor/fx/motifs.ts)|魔法・幻想 / 図形 / 魔法陣|![FX049](../evidence/phase6a/gallery/FX049.jpg)|
|FX050 ルーン文字|[粒子 v1](../src/editor/fx/art.ts)|魔法・幻想 / ルーン文字 / 魔術|![FX050](../evidence/phase6a/gallery/FX050.jpg)|
|FX051 魔力の粒子|[粒子 v1](../src/editor/fx/art.ts)|魔法・幻想 / 魔力の粒子 / 魔法|![FX051](../evidence/phase6a/gallery/FX051.jpg)|
|FX052 光の軌跡|[粒子 v1](../src/editor/fx/art.ts)|魔法・幻想 / 光の軌跡 / 流星|![FX052](../evidence/phase6a/gallery/FX052.jpg)|
|FX053 魔力の渦|[粒子 v1](../src/editor/fx/art.ts)|魔法・幻想 / 魔力の渦 / 魔術|![FX053](../evidence/phase6a/gallery/FX053.jpg)|
|FX054 星座|[粒子 v1](../src/editor/fx/art.ts)|魔法・幻想 / 星座 / 星空|![FX054](../evidence/phase6a/gallery/FX054.jpg)|
|FX055 月相|[粒子 v1](../src/editor/fx/art.ts)|魔法・幻想 / 月相 / 月夜|![FX055](../evidence/phase6a/gallery/FX055.jpg)|
|FX056 浮遊クリスタル|[粒子 v1](../src/editor/fx/art.ts)|魔法・幻想 / 浮遊クリスタル / 宝石|![FX056](../evidence/phase6a/gallery/FX056.jpg)|
|FX057 オーロラ|[粒子 v1](../src/editor/fx/art.ts)|魔法・幻想 / オーロラ / 夜空|![FX057](../evidence/phase6a/gallery/FX057.jpg)|

## 生き物・羽根

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX058 蝶|[粒子 v1](../src/editor/fx/art.ts)|生き物・羽根 / 蝶 / 妖精|![FX058](../evidence/phase6a/gallery/FX058.jpg)|
|FX059 蛾|[粒子 v1](../src/editor/fx/art.ts)|生き物・羽根 / 蛾 / 夜|![FX059](../evidence/phase6a/gallery/FX059.jpg)|
|FX060 白い羽根|[粒子 v1](../src/editor/fx/motifs.ts)|生き物・羽根 / 粒子 / 白い羽根|![FX060](../evidence/phase6a/gallery/FX060.jpg)|
|FX061 黒い羽根|[粒子 v1](../src/editor/fx/art.ts)|生き物・羽根 / 黒い羽根 / 鴉|![FX061](../evidence/phase6a/gallery/FX061.jpg)|
|FX062 鳥のシルエット|[粒子 v1](../src/editor/fx/art.ts)|生き物・羽根 / 鳥のシルエット / 空|![FX062](../evidence/phase6a/gallery/FX062.jpg)|
|FX063 魚のシルエット|[粒子 v1](../src/editor/fx/art.ts)|生き物・羽根 / 魚のシルエット / 海|![FX063](../evidence/phase6a/gallery/FX063.jpg)|

## 和風

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX064 金箔|[粒子 v1](../src/editor/fx/art.ts)|和風 / 金箔 / 王宮|![FX064](../evidence/phase6a/gallery/FX064.jpg)|
|FX065 銀箔|[粒子 v1](../src/editor/fx/art.ts)|和風 / 銀箔 / 銀|![FX065](../evidence/phase6a/gallery/FX065.jpg)|
|FX066 墨飛沫|[粒子 v1](../src/editor/fx/art.ts)|和風 / 墨飛沫 / 墨|![FX066](../evidence/phase6a/gallery/FX066.jpg)|
|FX067 霞|[粒子 v1](../src/editor/fx/art.ts)|和風 / 霞 / 雲|![FX067](../evidence/phase6a/gallery/FX067.jpg)|
|FX068 流水紋|[粒子 v1](../src/editor/fx/art.ts)|和風 / 流水紋 / 水|![FX068](../evidence/phase6a/gallery/FX068.jpg)|
|FX069 青海波|[模様 v1](../src/editor/fx/fields.ts)|和風 / 模様 / 青海波|![FX069](../evidence/phase6a/gallery/FX069.jpg)|
|FX070 麻の葉|[模様 v1](../src/editor/fx/fields.ts)|和風 / 麻の葉 / 和柄|![FX070](../evidence/phase6a/gallery/FX070.jpg)|
|FX071 和紙の繊維|[粒子 v1](../src/editor/fx/art.ts)|和風 / 和紙の繊維 / 紙|![FX071](../evidence/phase6a/gallery/FX071.jpg)|

## SF・デジタル

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX072 グリッチ|[歪み v1](../src/editor/fx/draw.ts)|SF・デジタル / 歪み / グリッチ|![FX072](../evidence/phase6a/gallery/FX072.jpg)|
|FX073 走査線|[模様 v1](../src/editor/fx/fields.ts)|SF・デジタル / 走査線 / 映像|![FX073](../evidence/phase6a/gallery/FX073.jpg)|
|FX074 電子粒子|[粒子 v1](../src/editor/fx/art.ts)|SF・デジタル / 電子粒子 / 電脳|![FX074](../evidence/phase6a/gallery/FX074.jpg)|
|FX075 回路|[粒子 v1](../src/editor/fx/art.ts)|SF・デジタル / 回路 / 機械|![FX075](../evidence/phase6a/gallery/FX075.jpg)|
|FX076 六角形|[粒子 v1](../src/editor/fx/art.ts)|SF・デジタル / 六角形 / 蜂の巣|![FX076](../evidence/phase6a/gallery/FX076.jpg)|
|FX077 バイナリ文字|[粒子 v1](../src/editor/fx/art.ts)|SF・デジタル / バイナリ文字 / 電脳|![FX077](../evidence/phase6a/gallery/FX077.jpg)|
|FX078 ホログラム|[粒子 v1](../src/editor/fx/art.ts)|SF・デジタル / ホログラム / 映像|![FX078](../evidence/phase6a/gallery/FX078.jpg)|
|FX079 ピクセル崩壊|[粒子 v1](../src/editor/fx/art.ts)|SF・デジタル / ピクセル崩壊 / 電脳|![FX079](../evidence/phase6a/gallery/FX079.jpg)|
|FX080 デジタルノイズ|[粒子 v1](../src/editor/fx/art.ts)|SF・デジタル / デジタルノイズ / 映像|![FX080](../evidence/phase6a/gallery/FX080.jpg)|

## レトロ・質感

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX081 フィルムノイズ|[質感 v1](../src/editor/fx/fields.ts)|レトロ・質感 / 質感 / フィルムノイズ|![FX081](../evidence/phase6a/gallery/FX081.jpg)|
|FX082 フィルム傷|[粒子 v1](../src/editor/fx/art.ts)|レトロ・質感 / フィルム傷 / 映画|![FX082](../evidence/phase6a/gallery/FX082.jpg)|
|FX083 古紙|[質感 v2](../src/editor/fx/fields.ts)|レトロ・質感 / 質感 / 古紙|![FX083](../evidence/phase6a/gallery/FX083.jpg)|
|FX084 インク染み|[粒子 v1](../src/editor/fx/art.ts)|レトロ・質感 / インク染み / 古書|![FX084](../evidence/phase6a/gallery/FX084.jpg)|
|FX085 キャンバス地|[模様 v1](../src/editor/fx/fields.ts)|レトロ・質感 / キャンバス地 / 絵画|![FX085](../evidence/phase6a/gallery/FX085.jpg)|
|FX086 布地|[模様 v1](../src/editor/fx/fields.ts)|レトロ・質感 / 布地 / 織物|![FX086](../evidence/phase6a/gallery/FX086.jpg)|
|FX087 ひび割れ|[粒子 v1](../src/editor/fx/art.ts)|レトロ・質感 / ひび割れ / 石|![FX087](../evidence/phase6a/gallery/FX087.jpg)|

## ポップ・キュート

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX088 ハート|[粒子 v1](../src/editor/fx/art.ts)|ポップ・キュート / ハート / 恋|![FX088](../evidence/phase6a/gallery/FX088.jpg)|
|FX089 星|[粒子 v1](../src/editor/fx/art.ts)|ポップ・キュート / 星 / 夜空|![FX089](../evidence/phase6a/gallery/FX089.jpg)|
|FX090 リボン|[粒子 v1](../src/editor/fx/art.ts)|ポップ・キュート / リボン / 贈り物|![FX090](../evidence/phase6a/gallery/FX090.jpg)|
|FX091 紙吹雪|[粒子 v1](../src/editor/fx/art.ts)|ポップ・キュート / 紙吹雪 / 祝い|![FX091](../evidence/phase6a/gallery/FX091.jpg)|
|FX092 ドット|[粒子 v1](../src/editor/fx/art.ts)|ポップ・キュート / ドット / 水玉|![FX092](../evidence/phase6a/gallery/FX092.jpg)|
|FX093 シャボン玉|[粒子 v1](../src/editor/fx/art.ts)|ポップ・キュート / シャボン玉 / 虹|![FX093](../evidence/phase6a/gallery/FX093.jpg)|
|FX094 音符|[粒子 v1](../src/editor/fx/art.ts)|ポップ・キュート / 音符 / 音楽|![FX094](../evidence/phase6a/gallery/FX094.jpg)|

## ダーク・ホラー

|ID・名称|方式・版・実装元|検索語|実描画|
|---|---|---|---|
|FX095 割れたガラス|[粒子 v1](../src/editor/fx/art.ts)|ダーク・ホラー / 割れたガラス / 破片|![FX095](../evidence/phase6a/gallery/FX095.jpg)|
|FX096 血飛沫|[粒子 v1](../src/editor/fx/motifs.ts)|ダーク・ホラー / 粒子 / 血飛沫|![FX096](../evidence/phase6a/gallery/FX096.jpg)|
|FX097 鎖|[粒子 v1](../src/editor/fx/art.ts)|ダーク・ホラー / 鎖 / 牢獄|![FX097](../evidence/phase6a/gallery/FX097.jpg)|
|FX098 蜘蛛の巣|[粒子 v1](../src/editor/fx/art.ts)|ダーク・ホラー / 蜘蛛の巣 / 蜘蛛|![FX098](../evidence/phase6a/gallery/FX098.jpg)|
|FX099 黒い茨|[粒子 v1](../src/editor/fx/art.ts)|ダーク・ホラー / 黒い茨 / 棘|![FX099](../evidence/phase6a/gallery/FX099.jpg)|
|FX100 赤い靄|[粒子 v1](../src/editor/fx/art.ts)|ダーク・ホラー / 赤い靄 / 闇|![FX100](../evidence/phase6a/gallery/FX100.jpg)|

## 組み合わせ

[セット色](../src/editor/fx/actions.ts)。左から下層順。展開後は各層を個別に編集可能。

|名称|構成|実描画|
|---|---|---|
|春の訪れ|FX020, FX001|![set0](../evidence/phase6a/gallery/set0.jpg)|
|静寂の雪夜|FX024, FX012|![set1](../evidence/phase6a/gallery/set1.jpg)|
|天上の祝福|FX025, FX020, FX060|![set2](../evidence/phase6a/gallery/set2.jpg)|
|古い記憶|FX083, FX081|![set3](../evidence/phase6a/gallery/set3.jpg)|
|桜月夜|FX042, FX055, FX001|![set4](../evidence/phase6a/gallery/set4.jpg)|
|白銀の祈り|FX060, FX011, FX021|![set5](../evidence/phase6a/gallery/set5.jpg)|
|王宮の晩餐|FX025, FX020, FX029|![set6](../evidence/phase6a/gallery/set6.jpg)|
|真紅の誓い|FX051, FX002|![set7](../evidence/phase6a/gallery/set7.jpg)|
|宵闇の誘惑|FX042, FX061|![set8](../evidence/phase6a/gallery/set8.jpg)|
|深海の夢|FX035, FX030, FX051|![set9](../evidence/phase6a/gallery/set9.jpg)|
|人魚の歌|FX028, FX033, FX030|![set10](../evidence/phase6a/gallery/set10.jpg)|
|砂漠の残光|FX025, FX067, FX020|![set11](../evidence/phase6a/gallery/set11.jpg)|
|亡国の残火|FX045, FX039, FX037|![set12](../evidence/phase6a/gallery/set12.jpg)|
|禁忌の魔術|FX047, FX049, FX050|![set13](../evidence/phase6a/gallery/set13.jpg)|
|妖の森|FX042, FX058, FX023|![set14](../evidence/phase6a/gallery/set14.jpg)|
|因習の里|FX067, FX066, FX004|![set15](../evidence/phase6a/gallery/set15.jpg)|
|電脳世界|FX073, FX074, FX072|![set16](../evidence/phase6a/gallery/set16.jpg)|
|甘いひととき|FX024, FX088, FX090|![set17](../evidence/phase6a/gallery/set17.jpg)|
|星空の約束|FX054, FX022, FX027|![set18](../evidence/phase6a/gallery/set18.jpg)|
|壊れた楽園|FX100, FX099, FX095|![set19](../evidence/phase6a/gallery/set19.jpg)|

## 新旧比較

同一シードで各版の初期設定を比較。薄霧には既定フェードの差も含む。

|変更|v1|v2|
|---|---|---|
|FX024 ボケ光の縁線をなくし、中心と外周の濃淡を分離|![FX024-old](../evidence/phase6a/gallery/FX024-old.jpg)|![FX024](../evidence/phase6a/gallery/FX024.jpg)|
|FX042 薄霧の雲塊を増やし、短い外周減衰を緩和|![FX042-old](../evidence/phase6a/gallery/FX042-old.jpg)|![FX042](../evidence/phase6a/gallery/FX042.jpg)|
|FX083 古紙の角の変色を丸くし、繊維と細かな斑点を合成|![FX083-old](../evidence/phase6a/gallery/FX083-old.jpg)|![FX083](../evidence/phase6a/gallery/FX083.jpg)|
