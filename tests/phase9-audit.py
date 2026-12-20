"""Rebuild the release worksheet. Evidence is linked by suite, not a blanket acceptance."""
from pathlib import Path
import re,collections,os
docs=Path("docs")
read=lambda name:(docs/(name+".md")).read_text()
source=read("01_MASTER_SPECIFICATION")
trace=read("REQUIREMENTS_TRACEABILITY")
rows=re.findall(r'^\|\s*(S\d\d-\d\d)\s*\|\s*([^|]+?)\s*\|',source,re.M)
ux=re.findall(r'^\|(UX\d[A-Z]?-\d\d)[ |]([^|]+)\|',trace,re.M)
rows+=sorted(ux)
assert len(rows)==len(dict(rows))==198
# Narrow each entry to the implementation and test family used in review.
refs={}
def group(step,numbers,modules,suite,gap):
 for i in numbers.split():
  key=f'S{step:02}-{int(i):02}' if isinstance(step,int) else step+'-'+i.zfill(2)
  assert key not in refs,key
  refs[key]=modules,suite,gap
group(1,'1 3','model.ts Panels.tsx','model','自動高上限16384px')
group(1,'2 4','Board.tsx controls.ts start.tsx','panel','実機のピンチ・回転・IME')
group(1,'5','Home.tsx storage.ts','phase9-recovery','端末再起動')
group(1,'6 7','studio.ts design/Workshop.tsx','phase7-data','テンプレート復帰と固定値の全組合せ')
group(2,'1 10','Appearance.tsx Panels.tsx render.ts','phase9-layers','白黒は背後合成に作用。コピーは互換設定のみ')
group(2,'2 3 6 7','commands.ts Panels.tsx','model','異種グループ操作の実機照合')
group(2,'4','render.ts Panels.tsx','decor','全合成モードの画素未網羅')
group(2,'5','fx/actions.ts model.ts','effects','対象の削除と再配置')
group(2,'8','studio.ts photo/Tools.tsx','masks','異なる縦横比で見切れ確認')
group(2,'9','Home.tsx commands.ts','phase9-ui','登録元削除後の全素材種')
group(3,'1 8 14','fx/catalog.ts fx/draw.ts','phase9-assets','全種の審美判定')
group(3,'2 3 4 5 6 7 11 12 13','fx/layout.ts fx/draw.ts fx/Tools.tsx','effects','適用先と複数効果の全組合せ')
group(3,'9 10 15','fx/actions.ts fx/Tools.tsx','effects-ui','異機種間の配置照合')
group(4,'1 2 15 16 18 24','storage.ts studio.ts photo/input.ts','photo','実機デコード・旧版差分')
group(4,'3 4 5 6 11 13','photo/Tools.tsx photo/mask.ts photo/Brush.tsx','masks','実タッチと透過境界')
group(4,'7 8 9 12 14 25 27','photo/filters.ts photo/draw.ts render.ts','photo','実機で加工前後を比較')
group(4,'10','photo/layouts.ts design/layouts.ts','phase7-gallery','原本比率の全組合せ')
group(4,'17','—','—','将来拡張')
group(4,'19 21 31','Board.tsx photo/Info.tsx','phase9-ui','実機DPR・キーボード')
group(4,'20 22 26 28 32','photo/sampling.ts photo/kernels.ts ../../quality/lab.ts','phase7-quality','実機3保存経路と再選択時変換')
group(4,'23 29 30','Dialogs.tsx design/Workshop.tsx render.ts','phase7-ui','大判2倍・3倍の端末上限')
group(5,'1 16','type/faces.ts type/presets.ts','phase9-assets','端末ごとの字形・見本')
group(5,'2 18','type/fonts.ts','phase9-load','持込原本を別端末で再導入')
group(5,'3 4 17','type/Fonts.tsx type/Compare.tsx','panel','実機の速度とスクロール')
group(5,'5 6 7 8 9 10 11 13 14 15','type/layout.ts type/Tools.tsx type/draw.ts','type','縦書き・ルビ・部分装飾の目視')
group(5,'12','type/markdown.ts','type','行単位のMarkdown。複雑な入れ子に制約')
group(6,'1 9 15 18','decor/catalog.ts decor/svg.ts','catalog','実描画はdecorを併参照')
group(6,'2 3 4 5 6 7 8 10 11 12 14','decor/draw.ts decor/link.ts decor/Tools.tsx','decor','異なる倍率と追従の組合せ')
group(6,'13 16 17','decor/Gallery.tsx decor/actions.ts','decor-ui','連続操作と実機負荷')
group(7,'1 3 6 7 8 9 10 11 12','design/engine.ts design/Controls.tsx','phase7-data','固定・未配置・複数ページの全組合せ')
group(7,'2 4 5 13 19','design/themes.ts design/layouts.ts','phase7-gallery','全テーマ×配置は構造検査のみ')
group(7,'14 15','design/sharing.ts design/Workshop.tsx','phase7-data','別端末での再利用')
group(7,'16 17 18','design/Workshop.tsx design/Destination.tsx','phase9-flows','実機で制作・同化確認')
group(8,'1 2 3 4 5 12','Desk.tsx publication.ts','phase9-ui','実機掲載時の余白と順序')
group(8,'6','Sampler.tsx Desk.tsx','phase9-flows','実測条件と色管理')
group(8,'7 8 10 11 13 14 16','output.ts publication.ts Desk.tsx','phase9-render','掲載先の縮小・再圧縮は未実測')
group(8,'9 15 17 18 19 20','publication.ts output.ts Desk.tsx','phase9','実測制限と複雑なレイアウト')
group(8,'21','Desk.tsx','phase9-flows','手動掲載のみ')
group(9,'1 7','Home.tsx vault.ts','phase9-recovery','実機で復元')
group(9,'2 3 4 5 6','storage.ts studio.ts vault.ts','phase9-load','物理容量枯渇・強制終了')
group(9,'8 9 10','Home.tsx vault.ts','phase9-ui','全カテゴリで連動・削除検査')
group(9,'11 12 13 14 20 23 24','bundle.ts storage.ts vault.ts Home.tsx','phase9','別端末移行・ストレージ枯渇')
group(9,'15 16 17 18','output.ts Desk.tsx','phase9-render','端末の形式対応・ファイル名')
group(9,'19 27','../Finished.tsx Desk.tsx','phase9-flows','長押し・共有先の実ファイル')
group(9,'21','Desk.tsx output.ts','phase9-load','10枚逐次。実機のメモリ上限')
group(9,'22','Desk.tsx','phase9-recovery','OS中断・復帰')
group(9,'25 26','start.tsx ../../offline.mjs','phase9-flows','ホーム画面版更新・圏外')
group(10,'1 2 3 4 5 6 7 8 12 13 14','model.ts render.ts ../../vite.config.js','traceability','構成・履歴の文書照合。機能受入は各行')
group(10,'9 10','Board.tsx start.tsx','phase9-ui','両端末の最終受入')
group(10,'11','storage.ts ../../offline.mjs','phase9-flows','同一オリジンの容量は共有')
group(10,'15','../../staging.mjs','phase9-assets','公開チェックリスト未完了')
group('UX6B','1 2','Trial.tsx start.tsx','trial','利き手と実タッチ')
group('UX6C','1 2','type/Compare.tsx start.tsx','panel','キーボードと下部操作')
group('UX7','1 2 3 4','design/Workshop.tsx','phase7-ui','実機で新規作成')
group('UX8','1 2 3 4','Panels.tsx ui.tsx start.tsx','phase9-ui','実機で数値設定・支援技術')
group('UX9','1','Sampler.tsx','phase9-flows','各種色欄と実機色管理')
group('UX9','2','Panels.tsx start.tsx','phase9-ui','実機で設定の到達性')
group('UX9','3','Dialogs.tsx Home.tsx','phase9-flows','初心者の理解と移行')
group('UX9','4','design/Destination.tsx design/Workshop.tsx','phase9-flows','制作結果と実際の掲載')
assert set(refs)==set(dict(rows))
for i,paths in {
 1:'../../staging.mjs storage.ts',2:'../../README.md ../../AGENTS.md',3:'../../package.json ../../vite.config.js',
 4:'Board.tsx render.ts ../../docs/PHASE_0_REPORT.md',5:'model.ts storage.ts',6:'fx/catalog.ts decor/catalog.ts',
 7:'../../docs/11_DEVELOPMENT_ROADMAP.md',8:'../../docs/PHASE_0_TEST_RESULTS.md',12:'../../vite.config.js ../../staging.mjs storage.ts',
 13:'../../docs/PROJECT_STATUS.md ../../docs/REQUIREMENTS_TRACEABILITY.md',14:'../../tests/phase9-assets.mjs ../../docs/REQUIREMENTS_TRACEABILITY.md',
 15:'../../docs/RELEASE_CHECKLIST.md ../../docs/LICENSES.md'
}.items():
 key=f'S10-{i:02}'
 refs[key]=(paths,*refs[key][1:])
