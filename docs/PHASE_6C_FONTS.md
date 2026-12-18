# Phase 6C　書体見本とライセンス台帳

各見本は編集用の描画処理で生成した。上が濃紺、下が淡い紙色。[数値台帳・著作権・SHA-256全文](../evidence/phase6c/fonts.json) ｜ [検査](../tests/font-gallery.mjs) ｜ [文字スタイル](PHASE_6C_STYLES.md)

## 選定と利用条件

- [文書07](07_FONT_TYPOGRAPHY.md)から日本語30、欧文30を採用。既存8書体は[Phase 3のハッシュ](PHASE_3_FONTS.md)を維持。追加は各26。端末、試験用、持ち込み、欧文グリフの重複やウェイト違いは集計外。日本語は容量と系統の配分からNoto Serif JPとNoto Sans JPを見送り、欧文は同系統の重なりを抑えるためUnifrakturCookとVT323を見送った。候補外への置換はない。
- Google Fontsリポジトリの同一版にある各ディレクトリのMETADATA.pbとTTFを照合。全件SIL Open Font License 1.1。ライセンスと著作権表示を添えてWeb配信・同梱・再配布可。フォント単体での販売は禁止。改変再配布にはOFL継承、指定された予約名の制限等がある。元TTFをそのまま使い、変換・サブセット化・内部名変更は行っていない。配信ファイル名にはアプリのIDを使う。
- M PLUS Rounded 1cの内部名はRounded Mplus 1c。配布ディレクトリに独立のOFL.txtがないため、TTFのname表にある著作権・OFL 1.1の許諾表示と、[同版のM PLUS 1pに付属するOFL 1.1本文](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/mplus1p/OFL.txt)を併記した。他は書体ごとのライセンスを添付。配布元リンクは監査用で、編集時にアクセスしない。
- 書体名は配布元、権利は同梱の原文、版はname表、太さはwght軸またはOS/2。文字数はfontToolsのgetBestCmapによる符号位置数、漢字はU+4E00〜9FFF、ASCIIはU+0020〜007E。異体字や全組み合わせの正しい表示を保証する値ではない。台帳にはTTFと権利ファイル両方のハッシュを収録。

## 日本語　30書体


### 日本語・明朝

|書体・版|実描画|太さ|全体／漢字／ASCII|バイト数・許諾|
|---|---|---|---|---|
|[Shippori Mincho](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/shipporimincho/ShipporiMincho-Regular.ttf)<br>Version 3.110; ttfautohint (v1.8.3)|![Shippori Mincho](../evidence/phase6c/specimens/ShipporiMincho.png)|400|15363／13591／95|8,677,284<br>[権利](../public/fonts/ShipporiMincho.txt)|
|[Zen Old Mincho](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/zenoldmincho/ZenOldMincho-Regular.ttf)<br>Version 1.500|![Zen Old Mincho](../evidence/phase6c/specimens/ZenOldMincho.png)|400|7815／6682／95|5,442,512<br>[権利](../public/fonts/ZenOldMincho.txt)|
|[Hina Mincho](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/hinamincho/HinaMincho-Regular.ttf)<br>Version 1.100|![Hina Mincho](../evidence/phase6c/specimens/HinaMincho.png)|400|7967／6685／95|6,451,924<br>[権利](../public/fonts/HinaMincho.txt)|
|[Shippori Mincho B1](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/shipporiminchob1/ShipporiMinchoB1-Regular.ttf)<br>Version 3.110; ttfautohint (v1.8.3)|![Shippori Mincho B1](../evidence/phase6c/specimens/ShipporiMinchoB1.png)|400|15363／13591／95|15,230,032<br>[権利](../public/fonts/ShipporiMinchoB1.txt)|
|[Sawarabi Mincho](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/sawarabimincho/SawarabiMincho-Regular.ttf)<br>Version 1.082; ttfautohint (v1.8.4.7-5d5b)|![Sawarabi Mincho](../evidence/phase6c/specimens/SawarabiMincho.png)|400|4746／3292／95|3,662,996<br>[権利](../public/fonts/SawarabiMincho.txt)|
|[Kaisei Decol](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/kaiseidecol/KaiseiDecol-Regular.ttf)<br>Version 5.003|![Kaisei Decol](../evidence/phase6c/specimens/KaiseiDecol.png)|400|7930／6713／95|4,503,152<br>[権利](../public/fonts/KaiseiDecol.txt)|
|[Kaisei Opti](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/kaiseiopti/KaiseiOpti-Regular.ttf)<br>Version 5.003|![Kaisei Opti](../evidence/phase6c/specimens/KaiseiOpti.png)|400|7930／6713／95|4,503,024<br>[権利](../public/fonts/KaiseiOpti.txt)|
|[Kaisei Tokumin](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/kaiseitokumin/KaiseiTokumin-Regular.ttf)<br>Version 5.003|![Kaisei Tokumin](../evidence/phase6c/specimens/KaiseiTokumin.png)|400|7930／6713／95|4,581,732<br>[権利](../public/fonts/KaiseiTokumin.txt)|
|[Kaisei HarunoUmi](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/kaiseiharunoumi/KaiseiHarunoUmi-Regular.ttf)<br>Version 5.003|![Kaisei HarunoUmi](../evidence/phase6c/specimens/KaiseiHarunoUmi.png)|400|7930／6713／95|4,571,780<br>[権利](../public/fonts/KaiseiHarunoUmi.txt)|

