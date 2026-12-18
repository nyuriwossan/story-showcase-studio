# Phase 6C　文字スタイルの実描画見本

[全設定と描画記録](../evidence/phase6c/chromium-fonts.json) ｜ [書体台帳](PHASE_6C_FONTS.md) ｜ [定義](../src/editor/type/presets.ts)

文書07の順に30種。T01〜05・07・11・12は従来の8種。明暗の見本は同じ文字設定を異なる背景に描画した。T05やT30は淡色の紙面向き、T02やT03は暗色の画面向き。写真に重ねて読みにくい場合は「背面」で帯や余白を加えられる。

適用時は作品の横・縦方向、枠の収め方、ルビ、部分装飾、縦中横を保持。T20円形とT21波形の特殊配置は横書き1行・ルビなしのときに有効で、それ以外は標準配置となる。T20は正方形に近い広めの枠を推奨。T23は縦書きを先に選ぶと筆文字の縦組みになる。[縦書き・ルビの例](../evidence/phase6c/ime/chromium.png)。欧文の見本は欧文を含む文章で効果を確認できる。部分書体の指定は全体設定より優先する。

「確定」後も各値は変更できる。「スタイル名」を付けて「この作品に保存」すると文字内容や個別の範囲指定を含めずに再利用できる。自作スタイルは保存時の方向とサイズも適用する。