partial={
'S02-03':'枠ごとの共通反転を追加。背後の白黒化は対象外。複合装飾と入れ子の全変換は未網羅',
'S03-09':'非表示の単独効果を任意で含む。グループ内は対象外',
'S05-11':'特殊組版の禁則・縦中横の全組合せ未保証',
'S05-12':'行単位のMarkdownサブセット。複雑な入れ子や結合セルは対象外',
'S08-09':'特殊組版・全面画像を避けられない分割は中止。配置調整が必要',
'S08-10':'光・罫線に星とつるを追加。接合部の画素差あり。任意の効果・装飾の連続化は未実装',
'S08-14':'警告から対象と編集欄へ移動。子は親選択と専用欄。全種の子編集は未対応',
'S09-10':'連動は適用時の元作品参照。配置済みの自動同期なし',
'S09-13':'持込書体本体は除外。許諾別自動移行なし。単一160MB。検証付き分割を追加、実機移行未実施',
'S09-20':'原本と登録データの論理量を表示。物理使用量はオリジン推定',
'S09-26':'シェル・取得済書体。更新試験はChromium。実機ホーム画面は要検証',
'S10-15':'実機・掲載・未決仕様の判断と最終レビュー待ち'}
out=['# Phase 9　最終受入監査（判定保留）','','[正式仕様01](01_MASTER_SPECIFICATION.md)と[追加要求・旧試験](REQUIREMENTS_TRACEABILITY.md)の原文。実装欄は確認箇所を示す。試験名は関連する代表試験で、要求全体の合格を意味しない。通過は試験単位。個別の全条件は未判定。エンジン別の証跡はChromiumを例示し、同階層にWebKit・Firefoxの結果を併記（更新・オフラインはChromium）。[結果と実施条件](PHASE_9_TESTS.md)・[初回証跡](../evidence/phase9/)・[追加証跡](../evidence/rc/)・[実機票](PHASE_9_QUICK_CHECK.md)。実機欄の「前回」は2026-12-20確認の初回提出分。追加修正版の実機は未実施。「保留」は証跡の最終照合まで公開不可。「要判断」は実装補完または利用者判断が必要。','','|ID|正式仕様|実装箇所|状態|関連自動試験・証跡|実機|残課題・境界|公開|','|---|---|---|---|---|---|---|---|']
proofs={
 'model':'runner.txt','traceability':'runner.txt','catalog':'runner.txt','phase9-ui':'runner.txt',
 'phase9-assets':'assets.json','phase9-render':'output/chromium.json','phase9-flows':'live/chromium.json',
 'phase9':'chromium-checks.json','phase7-quality':'regression/quality/pixels.json',
 'phase7-gallery':'regression/chromium-gallery.json','phase7-data':'regression/chromium-data.json',
 'phase7-ui':'regression/ui/chromium.json','effects-ui':'regression/fx-ui/chromium-effects.json',
 'decor-ui':'regression/decor-ui/chromium-decor.json',
 **{s:'regression/'+s+'/chromium.json' for s in ('trial','panel','masks')},
 **{s:'regression/chromium-'+s+'.json' for s in ('effects','decor')},
 **{s:'regression/photo/chromium-'+s+'.json' for s in ('type','photo')},
 **{'phase9-'+s:'chromium-'+s+'.json' for s in ('load','recovery','layers')},
}
counts=collections.Counter()
for k,desc in rows:
 files,test,gap=refs[k]
 status='部分実装' if k in partial else '将来拡張' if k=='S04-17' else '検証待ち' if k in ('S04-22','S04-26','S09-19','S10-10','S10-09') else '実装確認' if not k.startswith('S10') else '構成確認'
 counts[status]+=1
 links=[]
 for file in files.split():
  if file=='—':continue
  assert Path('src/editor',file).is_file(),file
  links.append('['+file.split('/')[-1]+']('+os.path.normpath('../src/editor/'+file)+')')
 future=status=='将来拡張'
 evidence='対象外' if future else f'[{test}](../tests/{test}.mjs)・[初回試験通過](../evidence/phase9/{proofs[test]})'
 if test=='traceability':evidence=evidence.replace('関連試験通過','原文照合通過')
 if k in ('S04-22','S04-26','S09-15','S08-20'):
  evidence+='・[標準面通過](../evidence/phase9/webkit-standard.json)・[別面不一致](../evidence/phase9/webkit-frequent.json)'
  gap+='。WebKit透過拡大の別面差'
 if k=='S03-09':evidence+='・[非表示の往復](../tests/rc-sets.mjs)'
 if k in ('S02-03','S08-10','S08-14','S09-13','S09-14'):evidence+='・[追加検査](../evidence/rc/chromium-data.json)'
 if k in ('S09-13','S09-14'):evidence+='・[大容量](../evidence/rc/chromium-large.json)'
 if k in ('UX9-01','UX9-04','S08-06','S09-05','S09-26'):evidence+='・[追加操作](../evidence/rc/screens/chromium.json)'
 if k=='S09-21':evidence+='・[10枚ZIP](../evidence/phase9/chromium-batch.json)'
 if k=='S09-26':evidence+='・[更新](../evidence/phase9/update.json)'
 device='対象外' if future else '文書・構成' if k.startswith('S10') and k not in ('S10-09','S10-10','S10-11','S10-15') else '未実施'
 device={'UX9-01':'前回両機可、iPhone視認性要望','UX9-02':'前回PCのUI正常、切替単独は未確認','UX9-03':'前回両機の保存・復元正常','UX9-04':'前回両機の制作正常、色・書体に要望','S08-04':'前回混在正常','S08-05':'前回余白・間隔正常','S08-06':'前回背景同化確認','S08-20':'前回透過概ね正常、厳密未確認','S09-13':'前回両機正常、端末間未実施','S09-19':'前回保存に満足、経路別は未確認','S09-26':'オフライン未確認','S04-22':'前回画質満足、測定未提出','S04-26':'前回画質満足、測定未提出','S10-15':'前回実用性合格、承認保留'}.get(k,device)
 impact='対象外' if future else '要判断' if k in partial else '保留'
 out.append('|'+ '|'.join([k,desc,'、'.join(links) or '—',status,evidence,device,partial.get(k,gap),impact])+'|')
