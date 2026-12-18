# Phase 6A　エフェクト拡充・検証版提出

**Phase 6A正式承認**　[実機6項目合格](PHASE_6A_QUICK_CHECK.md)。承認タグ phase-6a-approved。6Bのみ許可。Phase 6全体は未承認。

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-6a/) ｜ [確認票](PHASE_6A_QUICK_CHECK.md) ｜ [100素材・20セットの台帳と実描画](PHASE_6A_CATALOG.md) ｜ [設計](PHASE_6A_DESIGN.md) ｜ [自動試験と性能](PHASE_6A_TESTS.md) ｜ [182要求](REQUIREMENTS_TRACEABILITY.md)

レビューと両端末の実機判定が完了。Phase 6B、6C、7以降には着手していない。[次工程への記録](PHASE_6B_HANDOFF.md)。Phase 6承認タグ、main統合、本番公開、旧工房の変更なし。

## 基点と配信

[Phase 5承認タグ](https://github.com/nyuriwossan/story-showcase-studio/tree/phase-5-approved)と承認ブランチの先頭は照合時点でともに0bd217ce943690c387cfaf32f476c038e0939c2d。指定の提出7ef1b95の直後に11文書だけの承認コミットが存在したため、再作成やタグの移動は行っていない。iPhone 16e・Windows PCの各3項目は合格。利用者から創作キャラクター画像で文字・画像・装飾・効果を重ねた完成例も報告された。未実施の個別試験、端末画素比較、保存経路比較、メモリ限界は合格に含めない。

- [作業ブランチ](https://github.com/nyuriwossan/story-showcase-studio/tree/feature/phase-6a-effects-catalog)・[実装43cad8d](https://github.com/nyuriwossan/story-showcase-studio/commit/43cad8df6c8e9b335fd5c90eeec0a4610e42c443)
- [配信f599ab2](https://github.com/nyuriwossan/story-showcase-studio-staging-/commit/f599ab2305c62793af26d784a4f1163a5fb6d93f)。40795f7からphase-6a/の36ファイル追加のみ。配信制御用.nojekyll以外の[35ファイル](../evidence/phase6a/pages/files.json)をHTTPSで照合した。以前のディレクトリ・保存領域は変更していない。

## 使い方と実装範囲

「追加」→「エフェクトを追加」でカテゴリやタグを検索し、星でお気に入りに登録する。名称または作例を押すと独立レイヤーを追加する。履歴は最近の24件。20セットは一覧の下から選択し、適用後は各レイヤーを編集できる。FX001〜100のうち86素材を追加し、従来の4組に16組を追加。持ち込み枠、色違い、旧版は数に含めない。

「編集」の「手描き・複数範囲」で適用・除外を選択し、指かマウスで囲む。緑は適用、赤は除外。文字や顔を確実に避けるときは「除外・両方」を選ぶ。中心だけを避けると周囲から発光や粒子の端が入る。領域は描き直し、矩形への変更、削除ができる。配置パターンが狭い場合は「全面」に戻してから囲む。

[PC画面](../evidence/phase6a/pages-masks/chromium-pc.png) ｜ [スマートフォン模擬](../evidence/phase6a/pages-masks/chromium-set.png) ｜ [手描き中](../evidence/phase6a/pages-masks/chromium-trace.png) ｜ [複数適用・除外とフェード](../evidence/phase6a/gallery/mask.jpg) ｜ [新旧比較](PHASE_6A_CATALOG.md#新旧比較)

## 既知の制約と残る評価

- 囲みは閉じた多角形。頂点単位の移動や顔認識はない。細い範囲、複雑な線、密度の低い素材では間引きや中心判定で想定より少なくなる場合がある。模様・質感には中心がないため描画除外を使う。領域フェードは同じ層の全領域で共通。狭い領域が消える場合は値を下げる。
- FX072は先行画素を参照するため、単色や透明な下地だけでは変化が見えにくい。素材は枠外で切れる。分布とフェードで調整可能。掲載見本はJPEGで、透明画素の比較には使わない。
- 編集プレビューは軽量化する。多数の層・高倍率・ぼかし・濃霧では待ち時間が出る。効果面1200万画素、全体出力16,777,216画素の上限など[既存制約](PHASE_4_LIMITATIONS.md)を継承。過大設定では中断後に密度や倍率を下げる。OSの強制終了時の未保存変更は保証できない。
- 自作セットは作品内で再利用し、別環境には作品ZIPで移す。旧版へv6作品を戻す経路はない。旧ZIPは保持する。単独セットの配布、作品横断ライブラリ、アニメーションは範囲外。
- 実機でのデザイン評価、操作感、保存後の画質は合格。端末別の厳密な画素差、写真・共有・ダウンロードの経路別比較、実機メモリ限界、長時間耐久、全組み合わせの網羅試験は後続QAに残す。自動試験は見た目の合格判定を代替しない。