### 日本語・ゴシック

|書体・版|実描画|太さ|全体／漢字／ASCII|バイト数・許諾|
|---|---|---|---|---|
|[Zen Kaku Gothic New](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/zenkakugothicnew/ZenKakuGothicNew-Regular.ttf)<br>Version 1.002|![Zen Kaku Gothic New](../evidence/phase6c/specimens/ZenKakuGothicNew.png)|400|7737／6682／95|2,360,248<br>[権利](../public/fonts/ZenKakuGothicNew.txt)|
|[Zen Kaku Gothic Antique](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/zenkakugothicantique/ZenKakuGothicAntique-Regular.ttf)<br>Version 1.002|![Zen Kaku Gothic Antique](../evidence/phase6c/specimens/ZenKakuGothicAntique.png)|400|7737／6682／95|2,370,412<br>[権利](../public/fonts/ZenKakuGothicAntique.txt)|
|[M PLUS 1p](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/mplus1p/MPLUS1p-Regular.ttf)<br>Version 1.062|![M PLUS 1p](../evidence/phase6c/specimens/MPLUS1p.png)|400|8331／5082／95|1,758,688<br>[権利](../public/fonts/MPLUS1p.txt)|
|[M PLUS 2](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/mplus2/MPLUS2%5Bwght%5D.ttf)<br>Version 1.100|![M PLUS 2](../evidence/phase6c/specimens/MPLUS2.png)|100〜900|6613／5289／95|4,201,608<br>[権利](../public/fonts/MPLUS2.txt)|
|[Sawarabi Gothic](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/sawarabigothic/SawarabiGothic-Regular.ttf)<br>Version 20141215 |![Sawarabi Gothic](../evidence/phase6c/specimens/SawarabiGothic.png)|400|6884／4469／95|1,902,848<br>[権利](../public/fonts/SawarabiGothic.txt)|
|[BIZ UDPGothic](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/bizudpgothic/BIZUDPGothic-Regular.ttf)<br>Version 1.051|![BIZ UDPGothic](../evidence/phase6c/specimens/BIZUDPGothic.png)|400|11741／9575／95|4,669,688<br>[権利](../public/fonts/BIZUDPGothic.txt)|

### 日本語・丸文字

|書体・版|実描画|太さ|全体／漢字／ASCII|バイト数・許諾|
|---|---|---|---|---|
|[Zen Maru Gothic](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/zenmarugothic/ZenMaruGothic-Regular.ttf)<br>Version 1.002|![Zen Maru Gothic](../evidence/phase6c/specimens/ZenMaruGothic.png)|400|7812／6682／95|3,832,756<br>[権利](../public/fonts/ZenMaruGothic.txt)|
|[M PLUS Rounded 1c](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/mplusrounded1c/MPLUSRounded1c-Regular.ttf)<br>Version 1.060|![M PLUS Rounded 1c](../evidence/phase6c/specimens/MPLUSRounded1c.png)|400|8201／4954／95|3,389,564<br>[権利](../public/fonts/MPLUSRounded1c.txt)|

### 日本語・筆・手書き