extra=[
 ('実機報告とレビュー結果の保存','docs/PHASE_9_QUICK_CHECK.md','記録済み','報告照合・自動対象外','前回報告','追加版は未確認'),
 ('スポイトの適用先・色値・見本・44px・未選択ガード・取消','src/editor/Sampler.tsx','実装確認','screens/chromium.json','前回視認性要望','Safariで視認性を再確認'),
 ('ZETA背景と推奨本文色を区別し既存作品を保護','src/editor/design/Destination.tsx','実装確認','screens/webkit.json','前回背景同化','推奨値の自然さ'),
 ('Pretendard JP正規原本・遅延取得・和欧ウェイト・PNG・再開','src/editor/type/fonts.ts','実装確認','chromium-data.json','未実施','未取得時は接続必要'),
 ('見本の自動生成を廃止し4入口・最近の作品・前回復元','src/editor/Welcome.tsx','実装確認','screens/chromium.json','未実施','実機の旧作品保持'),
 ('効果全体と枠・適用・除外を分離し指操作と取消・履歴を維持','src/editor/fx/Range.tsx','検証待ち','screens/chromium.json','前回操作不可','iPhoneの指・ピンチ・回転'),
 ('共通反転と非表示効果セットの範囲拡充','src/editor/commands.ts','部分実装','chromium-data.json','未実施','S02-03、S03-09'),
 ('連続装飾と警告の対象移動','src/editor/publication.ts','部分実装','webkit-data.json','未実施','S08-10、S08-14'),
 ('分割バックアップ・全件検証・中断保護','src/editor/vault.ts','検証待ち','chromium-large.json','端末間未実施','S09-13、実メモリ'),
 ('更新時の復元と取得済み書体でのオフライン','offline.mjs','検証待ち','update.json','未実施','iOSホーム画面'),
 ('WebKit透過拡大の製品経路と追加診断の切り分け','src/editor/render.ts','検証待ち','webkit-standard.json','前回主観満足','別面不一致、実機数値未提出'),
 ('仮アイコン各寸法・更新対策・安全領域・追加手順','offline.mjs','検証待ち','icons.json','意匠未確定','正式原稿の提供・確認待ち'),
 ('部分実装の境界・選択肢・公開判断','docs/PHASE_9_BLOCKERS.md','記録済み','文書照合・自動対象外','判断待ち','未回答は保留'),
 ('3環境回帰・v9限定配信・旧配信と切戻し手順の保持','docs/RELEASE_CHECKLIST.md','検証待ち','pages/files.json','未実施','再レビュー・承認保留')]
