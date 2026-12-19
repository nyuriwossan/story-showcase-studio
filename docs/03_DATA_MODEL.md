# 共通データモデルと実装上の判断

**Phase 9 検証版提出・未承認。** [実装とQA](PHASE_9_REPORT.md)・[198件の監査](PHASE_9_AUDIT.md)・[試験](PHASE_9_TESTS.md)・[公開阻害事項](PHASE_9_BLOCKERS.md)。旧工程の判断は当時の記録です。

**データ互換性**　承認時点のProjectスキーマと描画版は6、全データZIPの版は1。Phase 9では端末保存をv9に分離。Project v6の任意項目として掲載先のtypography、白黒レイヤーのfilterModeを追加。旧版作品を読み込めるが、追加項目を含む新作の旧版への逆移行は保証しない。ZIPのstudio-8は互換性のため維持した形式識別子。

**Phase 7 検証版**　[新規作成・テーマ・構成](PHASE_7_REPORT.md)、[データと適用範囲](PHASE_7_DESIGN.md)、[試験](PHASE_7_TESTS.md)。追加UX7-01〜04は[要求表](REQUIREMENTS_TRACEABILITY.md)で別管理。正式承認待ち。

**Phase 6C 検証版**　Project v6を継続。パネル高さ、比較用ページ、書体バイト列を作品に格納しない。文字スタイルは設定に展開。端末内はv6cに分離し、旧環境から作品ZIPを読み込む。[設計](PHASE_6C_DESIGN.md)

## Phase 6A 検証範囲

ProjectのschemaVersion、rendererVersionは6。FXのversionは素材固有。masksは最大16件、各3〜160頂点。featherは短辺の0〜15%。 [報告](PHASE_6A_REPORT.md)。以降の旧工程の実装数・版は当時の記録。

## Phase 5　保存契約

schemaVersionとrendererVersionはともに5。v4以前の図形と画像、組版、効果の値は保持。新規図形はshape、装飾はdecoration。現在値・初期値のdecorに素材ID、version 1、形状、塗線、反転、光、部品、追従先と方式を保持。紋章・吹き出しの本文はtextとrich、周囲文字はdecor.around。photo.mask.vectorは適用した形状のコピー。座標・サイズは論理px。

Project.artは画像の原本IDまたはsvg_始まりのIDとSVG原文、名前を保持。decorSetsは独立した設定の配列。ページ外参照、ID重複、循環、未定義素材、文字設定の矛盾を検査。自作セット、参照消失、グループ座標は[設計記録](PHASE_5_DESIGN.md)を参照。

## Phase 4 保存契約

Project の schemaVersion と rendererVersion は4。[スキーマ](../src/editor/model.ts)と[効果設定](../src/editor/fx/catalog.ts)を正本とする。旧1〜3の読込は同じ番号の描画版だけ受け入れ、読込先で4に変換する。旧作品に新しい効果を自動挿入しない。Values.effect は effect 型の現在値・初期値・存在するテンプレートに必須。共通の座標・回転・透明度・合成・順序・表示・ロックをそのまま利用する。

- effect.id は素材定義、version は設定版1。target は page、free、同じページの画像またはブロックID。対象枠はレイアウト後に再解決し自動高さへの循環を避ける。保持した矩形は対象消失時の復帰先。
- placement、x/y、width、focus、region は配置、hole、exclude は除外。矩形は左上からの百分率。fade は上・右・下・左の順で、strength と edge を別に持つ。seed は符号なし32ビット。角度は度、径は論理px。
- particles は作品内の静止画像ID。mix はIDと正の重みを最大12件。sets は最大30組、各1〜24層で、名前・枠・効果設定・合成等を前後順に保持。元画像は共通 assets に一度だけ記録し、使用中の参照を検証する。
- 編集中のガイドとドラッグ状態、描画面、生成した粒子列は永続化しない。詳細は[設計](PHASE_4_DESIGN.md)。

## Phase 3 の保存契約

[モデル](../src/editor/model.ts)・[文字スキーマ](../src/editor/type/settings.ts)・[移行](../src/editor/storage.ts)。schemaVersionとrendererVersionは3。IndexedDBは story-showcase-studio:editor:staging:v3。書体は story-showcase-studio:fonts:staging:v3（bytes・faces）、履歴とお気に入りのキーは story-showcase-studio:staging:v3: から始まる。開発時はstagingを動作モードに置換。Phase 2以前のDBは開かない。

