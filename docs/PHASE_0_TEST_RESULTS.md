# Phase 0 試験記録

## 最終判定　Phase 0 正式承認
利用者のiPhone 16eで代表例19件すべてが正常。通常Safariでの調整・保存・リセット・再起動復元・交換と、ホーム画面追加版での起動・操作・長押し保存を含む。合格範囲はPhase 0の技術検証。全167要求の実装完了、全端末での保証、本番公開の承認には該当しない。以下の旧記録で未確認とした事項は今回報告された範囲で更新する。

|番号|実機で確認した操作|結果|
|---|---|---|
|1|プレビューを見ながら回転・フェード調整|正常|
|2|パネルのスクロール・展開・縮小|正常|
|3|完成画像表示|正常|
|4|長押しで写真保存|正常|
|5|解像度維持|正常|
|6|透過PNGの透明度維持|正常|
|7|高解像度出力|正常|
|8|複数画像の切替・編集復帰|正常|
|9|再配置とシード詳細設定|正常|
|10|個別リセット|正常|
|11|カテゴリ一括リセット|正常|
|12|全体リセット|正常|
|13|取り消し・やり直し|正常|
|14|IndexedDB保存と再読み込み後の復元|正常|
|15|Safari終了・再起動後の復元|正常|
|16|JSON往復|正常|
|17|ZIP往復|正常|
|18|ホーム画面追加版の起動・基本操作|正常|
|19|ホーム画面追加版での長押し写真保存|正常|


### 承認後の導線修正
従来の「試作に戻る」は説明文の下にあった。画面上部に「編集画面に戻る」を固定し、履歴移動を使わず、編集中の値、パネルとスクロール位置を保持する。比較側だけの一時的な選択・変形は終了時に解放する。比較の操作面とResizeObserverは終了時に破棄する。

ローカルのステージングビルドに対し BASE を配信ルートに指定し node return-test.mjs、node additional.mjs、node save-ui-test.mjs を実施。Chromium・WebKit・Firefoxの自動試験で比較画面4往復、各復帰後の表示画素と数値・スクロール、残存Canvas数、出力試験、完成画像、全画面からの復帰を検査した。記録は evidence/approval/。この修正後の実機結果は19件とは別に扱う。


## 承認までの経緯と試験時点の記録
2026-12-15、Debian 13 x86_64 クラウド、Node 24.22.3、Playwright 1.66.0 headless。C＝Chromium 156.0.8078.79、W＝Playwright WebKit 27.2、F＝Firefox 162.0。390×844、タッチ有効。iOS端末ではない。

## f937c2e　保存画面・シード詳細設定・リセット

利用者から前版の保存操作が実機で正常だったとの報告を受領。今回追加した操作の [Safari通常タブとホーム画面版の確認票](DEVICE_CHECKLIST.md) は未記入。写真アプリに保存された結果を自動判定していない。

### 実施結果
ローカルのステージングビルドでC・W・Fを使用。390×844、DPR 2、Fを除きモバイル表示。末尾に320×568で設定欄の横幅も検査した。公開先はWで再試験。evidence/save-ui/ の各エンジン名.json、pages/webkit.json の全4走が完了し、未捕捉エラー0、試験中の外部送信を検出しなかった。

|番号|確認内容|結果|
|---|---|---|
|P1|長押し対象が通常のimgで透過PNGを表示。元のファイルの寸法・容量・名前、左上α、contextmenu抑止の有無、touch-actionを検査|720×1280、α0。contextmenuはキャンセルされず、touch-actionはauto。実機のOSメニューは未確認|
|P2|高解像度でファイル同一性と表示寿命を検査|1440×2560、左上α255。表示元とダウンロード後のSHA-256が一致。共有は同一Fileを渡すことをモックで確認。追加の公開URL試験は下記|
|P3|透過720×1280の10枚試験、1→10→9、両端の操作制御、編集画面へ復帰|毎回ファイル名と実寸が一致。表示用URLは同時に1つ、閉じた後は0。復帰後の編集画素が一致|
|E1|再配置、詳細の開閉、シード指定、コピー、個別リセット、Undoと保存・復元|77→78、手入力90210をコピー先のモックで照合。血飛沫と試験書体を含む保存状態を復元しシード・画素が一致|
|R1|回転、不透明度、上下フェード、画像内X、倍率、範囲とシード|初期値への復帰、取り消しを確認。6つのスライダーはやり直しも確認|
|R2|画像と合成、日本語組版、粒子、出力試験の一括リセット|他カテゴリの値が維持され、取り消し後は値または画素が一致。書体復帰を含む|
|R3|全体の確認をキャンセル、確定、取り消し、やり直し、通常枠から復元|初期画素と変更後の画素がそれぞれ一致。通常枠・C1試験枠の設定と保存情報、専用localStorage記録に変更なし。ライブラリとバックアップ管理は未実装|
|R4|選択レイヤーとテーマ／テンプレート適用時の復元|正式仕様と引き継ぎに記録。今回の実装・試験の対象外|