for i,(desc,path,state,proof,device,gap) in enumerate(extra,1):
 k=f'RC9-{i:02d}'
 assert Path(path).is_file()
 link='[追加証跡](../evidence/rc/'+proof+')' if proof.endswith('json') else proof
 if k=='RC9-07':link+='・[非表示の往復](../tests/rc-sets.mjs)'
 if k=='RC9-11':link+='・[製品経路](../evidence/rc/webkit-direct.json)'
 if k=='RC9-11':link+='・[診断不一致](../evidence/rc/webkit-frequent.json)'
 if k=='RC9-04':link+='・[ウェイト](../evidence/rc/screens/firefox.json)・[照合](../evidence/rc/assets.json)'
 out.append('|'+ '|'.join([k,desc,'['+path.split('/')[-1]+'](../'+path+')',state,link,device,gap,'保留'])+'|')
assert len(rows)+len(extra)==212
# Apply the dated owner decision to the historical implementation assessment.
# Keep the implementation field independent from acceptance. The original ID and
# specification fields must be invariant, including RC9-12's historical wording.
limited={x.split('|')[1] for x in read("PHASE_9_BLOCKERS").splitlines() if re.match(r'^\|S\d\d-\d\d\|',x)}
assert limited == set(partial)-{"S09-26","S10-15"}
reported={
 'S01-02':'PC新UI正常','S01-04':'iPhone効果の移動・拡縮とPC編集正常',
 'S03-05':'iPhone配置枠正常。除外の全条件は未確認',
 'S04-22':'両機保存画質とiPhone透過比較に非常に満足。実機数値未提出',
 'S04-26':'iPhone透過比較に非常に満足。各段階の実機数値未提出',
 'S08-06':'iPhone適用正常、背景同化確認済み',
 'S09-05':'再起動後のデータ保持正常',
 'S09-12':'PC→iPhone作品移行正常。形式内訳未報告',
 'S09-13':'PC→iPhone作品移行正常。分割全件の実機内訳未報告',
 'S09-19':'iPhoneホーム画面起動、オフライン保存・出力正常。共有先別の内訳なし',
 'S09-25':'iPhoneオフライン編集・保存・出力正常',
 'S09-26':'iPhone 16e ホーム画面起動とオフライン編集・保存・画像出力正常',
 'S10-09':'iPhone操作正常、負荷限界は未測定',
 'S10-10':'両機の実用面合格。公開後のiPhone 3項目を報告済み',
 'S10-15':'利用者が公開後実機確認とChatGPT最終レビューを経て正式承認',
 'UX9-01':'iPhone適用正常・前回PC正常','UX9-04':'iPhone本文色・書体に満足',
 'RC9-01':'追加版と公開後の実機報告・最終レビュー済み','RC9-02':'iPhone適用正常',
 'RC9-03':'本文色に満足','RC9-04':'Pretendard JPに満足',
 'RC9-05':'PC新UIと再起動後保持正常','RC9-06':'iPhone効果移動・拡縮・配置枠正常',
 'RC9-09':'PC→iPhone作品移行正常。全件の分割形式は未報告',
 'RC9-10':'iPhoneオフライン編集・保存・画像出力正常',
 'RC9-11':'iPhone透過PNG自動比較に非常に満足。実機数値未提出',
 'RC9-12':'iPhone 16e 正式アイコン・ホーム画面起動正常',
 'RC9-13':'利用者が受入範囲を指定','RC9-14':'公開後の最終レビュー完了、正式承認'
}
remaining={'S09-13':'単一160MB、検査付き分割あり。持込書体の同梱なし',
 'S09-25':'全更新条件の実機網羅なし',
 'S09-26':'取得済み素材の範囲。オフライン再起動の個別報告なし',
 'S10-09':'iPhone実機の負荷限界は未測定',
 'S10-10':'全端末・操作の網羅なし。透過実機数値は未提出',
 'S10-15':'同意済みの制約・将来拡張・未測定事項を維持',
 'RC9-01':'実機数値と自動試験を区別','RC9-02':'実機報告の範囲で正常','RC9-03':'公式採用未確認',
 'RC9-05':'全端末の復元条件は未網羅','RC9-06':'実機全ジェスチャーは未網羅',
 'RC9-09':'S09-13の制約を適用','RC9-10':'更新復元・取得済み書体の再起動試験はChromium。iOSの個別内訳なし',
 'RC9-12':'正式原本のSHA-256一致。全OSのマスク形状は未網羅',
 'RC9-13':'合意済みの制約を維持','RC9-14':'切戻しは手順を記録、実施なし'}