|書体・版|実描画|太さ|全体／漢字／ASCII|バイト数・許諾|
|---|---|---|---|---|
|[Yuji Syuku](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/yujisyuku/YujiSyuku-Regular.ttf)<br>Version 3.002|![Yuji Syuku](../evidence/phase6c/specimens/YujiSyuku.png)|400|8013／6746／95|8,430,348<br>[権利](../public/fonts/YujiSyuku.txt)|
|[Yuji Boku](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/yujiboku/YujiBoku-Regular.ttf)<br>Version 3.002|![Yuji Boku](../evidence/phase6c/specimens/YujiBoku.png)|400|8013／6746／95|8,525,588<br>[権利](../public/fonts/YujiBoku.txt)|
|[Yuji Mai](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/yujimai/YujiMai-Regular.ttf)<br>Version 3.002|![Yuji Mai](../evidence/phase6c/specimens/YujiMai.png)|400|8013／6746／95|8,496,292<br>[権利](../public/fonts/YujiMai.txt)|
|[Klee One](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/kleeone/KleeOne-Regular.ttf)<br>Version 1.100|![Klee One](../evidence/phase6c/specimens/KleeOne.png)|400|10178／7917／95|8,724,204<br>[権利](../public/fonts/KleeOne.txt)|
|[Yomogi](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/yomogi/Yomogi-Regular.ttf)<br>Version 3.206|![Yomogi](../evidence/phase6c/specimens/Yomogi.png)|400|8039／6684／95|4,045,904<br>[権利](../public/fonts/Yomogi.txt)|
|[Hachi Maru Pop](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/hachimarupop/HachiMaruPop-Regular.ttf)<br>Version 1.300|![Hachi Maru Pop](../evidence/phase6c/specimens/HachiMaruPop.png)|400|7470／6682／95|4,385,624<br>[権利](../public/fonts/HachiMaruPop.txt)|

### 日本語・装飾・レトロ

|書体・版|実描画|太さ|全体／漢字／ASCII|バイト数・許諾|
|---|---|---|---|---|
|[Dela Gothic One](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/delagothicone/DelaGothicOne-Regular.ttf)<br>Version 1.005|![Dela Gothic One](../evidence/phase6c/specimens/DelaGothicOne.png)|400|9030／7654／95|2,508,848<br>[権利](../public/fonts/DelaGothicOne.txt)|
|[Rampart One](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/rampartone/RampartOne-Regular.ttf)<br>Version 1.100|![Rampart One](../evidence/phase6c/specimens/RampartOne.png)|400|8231／6714／95|3,722,352<br>[権利](../public/fonts/RampartOne.txt)|
|[RocknRoll One](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/rocknrollone/RocknRollOne-Regular.ttf)<br>Version 1.100|![RocknRoll One](../evidence/phase6c/specimens/RocknRollOne.png)|400|8230／6714／95|2,682,824<br>[権利](../public/fonts/RocknRollOne.txt)|
|[Reggae One](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/reggaeone/ReggaeOne-Regular.ttf)<br>Version 1.100|![Reggae One](../evidence/phase6c/specimens/ReggaeOne.png)|400|8231／6714／95|2,153,256<br>[権利](../public/fonts/ReggaeOne.txt)|
|[DotGothic16](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/dotgothic16/DotGothic16-Regular.ttf)<br>Version 1.100|![DotGothic16](../evidence/phase6c/specimens/DotGothic16.png)|400|8231／6714／95|2,069,236<br>[権利](../public/fonts/DotGothic16.txt)|
|[Stick](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/stick/Stick-Regular.ttf)<br>Version 1.100|![Stick](../evidence/phase6c/specimens/Stick.png)|400|8231／6714／95|2,215,036<br>[権利](../public/fonts/Stick.txt)|
|[Train One](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/trainone/TrainOne-Regular.ttf)<br>Version 1.100|![Train One](../evidence/phase6c/specimens/TrainOne.png)|400|4356／2966／95|2,152,516<br>[権利](../public/fonts/TrainOne.txt)|

## 欧文　30書体


### 欧文・クラシカル