追加の公開URL試験で2160×3840のPNG（821,991バイト）を生成。ダウンロード後32秒経過しても同じURLと実寸・容量で読み出せた。試験画面から編集へ戻った後はそのURLが無効になった。操作比較でも比較PNGの実寸720×1280・容量203,558バイトを照合（pages/lifetime.json）。これはURLの寿命の確認であり、iPhoneでの長時間利用時のメモリ上限は未判定。

[保存画面](../evidence/save-ui/pages/save.png) ｜ [10枚表示](../evidence/save-ui/pages/gallery.png) ｜ [シード詳細](../evidence/save-ui/pages/seed.png) ｜ [全体リセット](../evidence/save-ui/pages/editor.png)

### 回帰試験と再現
npm run staging と npm run standalone は成功。最初の型検査で履歴のフレーム全体を素材読込関数に渡す型の不一致を検出し、フレーム内の作品だけを渡すよう修正した。従来試験の「再配置 #77」指定は新しい「再配置」に更新した。回帰試験の各コマンドは正常終了。

- regression/ の各txt、jsonとcomparison.txt に従来の出力、意図した異常系、保存・復元、操作比較を記録。両方式×3環境で比較画像のRGBA最大差0、合成12件の最大差1。WebKit透過PNG再読込の既存許容差は暫定のまま。
- regression/device/ に従来のA〜Dとパネル15条件の結果を収録。regression/probe.log でパネルのスクロール・IME・出力負荷を再試験した。Chromiumで2160×3840を1枚出力した際のrenderer RSSは処理前322304 KiB、観測最大349612 KiB、処理後317152 KiB。実機や10枚保持時の値は別途測定が必要。
- GitHub Pages配信8件をHTTPSで取得し原本とバイト比較した。pages/sha256.txt が照合対象。Pagesはbuilt、HTTPS強制有効。本開発用のPagesは無効。

下記は再現例。ステージングビルドをローカル配信し、空のブラウザープロファイルを使用する。実行環境ではCHROMIUM=/usr/bin/chromium、WEBKIT=/tmp/wkt。ローカルのBASEは実際に使用したURL。テスト用の出力ディレクトリは適宜変更できる。

    npm run staging
    npm run standalone
    export BASE=http://127.0.0.1:3000/story-showcase-studio-staging/
    mkdir -p /tmp/save-ui/core /tmp/save-ui/lab
    EVIDENCE=/tmp/save-ui node save-ui-test.mjs
    EVIDENCE=/tmp/save-ui/core/ npm test
    OUTPUT_DIR=/tmp/save-ui/lab/ node additional.mjs
    EVIDENCE=/tmp/save-ui/device node device-test.mjs
    EVIDENCE=/tmp/save-ui/device node device-layout.mjs
    node probe.mjs
    export BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/
    BASE="${BASE}?phase=0-save-ui" ENGINE=webkit EVIDENCE=/tmp/save-ui/pages node save-ui-test.mjs
    EVIDENCE=/tmp/save-ui/pages node save-lifetime.mjs

## 9a014aa の試験履歴　保存・出力とスマートフォンUI

### 利用者の実機報告と今後の確認
前版に対するiPhone 16e／Safariでの [確認済み項目](DEVICE_CHECKLIST.md) は起動、画像・書体、両操作方式での選択・変形・複数選択、スクロールとの両立、日本語・縦書き・ルビ、画像マスクとフェード、血飛沫の切替と再配置。回転・フェードの調整中にプレビューが見切れる問題が報告された。A〜Dは案内が分かりにくく未確認。以下は新しい試作に対する自動試験で、iPhoneへの実際の保存、Safariの終了と再起動、システム共有、ソフトキーボードは実機確認待ち。

