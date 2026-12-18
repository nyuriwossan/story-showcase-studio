# Phase 6B　装飾カタログ・素材ライセンス台帳

[全30セット](#装飾セット) ｜ [基本図形21点](../evidence/phase6b/decor-SH.png) ｜ [全項目の定義・初期値・検索語](../evidence/phase6b/materials.json) ｜ [文書06](06_DECORATION_CATALOG.md)

12カテゴリのDC001〜DC180をすべて収録。従来26点、新規154点、未収録0点。SH001〜SH021、持ち込み素材、配色違いは装飾数から除外。セットは従来4組と新規26組。IDと構成は配信ビルドの[実装定義](../src/editor/decor/catalog.ts)による。

## 全行に共通する出所と許諾

作品紹介画像工房プロジェクトが制作。Codexによる独自の手続き描画で、第三者の素材、ロゴや作品の固有図案を取り込んでいない。家紋風図案、印章、バーコードなどは創作用。実在の紋章の再現や機械読み取りを意図しない。[プロジェクトのISC表記](../package.json)に従い、コードの利用、改変、配布時には著作権と許諾表示を維持する。素材単体の別ライセンスは設けていない。ユーザー持ち込み分の権利はユーザーが管理する。

参照元は[共通描画](../src/editor/decor/draw.ts)、[従来の部品と伸縮](../src/editor/decor/ornaments.ts)、[新規図案と繰り返し](../src/editor/decor/engraving.ts)、[図形](../src/editor/decor/geometry.ts)、[セット配置](../src/editor/decor/actions.ts)。[作例生成試験](../tests/decor-gallery.mjs)でChromiumの実描画からJPEGを生成。暗色台紙に単体420×286、セット400×560。明色・縦長・横長・縮小の測定は[試験記録](PHASE_6B_TESTS.md)を参照。

[飾り枠](#飾り枠) ｜ [コーナー装飾](#コーナー装飾) ｜ [装飾罫線](#装飾罫線) ｜ [紋章・エンブレム](#紋章エンブレム) ｜ [リボン・ラベル](#リボンラベル) ｜ [封蝋・スタンプ](#封蝋スタンプ) ｜ [植物装飾](#植物装飾) ｜ [宝石・アクセサリー](#宝石アクセサリー) ｜ [和風装飾](#和風装飾) ｜ [機械・SF装飾](#機械sf装飾) ｜ [吹き出し](#吹き出し) ｜ [背景模様](#背景模様)

## 飾り枠

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC001|アンティーク|v1|継続|![DC001](../evidence/phase6b/gallery/DC001.jpg)|
|DC002|ゴシック|v1|継続|![DC002](../evidence/phase6b/gallery/DC002.jpg)|
|DC003|バロック|v1|新規|![DC003](../evidence/phase6b/gallery/DC003.jpg)|
|DC004|ロココ|v1|新規|![DC004](../evidence/phase6b/gallery/DC004.jpg)|
|DC005|アールヌーヴォー|v1|新規|![DC005](../evidence/phase6b/gallery/DC005.jpg)|
|DC006|アールデコ|v1|新規|![DC006](../evidence/phase6b/gallery/DC006.jpg)|
|DC007|レース|v1|新規|![DC007](../evidence/phase6b/gallery/DC007.jpg)|
|DC008|薔薇|v1|新規|![DC008](../evidence/phase6b/gallery/DC008.jpg)|
|DC009|蔦|v1|新規|![DC009](../evidence/phase6b/gallery/DC009.jpg)|
|DC010|桜|v1|新規|![DC010](../evidence/phase6b/gallery/DC010.jpg)|
|DC011|月星|v1|新規|![DC011](../evidence/phase6b/gallery/DC011.jpg)|
|DC012|宝石|v1|新規|![DC012](../evidence/phase6b/gallery/DC012.jpg)|
|DC013|二重枠|v1|継続|![DC013](../evidence/phase6b/gallery/DC013.jpg)|
|DC014|アーチ|v1|新規|![DC014](../evidence/phase6b/gallery/DC014.jpg)|
|DC015|和風|v1|新規|![DC015](../evidence/phase6b/gallery/DC015.jpg)|
|DC016|組紐|v1|新規|![DC016](../evidence/phase6b/gallery/DC016.jpg)|
|DC017|金属|v1|新規|![DC017](../evidence/phase6b/gallery/DC017.jpg)|
|DC018|SF|v1|新規|![DC018](../evidence/phase6b/gallery/DC018.jpg)|
|DC019|フィルム|v1|新規|![DC019](../evidence/phase6b/gallery/DC019.jpg)|
|DC020|手書き|v1|新規|![DC020](../evidence/phase6b/gallery/DC020.jpg)|

## コーナー装飾

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC021|唐草|v1|継続|![DC021](../evidence/phase6b/gallery/DC021.jpg)|
|DC022|薔薇|v1|新規|![DC022](../evidence/phase6b/gallery/DC022.jpg)|
|DC023|百合|v1|新規|![DC023](../evidence/phase6b/gallery/DC023.jpg)|
|DC024|桜|v1|新規|![DC024](../evidence/phase6b/gallery/DC024.jpg)|
|DC025|蔦|v1|新規|![DC025](../evidence/phase6b/gallery/DC025.jpg)|
|DC026|月桂樹|v1|新規|![DC026](../evidence/phase6b/gallery/DC026.jpg)|
|DC027|羽根|v1|新規|![DC027](../evidence/phase6b/gallery/DC027.jpg)|
|DC028|レース|v1|新規|![DC028](../evidence/phase6b/gallery/DC028.jpg)|
|DC029|宝石|v1|新規|![DC029](../evidence/phase6b/gallery/DC029.jpg)|
|DC030|幾何学|v1|新規|![DC030](../evidence/phase6b/gallery/DC030.jpg)|
|DC031|アールデコ|v1|新規|![DC031](../evidence/phase6b/gallery/DC031.jpg)|
|DC032|雲|v1|新規|![DC032](../evidence/phase6b/gallery/DC032.jpg)|
|DC033|水引|v1|新規|![DC033](../evidence/phase6b/gallery/DC033.jpg)|
|DC034|金属|v1|新規|![DC034](../evidence/phase6b/gallery/DC034.jpg)|
|DC035|回路|v1|新規|![DC035](../evidence/phase6b/gallery/DC035.jpg)|

## 装飾罫線

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC036|直線罫|v1|継続|![DC036](../evidence/phase6b/gallery/DC036.jpg)|
|DC037|二重線|v1|新規|![DC037](../evidence/phase6b/gallery/DC037.jpg)|
|DC038|点線|v1|新規|![DC038](../evidence/phase6b/gallery/DC038.jpg)|
|DC039|波線|v1|新規|![DC039](../evidence/phase6b/gallery/DC039.jpg)|
|DC040|クラシカル曲線|v1|新規|![DC040](../evidence/phase6b/gallery/DC040.jpg)|
|DC041|宝石罫|v1|継続|![DC041](../evidence/phase6b/gallery/DC041.jpg)|
|DC042|月星罫|v1|継続|![DC042](../evidence/phase6b/gallery/DC042.jpg)|
|DC043|桜|v1|新規|![DC043](../evidence/phase6b/gallery/DC043.jpg)|
|DC044|薔薇|v1|新規|![DC044](../evidence/phase6b/gallery/DC044.jpg)|
|DC045|蔦|v1|新規|![DC045](../evidence/phase6b/gallery/DC045.jpg)|
|DC046|レース|v1|新規|![DC046](../evidence/phase6b/gallery/DC046.jpg)|
|DC047|水引|v1|新規|![DC047](../evidence/phase6b/gallery/DC047.jpg)|
|DC048|組紐|v1|新規|![DC048](../evidence/phase6b/gallery/DC048.jpg)|
|DC049|魔法陣|v1|新規|![DC049](../evidence/phase6b/gallery/DC049.jpg)|
|DC050|回路|v1|新規|![DC050](../evidence/phase6b/gallery/DC050.jpg)|
|DC051|フィルム|v1|新規|![DC051](../evidence/phase6b/gallery/DC051.jpg)|
|DC052|ハート|v1|新規|![DC052](../evidence/phase6b/gallery/DC052.jpg)|
|DC053|羽根|v1|新規|![DC053](../evidence/phase6b/gallery/DC053.jpg)|
|DC054|鍵|v1|新規|![DC054](../evidence/phase6b/gallery/DC054.jpg)|
|DC055|真珠|v1|新規|![DC055](../evidence/phase6b/gallery/DC055.jpg)|

## 紋章・エンブレム

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC056|王冠|v1|新規|![DC056](../evidence/phase6b/gallery/DC056.jpg)|
|DC057|盾|v1|継続|![DC057](../evidence/phase6b/gallery/DC057.jpg)|
|DC058|月桂冠|v1|新規|![DC058](../evidence/phase6b/gallery/DC058.jpg)|
|DC059|翼|v1|新規|![DC059](../evidence/phase6b/gallery/DC059.jpg)|
|DC060|剣|v1|新規|![DC060](../evidence/phase6b/gallery/DC060.jpg)|
|DC061|獅子風|v1|新規|![DC061](../evidence/phase6b/gallery/DC061.jpg)|
|DC062|鷲風|v1|新規|![DC062](../evidence/phase6b/gallery/DC062.jpg)|
|DC063|星|v1|新規|![DC063](../evidence/phase6b/gallery/DC063.jpg)|
|DC064|月|v1|新規|![DC064](../evidence/phase6b/gallery/DC064.jpg)|
|DC065|太陽|v1|新規|![DC065](../evidence/phase6b/gallery/DC065.jpg)|
|DC066|花|v1|新規|![DC066](../evidence/phase6b/gallery/DC066.jpg)|
|DC067|鍵|v1|新規|![DC067](../evidence/phase6b/gallery/DC067.jpg)|
|DC068|百合紋風|v1|新規|![DC068](../evidence/phase6b/gallery/DC068.jpg)|
|DC069|双翼盾|v1|新規|![DC069](../evidence/phase6b/gallery/DC069.jpg)|
|DC070|円形メダリオン|v1|継続|![DC070](../evidence/phase6b/gallery/DC070.jpg)|

## リボン・ラベル

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC071|直線帯|v1|新規|![DC071](../evidence/phase6b/gallery/DC071.jpg)|
|DC072|折り返し帯|v1|継続|![DC072](../evidence/phase6b/gallery/DC072.jpg)|
|DC073|曲線リボン|v1|新規|![DC073](../evidence/phase6b/gallery/DC073.jpg)|
|DC074|斜め帯|v1|新規|![DC074](../evidence/phase6b/gallery/DC074.jpg)|
|DC075|二股帯|v1|新規|![DC075](../evidence/phase6b/gallery/DC075.jpg)|
|DC076|タグ|v1|新規|![DC076](../evidence/phase6b/gallery/DC076.jpg)|
|DC077|付箋|v1|新規|![DC077](../evidence/phase6b/gallery/DC077.jpg)|
|DC078|見出しラベル|v1|新規|![DC078](../evidence/phase6b/gallery/DC078.jpg)|
|DC079|角丸ラベル|v1|継続|![DC079](../evidence/phase6b/gallery/DC079.jpg)|
|DC080|旗|v1|新規|![DC080](../evidence/phase6b/gallery/DC080.jpg)|
|DC081|下げ札|v1|新規|![DC081](../evidence/phase6b/gallery/DC081.jpg)|
|DC082|マスキングテープ|v1|新規|![DC082](../evidence/phase6b/gallery/DC082.jpg)|
|DC083|フィルムラベル|v1|新規|![DC083](../evidence/phase6b/gallery/DC083.jpg)|
|DC084|章番号札|v1|新規|![DC084](../evidence/phase6b/gallery/DC084.jpg)|
|DC085|吹き出しタグ|v1|新規|![DC085](../evidence/phase6b/gallery/DC085.jpg)|

## 封蝋・スタンプ

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC086|円形封蝋|v1|新規|![DC086](../evidence/phase6b/gallery/DC086.jpg)|
|DC087|不規則封蝋|v1|継続|![DC087](../evidence/phase6b/gallery/DC087.jpg)|
|DC088|楕円封蝋|v1|新規|![DC088](../evidence/phase6b/gallery/DC088.jpg)|
|DC089|花形封蝋|v1|新規|![DC089](../evidence/phase6b/gallery/DC089.jpg)|
|DC090|消印|v1|新規|![DC090](../evidence/phase6b/gallery/DC090.jpg)|
|DC091|機密印|v1|継続|![DC091](../evidence/phase6b/gallery/DC091.jpg)|
|DC092|警告印|v1|新規|![DC092](../evidence/phase6b/gallery/DC092.jpg)|
|DC093|承認印|v1|新規|![DC093](../evidence/phase6b/gallery/DC093.jpg)|
|DC094|角印|v1|新規|![DC094](../evidence/phase6b/gallery/DC094.jpg)|
|DC095|丸印|v1|新規|![DC095](../evidence/phase6b/gallery/DC095.jpg)|

## 植物装飾

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC096|薔薇|v1|新規|![DC096](../evidence/phase6b/gallery/DC096.jpg)|
|DC097|桜|v1|新規|![DC097](../evidence/phase6b/gallery/DC097.jpg)|
|DC098|蔦|v1|新規|![DC098](../evidence/phase6b/gallery/DC098.jpg)|
|DC099|百合|v1|新規|![DC099](../evidence/phase6b/gallery/DC099.jpg)|
|DC100|月桂樹|v1|継続|![DC100](../evidence/phase6b/gallery/DC100.jpg)|
|DC101|藤|v1|新規|![DC101](../evidence/phase6b/gallery/DC101.jpg)|
|DC102|彼岸花|v1|新規|![DC102](../evidence/phase6b/gallery/DC102.jpg)|
|DC103|椿|v1|新規|![DC103](../evidence/phase6b/gallery/DC103.jpg)|
|DC104|紫陽花|v1|新規|![DC104](../evidence/phase6b/gallery/DC104.jpg)|
|DC105|紅葉|v1|新規|![DC105](../evidence/phase6b/gallery/DC105.jpg)|
|DC106|銀杏|v1|新規|![DC106](../evidence/phase6b/gallery/DC106.jpg)|
|DC107|オリーブ|v1|新規|![DC107](../evidence/phase6b/gallery/DC107.jpg)|
|DC108|麦穂|v1|新規|![DC108](../evidence/phase6b/gallery/DC108.jpg)|
|DC109|シダ|v1|新規|![DC109](../evidence/phase6b/gallery/DC109.jpg)|
|DC110|花束|v1|新規|![DC110](../evidence/phase6b/gallery/DC110.jpg)|

## 宝石・アクセサリー

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC111|ダイヤ|v1|継続|![DC111](../evidence/phase6b/gallery/DC111.jpg)|
|DC112|涙滴宝石|v1|新規|![DC112](../evidence/phase6b/gallery/DC112.jpg)|
|DC113|楕円宝石|v1|新規|![DC113](../evidence/phase6b/gallery/DC113.jpg)|
|DC114|結晶|v1|新規|![DC114](../evidence/phase6b/gallery/DC114.jpg)|
|DC115|真珠|v1|新規|![DC115](../evidence/phase6b/gallery/DC115.jpg)|
|DC116|真珠連|v1|新規|![DC116](../evidence/phase6b/gallery/DC116.jpg)|
|DC117|鎖|v1|新規|![DC117](../evidence/phase6b/gallery/DC117.jpg)|
|DC118|ペンダント|v1|新規|![DC118](../evidence/phase6b/gallery/DC118.jpg)|
|DC119|指輪風|v1|新規|![DC119](../evidence/phase6b/gallery/DC119.jpg)|
|DC120|ブローチ|v1|新規|![DC120](../evidence/phase6b/gallery/DC120.jpg)|

## 和風装飾

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC121|水引梅結び|v1|新規|![DC121](../evidence/phase6b/gallery/DC121.jpg)|
|DC122|水引あわじ結び|v1|新規|![DC122](../evidence/phase6b/gallery/DC122.jpg)|
|DC123|組紐|v1|新規|![DC123](../evidence/phase6b/gallery/DC123.jpg)|
|DC124|扇|v1|継続|![DC124](../evidence/phase6b/gallery/DC124.jpg)|
|DC125|折鶴|v1|新規|![DC125](../evidence/phase6b/gallery/DC125.jpg)|
|DC126|和傘|v1|新規|![DC126](../evidence/phase6b/gallery/DC126.jpg)|
|DC127|雲|v1|新規|![DC127](../evidence/phase6b/gallery/DC127.jpg)|
|DC128|家紋風桜|v1|新規|![DC128](../evidence/phase6b/gallery/DC128.jpg)|
|DC129|家紋風桐|v1|新規|![DC129](../evidence/phase6b/gallery/DC129.jpg)|
|DC130|家紋風藤|v1|新規|![DC130](../evidence/phase6b/gallery/DC130.jpg)|
|DC131|家紋風月|v1|新規|![DC131](../evidence/phase6b/gallery/DC131.jpg)|
|DC132|短冊|v1|新規|![DC132](../evidence/phase6b/gallery/DC132.jpg)|
|DC133|巻物|v1|新規|![DC133](../evidence/phase6b/gallery/DC133.jpg)|
|DC134|鈴|v1|新規|![DC134](../evidence/phase6b/gallery/DC134.jpg)|
|DC135|御札風|v1|新規|![DC135](../evidence/phase6b/gallery/DC135.jpg)|

## 機械・SF装飾

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC136|歯車|v1|継続|![DC136](../evidence/phase6b/gallery/DC136.jpg)|
|DC137|二重歯車|v1|新規|![DC137](../evidence/phase6b/gallery/DC137.jpg)|
|DC138|回路|v1|新規|![DC138](../evidence/phase6b/gallery/DC138.jpg)|
|DC139|HUD枠|v1|新規|![DC139](../evidence/phase6b/gallery/DC139.jpg)|
|DC140|照準風図形|v1|新規|![DC140](../evidence/phase6b/gallery/DC140.jpg)|
|DC141|計器|v1|新規|![DC141](../evidence/phase6b/gallery/DC141.jpg)|
|DC142|バーコード風|v1|新規|![DC142](../evidence/phase6b/gallery/DC142.jpg)|
|DC143|データラベル|v1|新規|![DC143](../evidence/phase6b/gallery/DC143.jpg)|
|DC144|六角セル|v1|新規|![DC144](../evidence/phase6b/gallery/DC144.jpg)|
|DC145|端子|v1|新規|![DC145](../evidence/phase6b/gallery/DC145.jpg)|
|DC146|金属板|v1|新規|![DC146](../evidence/phase6b/gallery/DC146.jpg)|
|DC147|リベット|v1|新規|![DC147](../evidence/phase6b/gallery/DC147.jpg)|
|DC148|警告帯|v1|新規|![DC148](../evidence/phase6b/gallery/DC148.jpg)|
|DC149|軌道線|v1|新規|![DC149](../evidence/phase6b/gallery/DC149.jpg)|
|DC150|電波|v1|新規|![DC150](../evidence/phase6b/gallery/DC150.jpg)|

## 吹き出し

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC151|丸型|v1|継続|![DC151](../evidence/phase6b/gallery/DC151.jpg)|
|DC152|角型|v1|新規|![DC152](../evidence/phase6b/gallery/DC152.jpg)|
|DC153|思考|v1|継続|![DC153](../evidence/phase6b/gallery/DC153.jpg)|
|DC154|叫び|v1|継続|![DC154](../evidence/phase6b/gallery/DC154.jpg)|
|DC155|手書き|v1|新規|![DC155](../evidence/phase6b/gallery/DC155.jpg)|
|DC156|雲型|v1|新規|![DC156](../evidence/phase6b/gallery/DC156.jpg)|
|DC157|チャット左|v1|継続|![DC157](../evidence/phase6b/gallery/DC157.jpg)|
|DC158|チャット右|v1|継続|![DC158](../evidence/phase6b/gallery/DC158.jpg)|
|DC159|セリフ引用カード|v1|継続|![DC159](../evidence/phase6b/gallery/DC159.jpg)|
|DC160|一問一答|v1|継続|![DC160](../evidence/phase6b/gallery/DC160.jpg)|

## 背景模様

|ID|素材|版|収録|実描画|
|---|---|---|---|---|
|DC161|ダマスク|v1|新規|![DC161](../evidence/phase6b/gallery/DC161.jpg)|
|DC162|アーガイル|v1|新規|![DC162](../evidence/phase6b/gallery/DC162.jpg)|
|DC163|市松|v1|継続|![DC163](../evidence/phase6b/gallery/DC163.jpg)|
|DC164|青海波|v1|新規|![DC164](../evidence/phase6b/gallery/DC164.jpg)|
|DC165|麻の葉|v1|新規|![DC165](../evidence/phase6b/gallery/DC165.jpg)|
|DC166|格子|v1|新規|![DC166](../evidence/phase6b/gallery/DC166.jpg)|
|DC167|ドット|v1|新規|![DC167](../evidence/phase6b/gallery/DC167.jpg)|
|DC168|ストライプ|v1|新規|![DC168](../evidence/phase6b/gallery/DC168.jpg)|
|DC169|六角形|v1|新規|![DC169](../evidence/phase6b/gallery/DC169.jpg)|
|DC170|星柄|v1|継続|![DC170](../evidence/phase6b/gallery/DC170.jpg)|
|DC171|レース|v1|新規|![DC171](../evidence/phase6b/gallery/DC171.jpg)|
|DC172|回路|v1|新規|![DC172](../evidence/phase6b/gallery/DC172.jpg)|
|DC173|唐草|v1|新規|![DC173](../evidence/phase6b/gallery/DC173.jpg)|
|DC174|千鳥格子|v1|新規|![DC174](../evidence/phase6b/gallery/DC174.jpg)|
|DC175|菱格子|v1|新規|![DC175](../evidence/phase6b/gallery/DC175.jpg)|
|DC176|花柄|v1|新規|![DC176](../evidence/phase6b/gallery/DC176.jpg)|
|DC177|波紋|v1|新規|![DC177](../evidence/phase6b/gallery/DC177.jpg)|
|DC178|フィルム孔|v1|新規|![DC178](../evidence/phase6b/gallery/DC178.jpg)|
|DC179|幾何学タイル|v1|新規|![DC179](../evidence/phase6b/gallery/DC179.jpg)|
|DC180|アラベスク|v1|新規|![DC180](../evidence/phase6b/gallery/DC180.jpg)|

## 装飾セット

構成は挿入順。文書06の「古書風枠」はアンティーク、「写真枠」は二重枠、「幾何枠」はアールデコで構成した。「レトロ書簡」の手書き罫には手書きの囲み枠DC020を使う。「字幕帯」は直線帯を使う。各セットは適用後にレイヤー単位で編集可能。

|セット|構成ID|収録|実描画|
|---|---|---|---|
|月下の物語|SH017、SH010、DC042|継続|![月下の物語](../evidence/phase6b/gallery/set0.jpg)|
|星詠み|SH010、SH017、DC070|継続|![星詠み](../evidence/phase6b/gallery/set1.jpg)|
|漫画の一幕|DC154、DC153、DC151|継続|![漫画の一幕](../evidence/phase6b/gallery/set2.jpg)|
|ミニマル|DC013、DC036、DC079|継続|![ミニマル](../evidence/phase6b/gallery/set3.jpg)|
|王宮の肖像|DC003、DC056、DC100、DC057|新規|![王宮の肖像](../evidence/phase6b/gallery/set4.jpg)|
|古き洋館|DC001、DC067、DC087、DC040|新規|![古き洋館](../evidence/phase6b/gallery/set5.jpg)|
|ゴシックロマンス|DC007、DC096、SH016、DC073|新規|![ゴシックロマンス](../evidence/phase6b/gallery/set6.jpg)|
|桜の約束|DC097、DC043、DC073|新規|![桜の約束](../evidence/phase6b/gallery/set7.jpg)|
|和の雅|DC164、DC128、DC121|新規|![和の雅](../evidence/phase6b/gallery/set8.jpg)|
|因習の里|DC133、DC102、DC095|新規|![因習の里](../evidence/phase6b/gallery/set9.jpg)|
|深海の夢|DC177、DC115、DC112|新規|![深海の夢](../evidence/phase6b/gallery/set10.jpg)|
|砂漠の王国|DC180、DC006、DC113|新規|![砂漠の王国](../evidence/phase6b/gallery/set11.jpg)|
|魔術師の書|DC001、DC049、DC070|新規|![魔術師の書](../evidence/phase6b/gallery/set12.jpg)|
|機械仕掛け|DC017、DC137、DC117|新規|![機械仕掛け](../evidence/phase6b/gallery/set13.jpg)|
|機密資料|DC091、DC143、DC148|新規|![機密資料](../evidence/phase6b/gallery/set14.jpg)|
|甘い日常|DC020、DC052、DC073|新規|![甘い日常](../evidence/phase6b/gallery/set15.jpg)|
|思い出のアルバム|DC013、DC082、DC077|新規|![思い出のアルバム](../evidence/phase6b/gallery/set16.jpg)|
|映画のワンシーン|DC019、DC071、DC084|新規|![映画のワンシーン](../evidence/phase6b/gallery/set17.jpg)|
|白銀の祈り|DC013、DC027、DC114|新規|![白銀の祈り](../evidence/phase6b/gallery/set18.jpg)|
|黒い森|DC025、DC109、DC021|新規|![黒い森](../evidence/phase6b/gallery/set19.jpg)|
|花園|DC176、DC110、DC099|新規|![花園](../evidence/phase6b/gallery/set20.jpg)|
|春の便り|DC101、DC089、DC132|新規|![春の便り](../evidence/phase6b/gallery/set21.jpg)|
|秋の旅|DC133、DC105、DC106|新規|![秋の旅](../evidence/phase6b/gallery/set22.jpg)|
|天上の翼|DC059、DC065、DC058|新規|![天上の翼](../evidence/phase6b/gallery/set23.jpg)|
|騎士団|DC080、DC060、DC057|新規|![騎士団](../evidence/phase6b/gallery/set24.jpg)|
|海の宝箱|DC116、DC118、DC117|新規|![海の宝箱](../evidence/phase6b/gallery/set25.jpg)|
|レトロ書簡|DC090、DC076、DC020|新規|![レトロ書簡](../evidence/phase6b/gallery/set26.jpg)|
|電脳都市|DC139、DC138、DC144|新規|![電脳都市](../evidence/phase6b/gallery/set27.jpg)|
|研究記録|DC141、DC142、DC093|新規|![研究記録](../evidence/phase6b/gallery/set28.jpg)|
|和の祝祭|DC124、DC125、DC121|新規|![和の祝祭](../evidence/phase6b/gallery/set29.jpg)|