|書体・版|実描画|太さ|全体／漢字／ASCII|バイト数・許諾|
|---|---|---|---|---|
|[Lora](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/lora/Lora%5Bwght%5D.ttf)<br>Version 3.008|![Lora](../evidence/phase6c/specimens/Lora.png)|400〜700|778／0／95|212,196<br>[権利](../public/fonts/Lora.txt)|
|[Cinzel](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/cinzel/Cinzel%5Bwght%5D.ttf)<br>Version 2.000|![Cinzel](../evidence/phase6c/specimens/Cinzel.png)|400〜900|367／0／95|125,468<br>[権利](../public/fonts/Cinzel.txt)|
|[Cormorant Garamond](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/cormorantgaramond/CormorantGaramond%5Bwght%5D.ttf)<br>Version 4.001|![Cormorant Garamond](../evidence/phase6c/specimens/CormorantGaramond.png)|300〜700|974／0／95|1,195,560<br>[権利](../public/fonts/CormorantGaramond.txt)|
|[Playfair Display](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf)<br>Version 1.203|![Playfair Display](../evidence/phase6c/specimens/PlayfairDisplay.png)|400〜900|659／0／95|300,724<br>[権利](../public/fonts/PlayfairDisplay.txt)|
|[Bodoni Moda](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/bodonimoda/BodoniModa%5Bopsz%2Cwght%5D.ttf)<br>Version 2.005|![Bodoni Moda](../evidence/phase6c/specimens/BodoniModa.png)|400〜900|428／0／95|162,104<br>[権利](../public/fonts/BodoniModa.txt)|
|[Libre Baskerville](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/librebaskerville/LibreBaskerville%5Bwght%5D.ttf)<br>Version 2.005|![Libre Baskerville](../evidence/phase6c/specimens/LibreBaskerville.png)|400〜700|789／0／95|171,900<br>[権利](../public/fonts/LibreBaskerville.txt)|
|[EB Garamond](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/ebgaramond/EBGaramond%5Bwght%5D.ttf)<br>Version 1.003|![EB Garamond](../evidence/phase6c/specimens/EBGaramond.png)|400〜800|2091／0／95|851,176<br>[権利](../public/fonts/EBGaramond.txt)|
|[Crimson Text](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/crimsontext/CrimsonText-Regular.ttf)<br>Version 1.100; ttfautohint (v1.8.4)|![Crimson Text](../evidence/phase6c/specimens/CrimsonText.png)|400|675／0／95|107,200<br>[権利](../public/fonts/CrimsonText.txt)|
|[Spectral](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/spectral/Spectral-Regular.ttf)<br>Version 2.005; ttfautohint (v1.8.4.7-5d5b)|![Spectral](../evidence/phase6c/specimens/Spectral.png)|400|878／0／95|261,088<br>[権利](../public/fonts/Spectral.txt)|
|[DM Serif Display](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/dmserifdisplay/DMSerifDisplay-Regular.ttf)<br>Version 5.200; ttfautohint (v1.8.3)|![DM Serif Display](../evidence/phase6c/specimens/DMSerifDisplay.png)|400|333／0／95|76,580<br>[権利](../public/fonts/DMSerifDisplay.txt)|

### 欧文・モダン

|書体・版|実描画|太さ|全体／漢字／ASCII|バイト数・許諾|
|---|---|---|---|---|
|[Montserrat](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/montserrat/Montserrat%5Bwght%5D.ttf)<br>Version 9.000|![Montserrat](../evidence/phase6c/specimens/Montserrat.png)|100〜900|1312／0／95|744,936<br>[権利](../public/fonts/Montserrat.txt)|
|[Bebas Neue](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/bebasneue/BebasNeue-Regular.ttf)<br>Version 2.000|![Bebas Neue](../evidence/phase6c/specimens/BebasNeue.png)|400|461／0／95|61,400<br>[権利](../public/fonts/BebasNeue.txt)|
|[Oswald](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/oswald/Oswald%5Bwght%5D.ttf)<br>Version 4.103;gftools[0.9.33.dev8+g029e19f]|![Oswald](../evidence/phase6c/specimens/Oswald.png)|200〜700|850／0／95|172,088<br>[権利](../public/fonts/Oswald.txt)|
|[Inter](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/inter/Inter%5Bopsz%2Cwght%5D.ttf)<br>Version 4.001;git-66647c0bb|![Inter](../evidence/phase6c/specimens/Inter.png)|100〜900|2849／0／95|876,576<br>[権利](../public/fonts/Inter.txt)|
|[Raleway](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/raleway/Raleway%5Bwght%5D.ttf)<br>Version 4.026|![Raleway](../evidence/phase6c/specimens/Raleway.png)|100〜900|936／0／95|312,352<br>[権利](../public/fonts/Raleway.txt)|
|[Poppins](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/poppins/Poppins-Regular.ttf)<br>4.004|![Poppins](../evidence/phase6c/specimens/Poppins.png)|400|471／0／95|160,316<br>[権利](../public/fonts/Poppins.txt)|

### 欧文・筆記体