### 実行と測定条件
配信コミット9a014aa。npm run staging と npm run standalone が成功。下記は再現例。ローカル試験は検証ビルドを配信したループバック上で実行した。実行ファイルはCHROMIUM=/usr/bin/chromium、WEBKIT=/tmp/wkt。Playwright標準導入時は指定不要。

    npm ci
    npm run staging
    node device-model.mjs
    npx vite preview --mode staging --base /story-showcase-studio-staging/ --outDir staging-dist --port 4173 --host 127.0.0.1
    # 別ターミナルでローカル試験
    export BASE=http://127.0.0.1:4173/story-showcase-studio-staging/
    EVIDENCE=/tmp/phase0/device node device-test.mjs
    EVIDENCE=/tmp/phase0/device node device-layout.mjs
    mkdir -p /tmp/phase0/core /tmp/phase0/lab
    EVIDENCE=/tmp/phase0/core/ npm test
    OUTPUT_DIR=/tmp/phase0/lab/ node additional.mjs
    node probe.mjs
    # 検証専用Pagesで再確認
    export BASE=https://nyuriwossan.github.io/story-showcase-studio-staging-/
    EVIDENCE=/tmp/phase0/pages node device-links.mjs
    EVIDENCE=/tmp/phase0/pages ENGINE=webkit node device-test.mjs
    node mobile-webkit.cjs "$BASE" /tmp/phase0/pages/comparison

device-test.mjs は390×844、DPR 2、タッチ有効。Fはモバイルエミュレーションを使わず同寸。ローカルは3エンジンを並列実行。公開先はWebKit単独で保存・出力試験時のみURLに ?phase=0-final を付けた。下表は各条件を1回ずつ実行した生成時間。表示用の待機とダウンロード操作を除き、描画、PNG変換、ヘッダー検査を含む。iPhoneの所要時間や推奨上限の根拠には使用しない。

|自動試験の実寸|C ローカル ms|W ローカル ms|F ローカル ms|W 公開先 ms|
|---|---:|---:|---:|---:|
|A 通常 720×1280|526|440|51|217|
|A 透過 720×1280|93|353|105|205|
|B 1080×1920|342|811|192|391|
|B 1440×2560|724|1150|371|571|
|B 2160×3840|832|2836|722|1365|
|B 1080×6000|406|1043|466|582|

### 判定と証跡
保存先は evidence/device/。各ブラウザー名.json と pages/webkit.json で全4走が completed、未捕捉エラー0。公開先の試験画面は pages/webkit-*.png。

|試験|結果と限界|
|---|---|
|A・B|全24件で生成と再デコード寸法が一致。AはダウンロードしたPNGのファイル名とヘッダー、プレビュー左上αが通常255・透過0であることも確認。toBlobの失敗を注入してエラー・時間が表示され、本人の成功記録が無効になることを確認した。|
|C1・C2|再読込と同じブラウザー内でタブを閉じ再度開いた後に設定と素材が一致。C・FはBlob、WはArrayBuffer代替。別途Chromiumのプロセスを終了し同じプロファイルで再起動して一致。iOSのSafari終了は自動判定していない。|
|D|JSON、ZIPをダウンロードし、見た目を変えて読み戻した。各形式で画像参照2/2、本文・効果・設定・画像の比較一致。参照を壊したJSONは拒否。試験書体のバイナリは両形式の対象外。|
|記録と初期化|10件とも自動試験後の本人確認は未確認。本人の選択と取り消しを確認。初期化後、試験記録が消え、試験枠からの復元は失敗、通常枠は画素一致。共有キャンセルとコピー拒否から手動コピーへの移行はモックで確認。|
|UI|3環境でスライダー連続入力後の回転21°・不透明度65%・フェード27%と数値欄の一致、回転17°の逆方向同期、画素変化、全画面往復と設定欄独立スクロールを確認。|
|画面寸法|layout.json。Wで320×568、390×844、430×932、844×390、390×536に切り替え、各3段階の計15条件で横あふれなし、作品が画面内。設定欄のある10条件でスクロール前後のCanvas座標・寸法が一致。低い表示領域での試験は実キーボードを再現しない。|
|配信後|Pagesがbuilt、HTTPS強制有効。本開発用はhas_pages=false。配信8件がHTTP 200かつ原本一致。pages/sha256.txt、pages/links.json に照合記録と幅320でA・B・C1・C2・Dの直接リンクを確認した結果を収録。|
|以前の機能|pages/comparison/test.json。Wで公開URLを開き、3画面寸法×両操作方式で選択成功。血飛沫と試験書体を含む通常保存を復元し画素一致、PNGは1080×1920。ステージングDBのみ使用。|