|欄|データと検査|
|---|---|
|Layer.text、fill、fontSize|既存の本文・基本色・サイズを維持。rich未指定なら従来の描画を使う。|
|Layer.rich|日欧書体ID、ウェイト、字間・行間・段落、縦横、変形、枠と縮小下限、効果列fx、背面、配置。initialとtemplateにも対応。|
|runs、rubies、tcy|UTF-16のstart以上end未満。書記素境界で照合。ルビはreading、font、size、color、gap。親文字列は範囲から得る。ルビ同士と縦中横同士は重複不可。|
|Project.styles、fonts|作品内の名前付き設定と持込書体の参照名。持込IDはlocal_とSHA-256。権利情報とバイト列は端末管理。書体ファイルをJSON・ZIPに入れない。|
|publication.markdown|変換用原文の配列。変換後のブロック・レイヤーとは独立。|
|移行と失敗|v1は互換補間を割り当て、v2は旧描画と写真設定を維持し、検証済みv3の別作品として保存。未来版・範囲不正・画像参照不正は拒否。既存の競合照合・取引完了後の切替を維持。フォント欠落は作品を壊さず再導入を促す。|

## Phase 2 の保存契約

schemaVersion と rendererVersion はともに2。独立した IndexedDB 名は story-showcase-studio:editor:staging:v2。末尾のv2とIndexedDB内のストア構成版は別管理。Phase 1のDBを開かない。[保存と検証](../src/editor/storage.ts)および[形式定義](../src/editor/model.ts)を参照。

- Layer.photo に content、mask、fade、cut、fx、double、legacy を保存。マスク用画像と二重露光の素材IDも参照検査・ZIPの収集対象。Assetの寸法は復号後。ヘッダー寸法は保存した原本から再取得。加工用の小さな面やKonvaの状態は保存しない。
- cut.strokes は各筆跡の復元フラグ、太さ、枠基準の座標列。polygon は自由形状の閉領域。Project.looks は名前とfxの組を最大50件保持。レイヤーの複製では設定を独立させ、画像の原本は同じIDで参照。Group.isolate は合成後の透明度適用、Shape.gradient は透明から指定色への帯を示す。
- 旧ZIPを展開後に参照・型・内容を検査し、v1画像には旧来の伸縮と補間を割り当てる。新規作品として保存。JSONのみの場合はv2側の同一原本が必要。互換描画から新しい補間への変更は利用者が選ぶ。戻す場合は取り消すか旧ZIPを開き直す。v2からv1への逆変換は提供しない。
- 追加した設定の値域と座標は[画像処理仕様](04_RENDERING_ENGINE.md)を参照。履歴は端末内の作業中だけ。自動保存・手動版と原本参照のトランザクション、保存失敗時の旧版保護を継承する。

## Phase 1 の保存契約

[型・検証](../src/editor/model.ts) と [描画](../src/editor/render.ts) に対応する。以下はPhase 1時点の実装範囲。末尾に添付仕様の将来像を併記する。

|単位|正本と不変条件|
|---|---|
|Project|kind は story-showcase-studio。schemaVersion と rendererVersion は 1。作品名、ページ列、素材記述、テーマ、掲載構成。作品内 ID は一意。各実体に作成・更新 ISO 日時を持つ。|
|Page|幅・基準高、固定／自動、共通背景使用の有無と個別背景色、直下の layers、縦積みの blocks。order で直下のレイヤーとブロックを混在させ、背面から描く。親は包含関係から求める。|
|Block|上からの累積高さを加算。内部 layers は背面順。固定高は枠外を描画、自動高は設定値を下限として回転後の外接矩形の下端まで伸ばす。非表示でも占有する。自動ページは直下要素の下端、積み上げ高、基準高の最大。|
|Layer|中心 x,y と幅 w、高さ h は論理 px。時計回りの角度、0〜1 の不透明度、表示・ロック、合成、型別設定。initial は作成時の設定、template は適用時の設定を保持する別欄。現在は initial へ戻す。|
|Group|Layer の一種。children は順序付き、中心相対の座標。移動・回転・等比拡縮を子に合成。解除時に座標へ反映。不透明度は各子に乗算。異なる配置先のままグループ化する操作は拒否。|
|Asset|原本の SHA-256 から img_ で始まる ID を生成。名前・MIME・容量・寸法・ハッシュを保持。原本はハッシュをキーに端末内で共有し、同一画像の再追加や複製で増やさない。|
|Theme|共通背景・文字図形色。ページの linked とレイヤーの binding で参照する。固定化はその時点の色をコピー。|
|Publication|profile とページ ID 列。現段階はページの全順序に同期。掲載向け独立並び替え、Markdown は未実装。|
|Version|作品単位の revision、作品と参照 ID のスナップショット、作業ページ・選択 ID・追加先・表示倍率とパン、書込方法。自動版と直近手動版は別ストア。|