|ID・用途|濃紺／紙色|和文・欧文|色・字間・装飾|
|---|---|---|---|
|T01 王宮の金文字<br>タイトル|![王宮の金文字](../evidence/phase6c/specimens/T01.png)|Shippori Mincho<br>Lora|#ffebae・字間0<br>縁取り・金属光沢|
|T02 氷雪の銀文字<br>タイトル|![氷雪の銀文字](../evidence/phase6c/specimens/T02.png)|Shippori Mincho<br>端末ゴシック|#eefcff・字間0<br>外側発光・グラデーション|
|T03 耽美な明朝<br>タイトル|![耽美な明朝](../evidence/phase6c/specimens/T03.png)|Shippori Mincho<br>端末ゴシック|#ceb4e0・字間6<br>|
|T04 真紅のゴシック<br>タイトル|![真紅のゴシック](../evidence/phase6c/specimens/T04.png)|Zen Kaku Gothic New<br>端末ゴシック|#cf143d・字間0<br>縁取り|
|T05 和風の筆文字<br>タイトル|![和風の筆文字](../evidence/phase6c/specimens/T05.png)|Yuji Syuku<br>端末ゴシック|#251c1a・字間0<br>かすれ|
|T06 幻想の水色文字<br>タイトル|![幻想の水色文字](../evidence/phase6c/specimens/T06.png)|Kaisei Opti<br>Cormorant Garamond|#dfffff・字間3<br>外側発光・グラデーション・縁取り|
|T07 ネオンSF<br>タイトル|![ネオンSF](../evidence/phase6c/specimens/T07.png)|Zen Kaku Gothic New<br>Orbitron|#f2ffff・字間0<br>ネオン|
|T08 レトロゲーム<br>タイトル|![レトロゲーム](../evidence/phase6c/specimens/T08.png)|DotGothic16<br>Press Start 2P|#fff685・字間2<br>立体・縁取り|
|T09 手紙風<br>本文・手紙|![手紙風](../evidence/phase6c/specimens/T09.png)|Klee One<br>Dancing Script|#573421・字間1.5<br>古紙|
|T10 ポップな見出し<br>見出し|![ポップな見出し](../evidence/phase6c/specimens/T10.png)|M PLUS Rounded 1c<br>Poppins|#f4466d・字間3<br>影・縁取り|
|T11 古書の見出し<br>見出し|![古書の見出し](../evidence/phase6c/specimens/T11.png)|Shippori Mincho<br>Lora|#623a24・字間0<br>古紙・下線|
|T12 映画の字幕<br>字幕・注記|![映画の字幕](../evidence/phase6c/specimens/T12.png)|Zen Kaku Gothic New<br>Montserrat|#ffffff・字間0<br>影・縁取り|
|T13 王家のイニシャル<br>タイトル|![王家のイニシャル](../evidence/phase6c/specimens/T13.png)|Kaisei Decol<br>Cinzel|#ffdfa3・字間0<br>立体・金属光沢・縁取り|
|T14 黒薔薇<br>タイトル|![黒薔薇](../evidence/phase6c/specimens/T14.png)|Shippori Mincho B1<br>UnifrakturMaguntia|#9d153d・字間2<br>影・縁取り|
|T15 月光<br>タイトル|![月光](../evidence/phase6c/specimens/T15.png)|Hina Mincho<br>Bodoni Moda|#eef2ff・字間5<br>外側発光・影|
|T16 桜色の便箋<br>本文・手紙|![桜色の便箋](../evidence/phase6c/specimens/T16.png)|Yomogi<br>Parisienne|#822f50・字間3<br>リボン|
|T17 機密印<br>字幕・注記|![機密印](../evidence/phase6c/specimens/T17.png)|Dela Gothic One<br>Bebas Neue|#b82024・字間4<br>装飾枠・かすれ|
|T18 電子警告<br>字幕・注記|![電子警告](../evidence/phase6c/specimens/T18.png)|Reggae One<br>Space Mono|#ffdc56・字間2<br>二重縁取り・グリッチ|
|T19 古代の碑文<br>タイトル|![古代の碑文](../evidence/phase6c/specimens/T19.png)|Zen Old Mincho<br>EB Garamond|#dfc391・字間6<br>影・立体・内側発光|
|T20 魔法陣の文字<br>タイトル|![魔法陣の文字](../evidence/phase6c/specimens/T20.png)|M PLUS 2<br>MedievalSharp|#fff7b5・字間4<br>円形・外側発光・縁取り|
|T21 海辺の約束<br>タイトル|![海辺の約束](../evidence/phase6c/specimens/T21.png)|Kaisei HarunoUmi<br>Spectral|#126379・字間2<br>波形・グラデーション・下線|
|T22 白い手紙<br>本文・手紙|![白い手紙](../evidence/phase6c/specimens/T22.png)|Yuji Mai<br>Sacramento|#43415a・字間1<br>半透明帯|
|T23 墨書<br>タイトル|![墨書](../evidence/phase6c/specimens/T23.png)|Yuji Boku<br>Pirata One|#171922・字間5<br>筆跡・かすれ|
|T24 新聞見出し<br>見出し|![新聞見出し](../evidence/phase6c/specimens/T24.png)|Kaisei Tokumin<br>Playfair Display|#171b23・字間0<br>半透明帯・縁取り・上線・下線|
|T25 マーカー<br>本文・手紙|![マーカー](../evidence/phase6c/specimens/T25.png)|BIZ UDPGothic<br>Inter|#232f3d・字間0<br>マーカー|
|T26 虹のリボン<br>タイトル|![虹のリボン](../evidence/phase6c/specimens/T26.png)|Hachi Maru Pop<br>Allura|#fff2ed・字間2<br>リボン・虹色・縁取り|
|T27 透明な夢<br>タイトル|![透明な夢](../evidence/phase6c/specimens/T27.png)|Train One<br>Raleway|#b0f4ff・字間4<br>外側発光・中抜き|
|T28 フィルムタイトル<br>タイトル|![フィルムタイトル](../evidence/phase6c/specimens/T28.png)|Zen Kaku Gothic Antique<br>Oswald|#ffeac4・字間9<br>影・下線|
|T29 漫画の叫び<br>見出し|![漫画の叫び](../evidence/phase6c/specimens/T29.png)|Dela Gothic One<br>Audiowide|#ffeb46・字間0<br>二重縁取り・影|
|T30 ミニマル見出し<br>見出し|![ミニマル見出し](../evidence/phase6c/specimens/T30.png)|M PLUS 2<br>Montserrat|#32464c・字間3<br>下線|
