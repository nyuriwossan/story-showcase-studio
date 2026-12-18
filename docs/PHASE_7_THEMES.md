# Phase 7　43テーマの実描画と設定

[全数値・スロット](../evidence/phase7/catalog.json) ・ [定義](../src/editor/design/themes.ts) ・ [試験](PHASE_7_TESTS.md)

同じアーチ肖像 L03 で比較。左から背景、メイン、サブ、アクセント、本文。書体は表題、見出し、本文、欧文の順。数値は文字スタイル T、枠 DC、罫線 DC、効果 FX、模様 DC の順で、0はなし。余白と間隔は短辺比。配色違いは件数に含めない。AIチャットの背景は任意変更可能。#151516 はZETAの設計候補で未実測。

|番号・名称|見本|配色|書体|T / 枠 / 罫 / FX / 模様|画像・余白・間隔|
|---|---|---|---|---|---|
|T01 AIチャット背景同化|<img src="../evidence/phase7/samples/T01.jpg" width="140" alt="T01">|#151516<br>#e5e7eb<br>#bbb4ed<br>#9876ff<br>#b8b8b8|MPLUS2<br>ZenKakuGothicNew<br>ZenKakuGothicNew<br>Inter|0 / 0 / 36 / 0 / 0|標準・5%・1%|
|T02 ミニマル|<img src="../evidence/phase7/samples/T02.jpg" width="140" alt="T02">|#fafaf6<br>#183630<br>#426663<br>#299581<br>#273d37|ZenKakuGothicNew<br>MPLUS2<br>ZenKakuGothicNew<br>Raleway|30 / 0 / 36 / 0 / 0|標準・9%・2%|
|T03 モノクロ|<img src="../evidence/phase7/samples/T03.jpg" width="140" alt="T03">|#eeeeeb<br>#111111<br>#484848<br>#737373<br>#181818|ZenOldMincho<br>ZenKakuGothicAntique<br>ZenKakuGothicAntique<br>BebasNeue|24 / 13 / 37 / 81 / 163|モノクロ・6%・1%|
|T04 モダン|<img src="../evidence/phase7/samples/T04.jpg" width="140" alt="T04">|#14203b<br>#ffffff<br>#8fdadb<br>#ff805f<br>#e4ebf3|DelaGothicOne<br>MPLUS2<br>BIZUDPGothic<br>Montserrat|0 / 6 / 38 / 26 / 170|鮮やか・5%・2%|
|T05 淡い恋|<img src="../evidence/phase7/samples/T05.jpg" width="140" alt="T05">|#fff1ef<br>#953953<br>#85435a<br>#ef8fa3<br>#553848|HinaMincho<br>ZenMaruGothic<br>ZenMaruGothic<br>Allura|3 / 7 / 52 / 10 / 164|淡い夢・8%・2%|
|T06 桜の約束|<img src="../evidence/phase7/samples/T06.jpg" width="140" alt="T06">|#fff6fa<br>#86284d<br>#874059<br>#d05584<br>#523849|KleeOne<br>ShipporiMincho<br>ShipporiMincho<br>Parisienne|16 / 10 / 43 / 1 / 165|標準・7%・1%|
|T07 甘い日常|<img src="../evidence/phase7/samples/T07.jpg" width="140" alt="T07">|#fff2d2<br>#793736<br>#943e3c<br>#e7825f<br>#5d4436|HachiMaruPop<br>MPLUSRounded1c<br>ZenMaruGothic<br>Poppins|10 / 20 / 38 / 88 / 166|鮮やか・6%・2%|
|T08 大人の恋愛|<img src="../evidence/phase7/samples/T08.jpg" width="140" alt="T08">|#391f32<br>#f4d6b3<br>#eebbd4<br>#dba675<br>#f9e6ed|ShipporiMinchoB1<br>KaiseiOpti<br>ShipporiMincho<br>BodoniModa|15 / 6 / 55 / 24 / 167|標準・9%・1%|
|T09 ゴシック|<img src="../evidence/phase7/samples/T09.jpg" width="140" alt="T09">|#20162e<br>#e1cde9<br>#ca9cda<br>#b588d1<br>#ede5fa|ZenOldMincho<br>KaiseiTokumin<br>ShipporiMincho<br>UnifrakturMaguntia|3 / 2 / 54 / 42 / 168|冷たい夜・8%・1%|
|T10 黒薔薇|<img src="../evidence/phase7/samples/T10.jpg" width="140" alt="T10">|#190e18<br>#ffafbe<br>#e994a2<br>#d5335a<br>#ffe2ec|KaiseiTokumin<br>ShipporiMinchoB1<br>ZenOldMincho<br>PirataOne|14 / 8 / 44 / 2 / 169|ダーク・7%・2%|
|T11 真紅の執着|<img src="../evidence/phase7/samples/T11.jpg" width="140" alt="T11">|#24090c<br>#ff9090<br>#ffc1b9<br>#e32636<br>#f9e7d5|ReggaeOne<br>ZenOldMincho<br>ShipporiMincho<br>UnifrakturMaguntia|4 / 2 / 54 / 97 / 170|ダーク・6%・1%|
|T12 月下の誘惑|<img src="../evidence/phase7/samples/T12.jpg" width="140" alt="T12">|#14132d<br>#f4f1ff<br>#b1b1e8<br>#c7ace7<br>#dedaf3|SawarabiMincho<br>HinaMincho<br>ShipporiMincho<br>PinyonScript|15 / 11 / 42 / 55 / 171|冷たい夜・8%・2%|
|T13 王宮|<img src="../evidence/phase7/samples/T13.jpg" width="140" alt="T13">|#102147<br>#ffe59f<br>#f3cd76<br>#c59c39<br>#fff9d6|ShipporiMincho<br>KaiseiTokumin<br>ShipporiMincho<br>Cinzel|1 / 3 / 41 / 20 / 172|標準・8%・2%|
|T14 貴族|<img src="../evidence/phase7/samples/T14.jpg" width="140" alt="T14">|#f9f3df<br>#572d40<br>#7b414d<br>#aa8140<br>#382f36|KaiseiOpti<br>KaiseiDecol<br>ShipporiMinchoB1<br>CormorantGaramond|11 / 4 / 40 / 64 / 173|標準・9%・1%|
|T15 古い洋館|<img src="../evidence/phase7/samples/T15.jpg" width="140" alt="T15">|#352315<br>#f2d299<br>#ecc687<br>#cb9b55<br>#f7efd9|ZenOldMincho<br>KaiseiTokumin<br>ZenOldMincho<br>EBGaramond|19 / 1 / 54 / 83 / 174|セピア・7%・2%|
|T16 ヴィクトリアン|<img src="../evidence/phase7/samples/T16.jpg" width="140" alt="T16">|#143c35<br>#f8dca8<br>#e6bd91<br>#dd9e70<br>#fff5dd|KaiseiDecol<br>KaiseiHarunoUmi<br>ShipporiMincho<br>PlayfairDisplay|13 / 5 / 46 / 86 / 175|標準・8%・1%|
|T17 和の雅|<img src="../evidence/phase7/samples/T17.jpg" width="140" alt="T17">|#fffaee<br>#721628<br>#973334<br>#ba8034<br>#3e2520|YujiSyuku<br>ZenOldMincho<br>ShipporiMincho<br>CrimsonText|5 / 15 / 47 / 64 / 164|標準・7%・2%|
|T18 花鳥風月|<img src="../evidence/phase7/samples/T18.jpg" width="140" alt="T18">|#edf2e8<br>#2c5349<br>#60507c<br>#9969ad<br>#283f38|YujiMai<br>KaiseiHarunoUmi<br>SawarabiMincho<br>Lora|0 / 16 / 48 / 3 / 165|標準・8%・1%|
|T19 因習の里|<img src="../evidence/phase7/samples/T19.jpg" width="140" alt="T19">|#e3dac6<br>#3a2118<br>#771d22<br>#92252a<br>#311f14|YujiBoku<br>YujiSyuku<br>ZenOldMincho<br>EBGaramond|23 / 15 / 48 / 4 / 166|セピア・9%・2%|
|T20 妖怪奇譚|<img src="../evidence/phase7/samples/T20.jpg" width="140" alt="T20">|#121c27<br>#d9ffe9<br>#7ef4cf<br>#d55453<br>#def1ed|ReggaeOne<br>YujiBoku<br>ZenKakuGothicAntique<br>MedievalSharp|0 / 16 / 47 / 40 / 167|冷たい夜・6%・1%|
|T21 森|<img src="../evidence/phase7/samples/T21.jpg" width="140" alt="T21">|#102b23<br>#dbf1ba<br>#aed696<br>#83bca1<br>#f3f2d9|KaiseiHarunoUmi<br>ShipporiMincho<br>ShipporiMincho<br>LibreBaskerville|3 / 9 / 45 / 9 / 168|標準・8%・2%|
|T22 植物園|<img src="../evidence/phase7/samples/T22.jpg" width="140" alt="T22">|#f2f7e6<br>#174532<br>#3b6654<br>#69934f<br>#30432a|KaiseiDecol<br>KleeOne<br>SawarabiMincho<br>CormorantGaramond|0 / 5 / 45 / 58 / 169|鮮やか・7%・1%|
|T23 氷雪|<img src="../evidence/phase7/samples/T23.jpg" width="140" alt="T23">|#142948<br>#dbf6ff<br>#a8d6ee<br>#9edbfc<br>#edfcff|SawarabiMincho<br>ShipporiMinchoB1<br>ZenKakuGothicNew<br>Spectral|2 / 12 / 41 / 14 / 170|冷たい夜・8%・1%|
|T24 海|<img src="../evidence/phase7/samples/T24.jpg" width="140" alt="T24">|#e7f8f7<br>#104966<br>#165375<br>#178e9a<br>#163849|ShipporiMincho<br>ZenMaruGothic<br>ZenKakuGothicNew<br>Raleway|21 / 0 / 39 / 36 / 171|鮮やか・6%・2%|
|T25 人魚|<img src="../evidence/phase7/samples/T25.jpg" width="140" alt="T25">|#0e3452<br>#e3fff9<br>#94e5dd<br>#71d1d0<br>#d7fbff|HinaMincho<br>KaiseiOpti<br>ShipporiMincho<br>GreatVibes|6 / 12 / 55 / 35 / 172|冷たい夜・8%・2%|
|T26 砂漠|<img src="../evidence/phase7/samples/T26.jpg" width="140" alt="T26">|#f8e1b0<br>#552b18<br>#763e29<br>#a05a29<br>#392818|KaiseiTokumin<br>ZenKakuGothicAntique<br>ZenOldMincho<br>Cinzel|11 / 6 / 41 / 37 / 173|セピア・7%・1%|
|T27 魔法学院|<img src="../evidence/phase7/samples/T27.jpg" width="140" alt="T27">|#211b46<br>#ebdcff<br>#e5b4fd<br>#cb8cef<br>#e6def8|KaiseiDecol<br>KaiseiTokumin<br>ShipporiMincho<br>MedievalSharp|1 / 14 / 49 / 49 / 174|標準・8%・2%|
|T28 星空|<img src="../evidence/phase7/samples/T28.jpg" width="140" alt="T28">|#091732<br>#d3eaff<br>#b4d1ff<br>#91aefa<br>#e0eaff|ShipporiMinchoB1<br>HinaMincho<br>ZenKakuGothicNew<br>Cinzel|15 / 11 / 42 / 54 / 175|冷たい夜・7%・2%|
|T29 天上界|<img src="../evidence/phase7/samples/T29.jpg" width="140" alt="T29">|#eaf2ff<br>#365181<br>#516c98<br>#b09150<br>#233860|SawarabiMincho<br>ShipporiMincho<br>ShipporiMincho<br>PinyonScript|0 / 14 / 53 / 60 / 176|淡い夢・9%・2%|
|T30 精霊|<img src="../evidence/phase7/samples/T30.jpg" width="140" alt="T30">|#1a393c<br>#c6ffdd<br>#a7edeb<br>#9dd399<br>#e0fff0|KleeOne<br>KaiseiHarunoUmi<br>ZenMaruGothic<br>Allura|6 / 9 / 45 / 23 / 177|標準・7%・1%|
|T31 神殿|<img src="../evidence/phase7/samples/T31.jpg" width="140" alt="T31">|#242436<br>#ffe6ad<br>#eed3a4<br>#c5ae83<br>#f4f1eb|KaiseiTokumin<br>ZenOldMincho<br>SawarabiMincho<br>Cinzel|19 / 13 / 53 / 25 / 178|標準・9%・2%|
|T32 サイバー|<img src="../evidence/phase7/samples/T32.jpg" width="140" alt="T32">|#080e22<br>#85ffff<br>#5cffde<br>#ff40af<br>#cbf7ff|Stick<br>DotGothic16<br>MPLUS2<br>Orbitron|7 / 18 / 50 / 73 / 179|鮮やか・5%・1%|
|T33 機械仕掛け|<img src="../evidence/phase7/samples/T33.jpg" width="140" alt="T33">|#251d19<br>#ffe0a3<br>#ffba6f<br>#d69541<br>#fce4cc|TrainOne<br>ZenKakuGothicAntique<br>ZenKakuGothicNew<br>Rajdhani|13 / 17 / 50 / 37 / 180|セピア・6%・1%|
|T34 研究施設|<img src="../evidence/phase7/samples/T34.jpg" width="140" alt="T34">|#effbfc<br>#102b46<br>#215576<br>#008d9d<br>#12303a|MPLUS2<br>BIZUDPGothic<br>BIZUDPGothic<br>Audiowide|30 / 18 / 38 / 76 / 161|標準・6%・2%|
|T35 機密資料|<img src="../evidence/phase7/samples/T35.jpg" width="140" alt="T35">|#e3ddce<br>#86271e<br>#2f3538<br>#b32c18<br>#252627|DelaGothicOne<br>ZenKakuGothicAntique<br>BIZUDPGothic<br>SpaceMono|17 / 13 / 37 / 84 / 162|モノクロ・7%・1%|
|T36 パステル|<img src="../evidence/phase7/samples/T36.jpg" width="140" alt="T36">|#fff0fb<br>#653c88<br>#80436d<br>#cd669e<br>#44305f|MPLUSRounded1c<br>HachiMaruPop<br>ZenMaruGothic<br>Poppins|10 / 7 / 52 / 93 / 163|淡い夢・7%・2%|
|T37 漫画|<img src="../evidence/phase7/samples/T37.jpg" width="140" alt="T37">|#fffef3<br>#141414<br>#363032<br>#e53c2c<br>#282323|DelaGothicOne<br>RocknRollOne<br>MPLUS1p<br>Oswald|29 / 13 / 36 / 92 / 170|モノクロ・5%・2%|
|T38 レトロゲーム|<img src="../evidence/phase7/samples/T38.jpg" width="140" alt="T38">|#22134c<br>#fff581<br>#80fdcc<br>#f85d98<br>#ffffee|DotGothic16<br>DotGothic16<br>DotGothic16<br>PressStart2P|8 / 17 / 38 / 79 / 164|鮮やか・6%・1%|
|T39 スクラップブック|<img src="../evidence/phase7/samples/T39.jpg" width="140" alt="T39">|#fff4dc<br>#5a342c<br>#8f4727<br>#c0553e<br>#402d2a|Yomogi<br>RampartOne<br>KleeOne<br>DancingScript|25 / 20 / 38 / 91 / 165|標準・8%・2%|
|T40 映画|<img src="../evidence/phase7/samples/T40.jpg" width="140" alt="T40">|#101216<br>#ffffff<br>#c4c8d0<br>#e9af51<br>#e9eaee|ZenKakuGothicAntique<br>MPLUS2<br>ZenKakuGothicNew<br>BebasNeue|28 / 19 / 51 / 82 / 166|標準・8%・1%|
|T41 手紙|<img src="../evidence/phase7/samples/T41.jpg" width="140" alt="T41">|#fff9ed<br>#563927<br>#80472f<br>#bf8b5f<br>#493322|KleeOne<br>Yomogi<br>KleeOne<br>Sacramento|9 / 1 / 40 / 71 / 167|セピア・10%・2%|
|T42 新聞|<img src="../evidence/phase7/samples/T42.jpg" width="140" alt="T42">|#f6f2e7<br>#111111<br>#363433<br>#8f1f1a<br>#1c1a19|ZenOldMincho<br>KaiseiTokumin<br>SawarabiMincho<br>DMSerifDisplay|24 / 13 / 37 / 83 / 168|モノクロ・5%・1%|
|T43 ダークホラー|<img src="../evidence/phase7/samples/T43.jpg" width="140" alt="T43">|#130c10<br>#ff909b<br>#fcc3cb<br>#cb1632<br>#f8d5d5|YujiBoku<br>ReggaeOne<br>ZenOldMincho<br>PirataOne|4 / 8 / 54 / 99 / 169|ダーク・7%・1%|

## 利用条件

テーマ、配置、構成は工房のコードによる定義。新たな外部素材なし。作例は既存の試験用 lake.webp と dusk.png を使用。利用者の画像や持ち込み書体は含まない。[書体60件の著作権とOFL 1.1](PHASE_6C_FONTS.md)、[文字スタイル](PHASE_6C_STYLES.md)、[装飾](PHASE_6B_CATALOG.md)、[効果](PHASE_6A_CATALOG.md)の台帳を継承。配信先は fonts/ 内の同名 .txt と [依存ライブラリの表示](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-7/LICENSES.txt) を同梱。