stateCounts=collections.Counter()
original=[]
for i,row in enumerate(out):
 if not re.match(r'^\|(?:S\d\d|UX\d[A-Z]?|RC9)-\d\d\|',row):continue
 cells=row.split('|')[1:-1]
 assert len(cells)==8
 k,desc,path,status,proof,dev,gap,impact=cells
 original.append((k,desc))
 if k=='RC9-06':status='実装確認'
 if k in {'RC9-09','S09-26'}:status='範囲限定'
 if k in {'S04-22','S04-26','S09-19','S10-09','S10-10','RC9-10','RC9-11'}:status='範囲確認'
 if k=='RC9-12':status='実装確認'
 if k in {'S10-15','RC9-14'}:status='公開確認'
 if k in limited or k in {'RC9-07','RC9-08','RC9-09'}:impact='制約付き受入'
 elif status=='将来拡張':impact='将来拡張'
 elif status in {'構成確認','記録済み'}:impact='記録・構成を受入'
 else:impact='現行範囲で受入'
 if k in ('S09-26','RC9-10'):proof+='・[旧SW更新](../evidence/final/update.json)'
 if k in ('RC9-12','RC9-14'):proof+='・[配信構成](../evidence/final/assets.json)'
 if k in ('S04-22','S04-26','RC9-11'):proof+='・[標準面](../evidence/final/webkit.json)'
 if k in ('S09-26','RC9-10'):proof+='・[本番再起動](../evidence/v1.0.0/restart.json)'
 if k in ('S10-10','S10-15','RC9-14'):proof+='・[本番照合](V1_0_0_RELEASE.md)'
 if k in ('S04-22','S04-26','RC9-11'):proof+='・[Linux WebKit](../evidence/v1.0.0/live-webkit.json)'
 dev=reported.get(k,dev)
 gap=remaining.get(k,gap)
 stateCounts[impact]+=1
 out[i]='|'+'|'.join([k,desc,path,status,proof,dev,gap,impact])+'|'
