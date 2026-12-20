# Phase 9　利用者の実機記録と追加修正版の再確認票

**報告確認日 2026年12月20日（日本時間）**。利用者報告を記録。対象は[初回提出 8e0a60a](https://github.com/nyuriwossan/story-showcase-studio/commit/8e0a60a600a10b6f2b3f8c2c4ec36d0cd3db4471)・配信 b6ead5c。主要機能・実用性は合格、ChatGPTレビュー完了。Phase 9承認・本番公開は保留。追加修正版の実機判定は未実施。OS・ブラウザーの版、個々の測定日時は報告なし。

|対象|利用者による確認|残る確認|
|---|---|---|
|iPhone 16e|新規作成・ZETA向け制作、保存・バックアップ・復元は正常。スポイトは利用可。完成画像の保存品質に満足|適用ボタンの視認性改善要望。効果の配置枠を指で操作できないとの報告。アイコン未確定。オフライン未確認|
|Windows PC|新規作成・ZETA向け制作、スポイト・UI、保存・バックアップ・復元は正常。完成画像の保存品質に満足|端末間移行は未実施|
|実際のZETA掲載|背景 #151516 の同化、余白・画像間隔、文章と画像の混在は正常。掲載後の画像品質に満足。透過PNGは概ね正常との主観評価|文字色・フォントの調整希望。透過の厳密な評価、幅・縮小率・再圧縮・形式・容量・枚数の上限は未確認|

画質の主観評価は問題なし。実機の数値的な画素比較は未提出。保存経路ごとの一致も未判定。本文 #B9B9BB は利用者の候補。Pretendard JP のサービス採用は未確認。

## 追加修正版でお願いしたいこと

[検証版](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/) を開く前に、作品を退避し旧タブを閉じます。以前の作品が開くのは正常です。初回画面のために保存データを消さないでください。各項目は「問題なし／気になる／未確認」、問題時は機種・OS・操作を添えてください。

1. **iPhoneで指の操作と見た目**　掲載先向け制作でスポイトを開き、[試験PNG](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/zeta.png)を採色。スクロール後も「この色を適用」が見えるか、推奨の本文色・書体が自然か確認。作成後に「桜」などを追加・確定し「効果全体を移動・拡縮」で移動、右下で縮小。「配置パターン → 自由範囲」で配置枠だけ動かし、元に戻す・やり直す。2本指や横向きで他の層が動かないか確認します。
2. **ホーム画面と移行**　[手順](GUIDE.md)に沿ってホーム画面に追加し、オンラインで書体を取得。オフラインで再起動、編集・保存・PNG出力、再起動後の保持を確認します。可能ならWindowsの試験用データだけを分割保存し、iPhoneで全パートを同時選択して「別作品」で復元。元の端末は残します。
3. **透過だけ追加測定**　[比較画面](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/)で[透過素材](https://nyuriwossan.github.io/story-showcase-studio-staging-/phase-9/quality/alpha.png)を無加工で150%・200%出力し、保存後に再読込して結果をコピー。差がある場合は保存方法も記録します。実サービスでの新しい書体の確認は任意です。投稿やアカウント操作は不要です。

[従来の詳細手順](https://github.com/nyuriwossan/story-showcase-studio/blob/8e0a60a600a10b6f2b3f8c2c4ec36d0cd3db4471/docs/PHASE_9_QUICK_CHECK.md)・[判断が必要な項目](PHASE_9_BLOCKERS.md)