初回はFirefoxで試験用の変更中に自動試験がファイルを選択し、待機が18秒でタイムアウトした（first-round.log）。変更処理後にファイル選択欄が有効になるまで待つよう試験を修正し、3環境で再実行した。

### 回帰・負荷
- 旧形式の不透明度を94%に補って元の入力に書き戻さないこと、0〜100の代表値を受け入れ、範囲外・非数・nullを拒否することを確認した（regression/model.txt）。
- regression/ 配下の3環境のtxtは全件END、jsonは両方式とも完了。比較用の表示元と出力をRGBAで照合し6組すべて差0。合成の期待値は12件で最大差1（comparison.txt）。従来試験のWebKit透過再読込では非乗算RGB最大差63を再確認した。[乗算済み成分の許容差](RENDERING_COMPARISON.md) は暫定扱いを維持。
- regression/panel-probe.log にChromiumのタッチ、IMEと従来出力のRSSを記録。キャンバス操作中のパネル移動0、設定欄スワイプで184px移動、変換確定前の再描画なし。2160×3840でrendererの観測値は処理前302868 KiB、最大343444 KiB、処理後303504 KiB。増分は約39.6 MiB。GPU・サンプル間のピークを含まない。端末強制終了ではアプリがエラーを返せないことがある。

## 前版の記録　GitHub Pages 公開後の確認
2026-12-15、配信コミット bb7ddef。認証なしのHTTPSで公開ページと静的リソース計8件のHTTP 200を確認した。取得した各ファイルをローカルの配布物と照合し、全件一致。GitHub API の Pages 状態は built、https_enforced は true。本開発用リポジトリの has_pages は false。

    WEBKIT=/tmp/wkt node mobile-webkit.cjs https://nyuriwossan.github.io/story-showcase-studio-staging-/ /tmp/phase0-webkit-live

Linux Playwright WebKit 27.2、モバイル表示、DPR 3、タッチ有効、ja-JP。実際の公開URLで以下を確認した。ログ・画面とハッシュ一覧を evidence/extra/pages-webkit/ に保存した。

- 320×568、844×390、390×844 の順で切り替え、Canvas 2D・Konva両方式で画像と名前のタップ選択が全6条件で成功。横方向のはみ出しなし。
- 書体の遅延取得、血飛沫の再配置後に作品を保存。ステージング専用DBのみを使用し、Blob保存失敗後のArrayBuffer経路で復元。再読込前後のCanvas画像が一致。
- PNGダウンロード成功。画像ヘッダーで1080×1920を確認した。実機でのSafari、OS標準共有、写真保存、ホーム画面追加は未確認。

## 配信前のモバイルWebKit追加試験
2026-12-15、Linux Playwright WebKit 27.2、isMobile・タッチ有効、DPR 3、ja-JP。専用リポジトリと同一の9ファイルをローカル配信し、次を実行した。WebKitが標準導入済みの場合は環境変数を省略できる。

    WEBKIT=/tmp/wkt node mobile-webkit.cjs http://127.0.0.1:3000/story-showcase-studio-staging/

- 320×568 → 844×390 → 390×844 と同じタブで画面寸法を切り替え、Canvas 2DとKonvaの両方で画像・名前をタップ。6条件で選択が成功し、横方向のはみ出しはなかった。
- 最初に844×390で名前の選択に失敗した。キャンバスの上端が236px、名前の中心は約436pxで画面外だった。キャンバスをスクロールして見える位置で再測定すると両方式とも成功。横向きでは上部のボタンが折り返し、キャンバス全体が最初の画面に収まらない場合がある。
- 欧文試験書体と血飛沫を有効にして再配置し、ステージング専用DBに保存。WebKitでArrayBuffer代替を使用。再読込後に復元したCanvasのデータURLが一致。通常PNGのダウンロードで1080×1920を確認。
- 記録は evidence/extra/mobile-webkit/test.json と同フォルダーの画面画像。HTTP配信とブラウザー自動化での結果。iPhone Safariの実機、ホーム画面追加、写真への保存は未検証。