assert len(original)==len(dict(original))==212
assert original==rows+[(f'RC9-{i:02d}',v[0]) for i,v in enumerate(extra,1)]
out[0]='# Phase 9　最終受入監査（v1.0.0・Phase 9 正式承認）'
out[2]='2026年12月20日（日本時間）の[実機報告](PHASE_9_QUICK_CHECK.md)・[利用者判断](PHASE_9_BLOCKERS.md)を反映。既存198件とRC9-01〜14のID・本文は[前回212件](https://github.com/nyuriwossan/story-showcase-studio/blob/f504e894a84e648e89dd23e57eb44690e68cb295/docs/PHASE_9_AUDIT.md)から維持。「状態」は実装範囲、「v1.0判断」は受入の区分。既存10件と関連する追加3件を制約付き受入とし、未実装部分を完了に変更しない。S03-13のアニメーション等は従来どおり将来拡張。RC9-12の「仮」は要求発生時の表現。'
out[4]=out[4].replace('公開','v1.0判断')
out.insert(3,'\n全212件。'+'、'.join(k+str(n)+'件' for k,n in stateCounts.items())+'。利用者による正式承認は公開版の範囲に対する判断。未実施の個別試験や未測定の数値を合格にしない。iPhone 16eの透過PNG比較は「非常に満足」。150%・200%の実機画素差は未提出。試験は代表例で、初回と追加版の履歴を維持。実機欄の「前回」は初回提出の報告。「未実施」は個別結果の記録なし。自動試験は[試験記録](PHASE_9_TESTS.md)参照。')
(docs/'PHASE_9_AUDIT.md').write_text('\n'.join(out)+'\n')
print(stateCounts)
