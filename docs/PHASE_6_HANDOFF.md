# Phase 6への申し送り　6A正式承認

## Phase 6C　検証版提出・承認待ち

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6c/) ｜ [実装報告](PHASE_6C_REPORT.md) ｜ [60書体・権利台帳](PHASE_6C_FONTS.md) ｜ [30スタイル](PHASE_6C_STYLES.md) ｜ [自動試験](PHASE_6C_TESTS.md) ｜ [実機票](PHASE_6C_QUICK_CHECK.md)

承認タグ phase-6b-approved（623ddd0）から feature/phase-6c-fonts-styles を作成。Project v6を維持し、保存先をv6cに分離した。既存184件を維持し、UX6C-01・02を別記。次は利用者による実機確認とレビュー。6C・Phase 6全体は未承認。承認タグ追加、Phase 7以降への着手、main統合、本番公開、既存工房とPhase 0〜6Bの変更は禁止。[次工程への申し送り](PHASE_7_HANDOFF.md)は記録のみ。

## 以下は以前の判断と引き継ぎ

**Phase 6B正式承認**　[両端末8項目合格](PHASE_6B_QUICK_CHECK.md)。phase-6b-approved。6Cのみ許可。Phase 6全体は未承認。

## Phase 6B　正式承認

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6b/) ｜ [実装報告](PHASE_6B_REPORT.md) ｜ [装飾180点と30組](PHASE_6B_CATALOG.md) ｜ [試験](PHASE_6B_TESTS.md) ｜ [実機確認票](PHASE_6B_QUICK_CHECK.md)

phase-6a-approved（666ab84）から feature/phase-6b-decorations-catalog に分岐。実装7e3910c、配信292eeb4。Project v6、専用保存領域v6b。追加仕様UX6B-01とUX6B-02は確定182件と別管理。Phase 6B正式承認。6Cのみ許可。7以降、Phase 6全体タグ、main統合、本番公開、既存工房や既存の検証環境の変更は禁止。[次工程の申し送り](PHASE_6C_HANDOFF.md)は未着手の範囲を示す。

## 承認済みの基点と旧記録

**Phase 6A正式承認**　[実機6項目合格](PHASE_6A_QUICK_CHECK.md)。承認タグ phase-6a-approved。6Bのみ許可。Phase 6全体は未承認。

## Phase 6A　正式承認

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6a/) ｜ [報告と制約](PHASE_6A_REPORT.md) ｜ [100素材・20セット・権利](PHASE_6A_CATALOG.md) ｜ [試験](PHASE_6A_TESTS.md) ｜ [実機票](PHASE_6A_QUICK_CHECK.md) ｜ [6B申し送り](PHASE_6B_HANDOFF.md)

phase-5-approved（0bd217c）→ feature/phase-6a-effects-catalog（実装43cad8d、配信f599ab2）。Project v6。両端末6項目合格。6Bのみ許可。

## 以下は以前の記録


[Phase 5の実機6項目](PHASE_5_QUICK_CHECK.md)は合格。承認基点は[phase-5-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-5-approved)。Phase 6A正式承認。Phase 6Bのみ着手許可。Phase 6承認タグ、main統合、本番公開は禁止。 以下はPhase 5終了時点の記録。

## 装飾の残数

[台帳](PHASE_5_MATERIALS.md)に基本図形21種、12カテゴリの装飾26点、装飾セット4組。正式目標の装飾150点以上まで最低124点、候補180点のうち未収録154点。セットは[候補30組](06_DECORATION_CATALOG.md)のうち最低26組が残る。月下の物語、星詠み、漫画の一幕、ミニマル以外は未収録。基本図形と色違いは算入しない。

下表は設計上の見通し。「既存」はパスや部品の新規制作で現在の枠、罫線、紋章、図版、タイルなどに加えられる候補。「拡張」は交差の前後処理、専用の反復、計器の目盛り、手描き輪郭、連続曲線などの描画処理も見積もる候補。どちらもまだ使用できない。