## 追加検証と回帰試験
初回の承認後に実施。以下は再現例。ステージングビルドをサブパスで提供し、Playwright導入済みの環境で実行する。

    npm ci
    npm run staging
    npx vite preview --mode staging --base /story-showcase-studio-staging/ --outDir staging-dist --port 4173 --host 127.0.0.1
    # 別ターミナル
    export BASE=http://127.0.0.1:4173/story-showcase-studio-staging/
    EVIDENCE=evidence/extra/regression/ npm test
    node additional.mjs
    node touch.mjs
    node memory.mjs
    python compare-extra.py

実行環境は初回と同じLinuxとブラウザー版。実際は一時プレビューのローカル待受 127.0.0.1:3000 をBASEに使用し、CHROMIUM=/usr/bin/chromium、WEBKIT=/tmp/wkt を設定。memory.mjs はLinuxの /proc が必要。結果は evidence/extra/ 下。プロセス試験を除き、時間はブラウザー並行実行の影響を受ける。

|追加項目|実行内容・結果|証跡|
|---|---|---|
|操作比較|390×844、DPR 2。3エンジン×2方式で2対象の選択、単独・複数移動、拡縮、回転、方式切替の正本一致を確認。全6組でPNGとプレビュー画素一致|各ブラウザー名.json、*-Canvas.png、*-Konva.png、*-view.png、*-out.png、summary.txt|
|タッチ|3環境でタップ、Chromiumで指の移動を模擬。別途ChromiumでDPR 3、320×568・390×844・430×844の両方式で拡縮・回転成功。いずれも横のはみ出しなし|touch.json、touch-first.log|
|期待画素|通常・乗算・スクリーン・オーバーレイの計12条件で差1以内|各.jsonのblend、RENDERING_COMPARISON.md|
|メモリ|Chromiumの各方式3回を独立プロセスで測定。中央値は比較報告書に記載|memory.json、summary.txt|
|血飛沫と保存|金粉から変更、seed更新による画素変化と保存復元を確認。DB名の観測は全件 staging 専用|各.jsonのdbとblood、*-blood.png|
|従来試験|3環境でEND。通常PNG、透過、4高解像度、10枚、取消、意図的失敗、書体とZIP・JSONの復元を再実行。WebKit透過の非乗算差63を再確認|regression/ 配下のログと画像|

初回のKonva変形失敗とテスト座標のずれは [比較報告](RENDERING_COMPARISON.md) に記録。実機、OS標準共有、Pages配信後の端末動作は自動試験の対象外。初回の記録を以下に残す。

## 初回試験の再現
READMEの依存導入後に以下を実行。WebKitは不足ライブラリを一時展開し、ローカル起動ラッパー /tmp/wkt でライブラリパスを補った。本機固有の環境変数は標準のPlaywright導入環境では省略可能。最初のネットワーク・待受制限とFirefox起動失敗は許可された環境で再実行した。

    npm run build
    npm run preview -- --host 127.0.0.1
    # 以下は別端末
    CHROMIUM=/usr/bin/chromium WEBKIT=/tmp/wkt npm test
    CHROMIUM=/usr/bin/chromium node probe.mjs
    python compare.py
    node portable.mjs
    CHROMIUM=/usr/bin/chromium WEBKIT=/tmp/wkt node verify.mjs

型検査・ビルド成功。npm test は全3エンジンでEND。試験は寸法等のアサーションと観測ログを併用し、終了だけで全項目を合格としない。compare.py はPythonとPillowが必要。probe.mjs はLinux用で保存経路修正前に測定。evidence/ の chromium、webkit、firefox 各.txtと.pngが最終ログと操作画面。初回不具合はinitial.log、webkit-before.txt、webkit-idb.txt（修正前の node check.mjs）。各試験は独立コンテキストで再現する。