8種の識別子は背景・画像・文字・エフェクト・図形・装飾・フィルター・グループ。現在編集できる実体は画像・文字・図形・グループ。背景色はページ属性。未対応レイヤーを含むファイルは理由を示して停止する。Konva のノード、DOM、Blob URL、編集用ガイド、履歴配列を作品に含めない。

### コマンドと寿命

- [コマンド](../src/editor/commands.ts) がコピーした状態に変更を施し、正規化・検証後に一括で採用。複製時は要素と子孫に新しい ID を割り振り、重ね順を張り直す。JSON・ZIP の別作品化では作品 ID を再発行し、内部 ID は作品内で維持する。
- [編集状態](../src/editor/studio.ts) は React の useSyncExternalStore で購読する。Undo は同一作業中に40操作まで。連続入力は同一操作の印でまとめる。ハンドル操作中の値は一時描画に使い、終了時に確定。カメラと選択だけの変更は Undo を増やさない。
- [入力](../src/editor/controls.ts) では Konva の透明な操作枠を使う。Canvas 2D の画素は操作枠と別に描く。カメラはフィット倍率に対する比と画面上の移動量。出力は明示寸法で再描画し、画面倍率・端末の DPR は介在しない。

### 保存・移行

[保存処理](../src/editor/storage.ts) は IndexedDB の story-showcase-studio:editor:環境名:v1 を開く。600ms の入力休止または連続操作中の2秒を目安に保存し、画面非表示時にも保存を試みる。端末による強制終了直前の書込は保証できない。

1. 厳密スキーマ、有限数、深さ、ID、順序、型、階層、素材参照を検査。インポートと復元時には実バイトからハッシュ、画像種別、寸法を照合。
2. WebKit は新規原本を ArrayBuffer にしてから取引を開始。他は Blob が基本で、DataCloneError と UnknownError のときだけバイト列で再試行。容量不足を成功扱いしない。
3. works、images、meta、manual を一つの更新トランザクションに含める。開いた時点の改訂番号と照合して新しい原本だけを追記。完了イベントで保存済みを通知。別タブが先に更新していれば停止し、ZIP 退避を案内。新規作成や読込では次の作品を保存できてから切替。
4. 元画像ストアと手動版は自動削除しない。作業履歴から外れた未参照画像はメモリ上の参照を外す。作品の版管理、永続ストレージ要求と不要原本の整理は後続。
5. Phase 0 の単一シーンは別DB、別形式。固定された試験素材・文字組版・効果の一部を現在のエディターで表現できないため自動変換はしない。旧版で開いて保持する。未対応の新しい版は拒否。移行が必要になった時は元版を残し、版ごとの変換、再検証、別保存、再実行試験を経て切り替える。

---

以下は完成時の設計要求（添付文書 03）。実装の到達点は上記および[仕様対応表](REQUIREMENTS_TRACEABILITY.md)を参照。

## データモデル・参照・状態管理

### 原則
TypeScriptのドメインモデルを描画ライブラリから独立させる。Konva/Fabricのシリアライズを正本にしない。全IDは一意で安定。画像・フォントはBlob等の実体とメタデータを分離し、参照を使う。座標は論理キャンバス単位、倍率・DPR・表示位置と独立。色はsRGB基準。乱数・素材バージョン・描画方式のバージョンを保存して再現性を確保。

### エンティティ（概念型、Phase 0/1で厳密化）
| Entity | 必須情報例 |
|---|---|
| Project | id, schemaVersion, name, timestamps, theme, pageOrder, characters, content, publication, libraryRefs, versionRefs |
| Page | id, name, width, heightMode, height, background, blocks, pageLayers, styleOverrides, hidden |
| Block | id, order, heightMode, padding, gap, size, layers, styleOverrides, layoutRole, overflowPolicy |
| LayerBase | id, type, name, visible, locked, transform, opacity, blendMode, parentId, styleBindings, attachment, order |
| BackgroundLayer | fill (solid/gradient/image/transparent), assetRef, sizing |
| ImageLayer | assetId, frame, independent contentTransform, masks, filters, editMask, effectRefs |
| TextLayer | contentRuns, paragraphs, ruby, writingMode, styles, fitMode, decorationStack, backplate, path |
| EffectLayer | effectId/version, params, seed, distribution, masks, target, edgeFade |
| ShapeLayer | geometry, fill, stroke, effects |
| DecorationLayer | decorationId/version, parts, stretchRules, palette, text/symbol, attachment |
| FilterLayer | filterId, params, mask, scope, explicit target if applicable |
| GroupLayer | ordered child IDs, transform, clip, isolation/blend |
| Asset | id, hash, mediaType, byteLength, intrinsicSize, blobRef, licenseInfo, createdAt, tags |
| FontAsset | fontId, family, faces, supported scripts, blobRef/builtinRef, version, license, exportPolicy |
| Preset | id, kind, schemaVersion, payload, assetRefs, source, tags, name, revision |
| Content | stable role keys, text/image values, characterId, optional rich text |
| Character | id, name, arbitrary ordered fields, images, quotes |
| Publication | serviceProfileId, ordered image/Markdown entries, gap and width overrides, manual status |
| ServiceProfile | id, name, background, textColor, displayWidthRule, gap, imageCountLimit?, formats?, sizeLimit?, verifiedAt?, provenance |
| Version | id, name, type(auto/manual), snapshotRef, assetRefs, createdAt |
| ExportReceipt | pageId, renderFingerprint, outputOptions, fileName, exportedAt, result |

