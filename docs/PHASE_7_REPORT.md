# Phase 7　テーマとテンプレート　正式承認

[検証版を開く](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-7/) ・ [実機票](PHASE_7_QUICK_CHECK.md) ・ [設計](PHASE_7_DESIGN.md) ・ [試験](PHASE_7_TESTS.md)

利用者はiPhone 16e・Windows PCでの実機確認と追加確認を完了し、Phase 7を正式承認した。承認タグは [phase-7-approved](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-7-approved)。最終提出は [afd902be61e56f583c29b51822a9700848ae05b2](https://github.com/nyuriwossan/story-showcase-studio/commit/afd902be61e56f583c29b51822a9700848ae05b2)。承認コミットはその直後の文書8件のみの変更で、実装変更・再配信なし。

承認対象は43テーマ・98レイアウト・10構成、新規作成専用UI、背景色・アスペクト比・サイズ指定、AIチャット背景同化テンプレート、テーマ・レイアウト・内容の独立管理、部分適用・固定・未配置保持を含む。テンプレート内の画像の位置・倍率調整を確認し、Windows PCの保存画質は満足との回答。詳細は[実機記録](PHASE_7_QUICK_CHECK.md)を参照。Phase 7に必須の追加修正はない。

作業先は [feature/phase-7-themes-templates](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-7-themes-templates)。Phase 8以降は未着手。main、本番、既存工房、承認版には変更なし。

## 確認の入口

左上の用紙＋で新規作品、パレットで既存作品のデザイン、フォルダーで作品と保存を開く。「テンプレートから作成」でテーマと単ページまたは構成を選び、画像・表題・紹介文・人物を登録する。上下の設定欄をスクロールしても見本を確認できる。空き画像の破線はプレビュー専用。後から「追加」で埋められる。確定後は通常のレイヤー編集とページ操作を使う。

|成果物|収録数と判定|
|---|---|
|[テーマ・利用条件](PHASE_7_THEMES.md)|43。配色違いは集計外|
|[レイアウト](PHASE_7_LAYOUTS.md)|文書08の93案と招待状・魔導書・手紙・人物のみ・ロゴのみ。合計98。自由ページの固定・可変を1件としても97|
|[作品構成](PHASE_7_COMPOSITIONS.md)|10。複数人物・機密資料の人物別ページは人数に応じて展開|
|[要求表](REQUIREMENTS_TRACEABILITY.md)|確定182件＋追加UX8件＝190件を維持。次工程のUI要望は別記|
|[試験用作品ZIP](../evidence/phase7/quality/comparison.zip)|同一原本の150%配置、無加工と明るさ補正の2ページ。実機での画質QA用|

## UI変更前後

|端末模擬|Phase 6C|Phase 7|作成画面|
|---|---|---|---|
|390×844|[変更前](../evidence/phase7/ui/chromium-before.png)|[変更後](../evidence/phase7/ui/chromium-after.png)|[テンプレート](../evidence/phase7/ui/chromium-new390x844.png)・[入力後](../evidence/phase7/ui/chromium-input.png)|
|1280×860|[変更前](../evidence/phase7/ui/chromium-before-pc.png)|[変更後](../evidence/phase7/ui/chromium-after-pc.png)|[新規](../evidence/phase7/ui/chromium-new1280x860.png)|

## 履歴と配信

- [6C提出 88021b5](https://github.com/nyuriwossan/story-showcase-studio/commit/88021b5afd992ec5c517abb5cff208d9e7f5d198) の直後が [9dc4599](https://github.com/nyuriwossan/story-showcase-studio/commit/9dc45995a66eaa3b63cc2c1105bbc1c653bd6cd7)。phase-6c-approved、phase-6-approved、承認ブランチ先端は同一。差分はAGENTS.mdとdocs内7件のみ。指定18文書の存在と引き継ぎ、ID・本文・順序を照合してから分岐した。
- [ビルド元 ed1e2dc](https://github.com/nyuriwossan/story-showcase-studio/commit/ed1e2dc21f5d9181ff027268472c46fb70b554b8) から [検証版 52c338e](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/52c338e2317419aac065ebb9a84611765e6cae7f) を配信。提出時の後続差分は試験・文書・証跡。gh-pages の e789601 から phase-7/ 内140ファイルの追加のみ。空の .nojekyll 以外の[公開139件](../evidence/phase7/pages/files.json)を全件バイト照合済み。反映中の404解消後、[公開先操作](../evidence/phase7/live7/chromium.json)も検証。
- 旧版319,425,284＋今回156,876,231＝476,301,515バイト。単一ファイル最大約15.23MB。GitHubの[公開サイト1GB・月間帯域100GB目安](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)に対し、同規模の版を3回追加すると約947MB。配信総量と初回通信は異なる。全フォントの取得は1利用環境あたり約150MBになり得る。運用上の月間転送量は未計測。新しい版同士でSHA-256別の不変資産とライセンスを共用する案を残す。既存URLは書き換えない。

承認時にGitHubの提出・配信両ブランチの先端と提出時の記録を照合した。ビルド元から提出までの変更は文書・試験・証跡のみ。配信コミットのphase-7/ 全140ファイルと提出ビルドが一致し、HTTPSで再取得した139ファイルのSHA-256も全件一致。空の .nojekyll はGitで確認した。

## 確認を残す点

Linux WebKitの150%拡大でブラウザー間画素差を観測。実機報告との因果は未確定。[比較条件](PHASE_7_TESTS.md)を参照。組み合わせや長文によっては枠超過や読みにくい配色が生じる。警告後にサイズ・配置・文字や背景を調整する。実機での保存経路別の厳密な画素比較、ホーム画面版、メモリ上限等は[後続QA](PHASE_8_HANDOFF.md)に残す。共有用デザインは役割配置と共通設定が対象で、グループ内部や個別の加工を含む再現には作品ZIPが必要。