|書体・版|実描画|太さ|全体／漢字／ASCII|バイト数・許諾|
|---|---|---|---|---|
|[Great Vibes](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/greatvibes/GreatVibes-Regular.ttf)<br>Version 1.103; ttfautohint (v1.8.4.7-5d5b)|![Great Vibes](../evidence/phase6c/specimens/GreatVibes.png)|400|1081／0／95|457,588<br>[権利](../public/fonts/GreatVibes.txt)|
|[Allura](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/allura/Allura-Regular.ttf)<br>Version 1.110|![Allura](../evidence/phase6c/specimens/Allura.png)|400|587／0／95|246,632<br>[権利](../public/fonts/Allura.txt)|
|[Dancing Script](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/dancingscript/DancingScript%5Bwght%5D.ttf)<br>Version 2.001|![Dancing Script](../evidence/phase6c/specimens/DancingScript.png)|400〜700|559／0／95|133,636<br>[権利](../public/fonts/DancingScript.txt)|
|[Parisienne](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/parisienne/Parisienne-Regular.ttf)<br>Version 1.000|![Parisienne](../evidence/phase6c/specimens/Parisienne.png)|400|368／0／95|61,248<br>[権利](../public/fonts/Parisienne.txt)|
|[Sacramento](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/sacramento/Sacramento-Regular.ttf)<br>Version 1.000|![Sacramento](../evidence/phase6c/specimens/Sacramento.png)|400|370／0／95|79,696<br>[権利](../public/fonts/Sacramento.txt)|
|[Pinyon Script](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/pinyonscript/PinyonScript-Regular.ttf)<br>Version 1.008; ttfautohint (v1.8.4.7-5d5b)|![Pinyon Script](../evidence/phase6c/specimens/PinyonScript.png)|400|757／0／95|151,412<br>[権利](../public/fonts/PinyonScript.txt)|

### 欧文・SF・レトロ

|書体・版|実描画|太さ|全体／漢字／ASCII|バイト数・許諾|
|---|---|---|---|---|
|[Orbitron](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/orbitron/Orbitron%5Bwght%5D.ttf)<br>Version 2.001|![Orbitron](../evidence/phase6c/specimens/Orbitron.png)|400〜900|207／0／94|38,576<br>[権利](../public/fonts/Orbitron.txt)|
|[Rajdhani](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/rajdhani/Rajdhani-Regular.ttf)<br>Version 1.201;PS 1.0;hotconv 1.0.78;makeotf.lib2.5.61930; ttfautohint (v1.1) -l 7 -r 28 -G 50 -x 13 -D latn -f deva -w G|![Rajdhani](../evidence/phase6c/specimens/Rajdhani.png)|400|465／0／95|377,860<br>[権利](../public/fonts/Rajdhani.txt)|
|[Audiowide](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/audiowide/Audiowide-Regular.ttf)<br>Version 1.003|![Audiowide](../evidence/phase6c/specimens/Audiowide.png)|400|366／0／95|69,916<br>[権利](../public/fonts/Audiowide.txt)|
|[Space Mono](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/spacemono/SpaceMono-Regular.ttf)<br>Version 1.003; ttfautohint (v1.8.4.7-5d5b)|![Space Mono](../evidence/phase6c/specimens/SpaceMono.png)|400|624／0／95|99,356<br>[権利](../public/fonts/SpaceMono.txt)|
|[Press Start 2P](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/pressstart2p/PressStart2P-Regular.ttf)<br>Version 3.000|![Press Start 2P](../evidence/phase6c/specimens/PressStart2P.png)|400|656／0／95|118,204<br>[権利](../public/fonts/PressStart2P.txt)|

### 欧文・ゴシック

|書体・版|実描画|太さ|全体／漢字／ASCII|バイト数・許諾|
|---|---|---|---|---|
|[UnifrakturMaguntia](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/unifrakturmaguntia/UnifrakturMaguntia-Book.ttf)<br>Version 2010-11-24 |![UnifrakturMaguntia](../evidence/phase6c/specimens/UnifrakturMaguntia.png)|400|247／0／95|88,508<br>[権利](../public/fonts/UnifrakturMaguntia.txt)|
|[Pirata One](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/pirataone/PirataOne-Regular.ttf)<br>Version 1.001|![Pirata One](../evidence/phase6c/specimens/PirataOne.png)|400|382／0／95|56,316<br>[権利](../public/fonts/PirataOne.txt)|
|[MedievalSharp](https://github.com/google/fonts/blob/ff5f6bca9517e1875f133deba6cc680c1212a936/ofl/medievalsharp/MedievalSharp.ttf)<br>Version 1.0|![MedievalSharp](../evidence/phase6c/specimens/MedievalSharp.png)|500|400／0／95|148,712<br>[権利](../public/fonts/MedievalSharp.txt)|