背景はページ基底BackgroundLayerを含む。Page.layers（ページ直下）とBlock.layersを重ね合わせる順序を明示するため、ページ直下のシーン順序リストはブロック参照とレイヤー参照を混在可能にする。ブロックの縦積み順序とは分離し、描画順の変更が高さ計算を変えない。グループを跨いだ移動ではワールド座標を維持。親子の循環を禁止。

### 連動・固定・独立
値の優先順位：個別固定値 > ページ上書き > プロジェクト共通値 > テーマ既定値。ブロック固有値がある場合はページとレイヤーの間。各値に inherit / override の区分を持つ。固定解除で参照する共通値に戻る。ライブラリ素材は既定で独立コピー（新規ID、Blobは共有参照）。連動を明示選択した場合だけライブラリ改訂を反映。連動解除時は解決済み状態をコピーする。テーマ変更・一括操作で固定項目は維持。素材削除は参照中の作品・過去版・ゴミ箱の整合性を壊さず、削除拒否または依存先を独立化する。

レイアウト変更は役割キーと反復可能スロットを使う。画像・文章・キャラクターは座標とは別に保持。対応先がない内容を未配置として残し、再配置可能にする。テンプレート共有時のコンテンツ除去は、文字・画像・サムネイル・メモ・キャラクター情報等の私的データを対象に含め、事前確認する。

### コマンド・履歴
ドメインコマンド（追加・削除・移動・変形・編集・複製・連動・テーマ適用・ページ順序変更）。原子的に適用し、逆操作または差分でUndo/Redo。連続ドラッグやIME入力は確定時にまとめる。履歴と自動復元ポイントを区別し、手動版は保護。複製はIDと内部参照を整合的に再マップし、元データと独立（Blob共有可）。変更のたびにdirty状態を更新。差分出力は解決済みスタイル、素材の版、乱数シード、出力設定、必要な掲載順の変化を含むfingerprintで判定。出力成功と公開済み状態は別。

### バージョン・インポート
schemaVersionとrendererVersionを保存。移行関数は段階的、再実行安全、旧データを保持。未来版や不正値は無断で落とさず拒否／読み取り専用等の安全な方針を報告。スキーマ検証、ID重複、参照切れ、循環、数値有限性、素材ハッシュ、サイズ上限を確認。原子的にコミットし、失敗時は元の状態を維持。複数タブの競合は改訂番号・ロック・競合警告で防止する（方式はPhase 1で検証）。

## Phase 2 追加修正の互換性

schemaVersion・rendererVersion・DBは2を維持。Layer.photo.content.detail は任意の真偽値。未指定とfalseは従来の面積平均、trueは対象縮小時にLanczos3を選ぶ。旧v2の作品はそのまま復元できる。画像位置・寸法の自動変更は行わない。新設定を含むファイルは提出時の厳格なv2スキーマに未知のキーがあるため、旧アプリへの逆輸入は保証しない。画質比較ページは作品DBを利用しない。

### Phase 3追加修正　文字レイヤーの倍率

Project v3のValues（初期値とテンプレートを含む）に任意の数値textScaleを追加。省略時は1、範囲は0.01〜100。w／hはページ上の指定枠、fontSize・各文字装飾量は倍率適用前の値。全体拡縮は指定枠と倍率を同比で更新し、辺の変更では倍率を保つ。版内の旧データおよびPhase 2 ZIPは既定値で読み込む。新しい項目を含む作品を過去のビルドで読み込むことは保証しない。DB名・保存形式のバージョンは維持。ピンチ対象のモードと途中の変形は保存しない。[設計](PHASE_3_DESIGN.md)参照。