|分類|既存方式に追加|描画方式の拡張を検討|
|---|---|---|
|飾り枠|DC003 バロック、DC004 ロココ、DC005 アールヌーヴォー、DC006 アールデコ、DC008 薔薇、DC009 蔦、DC010 桜、DC011 月星、DC012 宝石、DC014 アーチ、DC015 和風、DC017 金属|DC007 レース、DC016 組紐、DC018 SF、DC019 フィルム、DC020 手書き|
|コーナー装飾|DC022 薔薇、DC023 百合、DC024 桜、DC025 蔦、DC026 月桂樹、DC027 羽根、DC029 宝石、DC030 幾何学、DC031 アールデコ、DC032 雲、DC034 金属|DC028 レース、DC033 水引、DC035 回路|
|装飾罫線|DC037 二重線、DC038 点線、DC039 波線、DC040 クラシカル曲線、DC043 桜、DC044 薔薇、DC045 蔦、DC047 水引、DC052 ハート、DC053 羽根、DC054 鍵、DC055 真珠|DC046 レース、DC048 組紐、DC049 魔法陣、DC050 回路、DC051 フィルム|
|紋章・エンブレム|DC056 王冠、DC058 月桂冠、DC059 翼、DC060 剣、DC063 星、DC064 月、DC065 太陽、DC066 花、DC067 鍵、DC068 百合紋風、DC069 双翼盾|DC061 獅子風、DC062 鷲風|
|リボン・ラベル|DC071 直線帯、DC073 曲線リボン、DC074 斜め帯、DC075 二股帯、DC076 タグ、DC077 付箋、DC078 見出しラベル、DC080 旗、DC081 下げ札、DC084 章番号札、DC085 吹き出しタグ|DC082 マスキングテープ、DC083 フィルムラベル|
|封蝋・スタンプ|DC086 円形封蝋、DC088 楕円封蝋、DC089 花形封蝋、DC092 警告印、DC093 承認印、DC094 角印、DC095 丸印|DC090 消印|
|植物装飾|DC096 薔薇、DC097 桜、DC098 蔦、DC099 百合、DC101 藤、DC102 彼岸花、DC103 椿、DC104 紫陽花、DC105 紅葉、DC106 銀杏、DC107 オリーブ、DC108 麦穂、DC109 シダ|DC110 花束|
|宝石・アクセサリー|DC112 涙滴宝石、DC113 楕円宝石、DC114 結晶、DC115 真珠、DC118 ペンダント、DC119 指輪風、DC120 ブローチ|DC116 真珠連、DC117 鎖|
|和風装飾|DC125 折鶴、DC126 和傘、DC127 雲、DC128 家紋風桜、DC129 家紋風桐、DC130 家紋風藤、DC131 家紋風月、DC132 短冊、DC134 鈴、DC135 御札風|DC121 水引梅結び、DC122 水引あわじ結び、DC123 組紐、DC133 巻物|
|機械・SF装飾|DC137 二重歯車、DC139 HUD枠、DC140 照準風図形、DC143 データラベル、DC145 端子、DC146 金属板、DC147 リベット、DC148 警告帯、DC150 電波|DC138 回路、DC141 計器、DC142 バーコード風、DC144 六角セル、DC149 軌道線|
|吹き出し|DC152 角型|DC155 手書き、DC156 雲型|
|背景模様|DC161 ダマスク、DC162 アーガイル、DC166 格子、DC167 ドット、DC168 ストライプ、DC169 六角形、DC174 千鳥格子、DC175 菱格子、DC176 花柄、DC178 フィルム孔、DC179 幾何学タイル|DC164 青海波、DC165 麻の葉、DC171 レース、DC172 回路、DC173 唐草、DC177 波紋、DC180 アラベスク|

## 追加時の確認

1. 文書06の未収録IDに権利の出所と版を付ける。新規パス、部品、対象パラメーター、意味のある既定値、検索語を定義。既存IDの外観は固定する。
2. 必要に応じて装飾の描画方式と設定画面を追加。縮小、縦横比変更、極小枠、暗色・明色背景、文字変更、共通配色で線のつぶれや部品衝突を確認する。特に長い周囲文字、吹き出しの尻尾、複雑な蔓や金属面のハイライトを見直す。
3. 登録数を監査し、期待件数と台帳を同時に変更する。node tests/catalog.mjs --write で定義を出力し、node tests/catalog.mjs で件数・ID・候補名・対応項目・参照の照合。node tests/decor.mjs で全素材の実描画、UIと保存試験も実行する。似すぎる意匠や権利条件は人が確認する。
4. セットは有効な素材IDの組み合わせで登録し、配置と色の視認性を確認。共同利用する外部素材の権利を事前確認し、台帳と表示文を更新する。

## 完成要求として残る項目

- S03-01ほかは[エフェクト申し送り](PHASE_6_EFFECTS_HANDOFF.md)を継続。13カテゴリ100種に対して14種、残り86種。20組以上に対して4組、残り16組以上。Phase 4承認の対象は提出済みの範囲。
- S03-05の自由範囲・除外範囲は手描きと複数領域が未解決。次工程の拡充計画で領域の合成、保存互換、端のフェード、文字との重なりの検査を見積もる。薄霧は実作品での階調・濃度・繰り返し感を改善候補とし、S03-01・02の素材追加時に比較する。いずれも完成判定前のQA対象。
- 書体・文字スタイルの正式数、作品横断ライブラリ、ページ間連続装飾等の完成目標を維持。端末別の画素比較、写真・共有・ダウンロード経路別の再読込比較、実機のメモリ限界は後続QAへ。Phase 4・5の各実機合格6項目から推定しない。