## B別の確認内容
|項目|操作・期待|結果、証拠、未実施|
|---|---|---|
|B1|標準シーンを開きガイドをタップ、背景・画像・縦組み・粒子・枠・菱形が重なりガイドは出力されない。画像表示を往復|3環境でcover一致。probe.txtで非表示時に変化、復帰時に一致。倍率・移動はB7。回転スライダーの実操作は未測定|
|B2|複合＋透過で半透明が残り、合成3種、ぼかしで結果が変わる|各ログalphaの半透明画素32万以上。斜めの縦断αはprobe.txt。乗算等で符号化長が変化。Wはfilterなし、縮小切替前後同じ長さ。各合成色の正解値やネイティブぼかしとの同等性は未判定|
|B3|既定例と「冬の夜に君と『約束』ー🌙12月、A。」、欧文試験書体の遅延読込と再現、欠落時出力停止|3環境で保存復元一致、ZIP・JSON読込後の欠落警告とPNG無効化を確認。Cで縦横往復、IME模擬。実キーボード、OSファイル選択による外部書体、全禁則は未確認|
|B4|seed 77の金粉を保持、再配置で変化。血飛沫の前後を切替|初期画像と同寸出力一致。Cで再配置により変化。3環境で血飛沫と順序に応じ符号化長が変化。範囲と端フェードの定量試験なし|
|B5|保存→再読込→復元。ZIP・JSONの設定一致。失敗時警告|C/FはBlob、WはBlobでUnknownError、ArrayBuffer代替成功。画像と書体の復元後に3環境で画素一致。2参照1素材の試作。JSON一致、ZIP取得成功。putにQuotaExceededErrorを注入し警告確認。物理的容量不足は未試験|
|B6|指定PNG寸法と実MIME、10枚、取消、3枚目失敗|下表。各環境でJPEGはimage/jpeg、WebPはimage/webp。取消時の完了数はC/W/Fで1/3/1。toBlobを3枚目だけnullにして失敗位置表示確認。OS保存先と長時間の安定性は未確認|
|B7|タップ、ドラッグ、ピンチ、領域内外のスクロール、IME競合|全環境で横幅390、タップとマウスドラッグにより位置が167,285から193.67,298.33。Cの2点タッチで倍率1→1.25。probe.txtの実タッチイベント模擬で内側スクロール0、外側211px。変換中は画像不変、確定で紫苑が追加。W/Fのピンチ、iPhone全般は未実施|
|B8|サブパスでJS・CSS・試験画像・遅延書体が読める|3環境で成功。SWは設計のみ。単体preview.htmlはWで起動。管理下のCはfile URLがERR_BLOCKED_BY_ADMINISTRATORで確認不可（portable.txt）。HTTP版を推奨|

保存前の推定quotaはC 10,737,418,240、W 1,048,576,000、F 841,740,697バイト。永続化要求はC/W false、Fは1.2秒時点で応答待ち。実空き容量や保持期間を保証しない。Fの初回タイムアウト後に推定値と永続化応答を分けた。

## 同寸比較
720×1280のプレビューの内部画素と別描画したPNGを比較。*-coverは通常、*-alphaは複合透過、*-previewは表示元のPNG。初回の文字周辺最大240差は描画先の統一で解消。Pillowで双方のPNGを復号した全6組のRGBA差は0（pixels.txt）。文字・透明度・配色・粒子はこの条件で同位置。目視でも既定例の2列、金色の約束、名前・ルビと粒子を確認。CSS縮小後や異機種同士の一致は未判定。

ブラウザー内部でPNGをImage経由で再読込した場合、通常は3環境とも差0。透過はC/F差0、WのみRGB最大63、差あり452,622成分。verify.mjsでα差0、RGB×α/255の最大差1.961未満。低αでの丸めの影響と整合するが原因は未確定。同一環境で保存PNG同士は差0、透過再読込はα差0かつ乗算済み各色差2以下を暫定提案。文字欠落や粒子位置ずれは不可。閾値・基準画像はレビュー待ち。

## 出力測定
並行ブラウザー試験各1回。クリック後の描画開始からBlob生成までの経過ms。10枚はページ間の待機を含む。全指定寸法はPNGヘッダーで検証成功。10枚は同じシーンの反復で各ファイルのダウンロードを含まない。

|入力|C ms|W ms|F ms|RGBA単面の理論MiB|
|---|---:|---:|---:|---:|
|1080×1920|1319|604|167|7.91|
|1440×2560|1374|719|209|14.06|
|2160×3840|1659|1492|278|31.64|
|1080×6000|1396|888|254|24.72|
|1080×1920を10回|3964|5955|1397|逐次|

別測定でCのrenderer群の/proc VmRSS合計を約25ms＋操作時間間隔でサンプル。2160×3840は直前300060、観測最大342448、終了約500ms後300948 KiB（増分約41.4 MiB）。全寸法はprobe.txt。共有領域の重複、未捕捉ピーク、GPU・別プロセスがあり、アプリの専有量や端末総量を表さない。W/FとiPhoneの実メモリは未測定。実機試験はDEVICE_CHECKLIST.mdに分離した。
