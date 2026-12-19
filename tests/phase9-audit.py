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
'S02-03':'反転は画像・装飾等に限定。全種共通の反転なし',
'S03-09':'グループ内部と非表示層をセット化しない',
'S05-11':'特殊組版の禁則・縦中横の全組合せ未保証',
'S05-12':'行単位のMarkdownサブセット。複雑な入れ子や結合セルは対象外',
'S08-09':'特殊組版・全面画像を避けられない分割は中止。配置調整が必要',
'S08-10':'連続描画は光・罫線等。任意の効果・装飾の連続化は未実装',
'S08-14':'警告からページへ移動。グループ内部の対象選択に制約',
'S09-10':'連動は適用時の元作品参照。配置済みの自動同期なし',
'S09-13':'持込書体本体は除外。許諾別自動移行なし。全体160MB上限',
'S09-20':'使用量はオリジン推定。カテゴリ別の実使用内訳なし',
'S09-26':'シェル・取得済書体。更新と実機ホーム画面は要検証',
'S10-15':'実機・掲載・未決仕様の判断と最終レビュー待ち'}
out=['# Phase 9　最終受入監査（判定保留）','','[正式仕様01](01_MASTER_SPECIFICATION.md)と[追加要求・旧試験](REQUIREMENTS_TRACEABILITY.md)の原文。実装欄は確認箇所を示す。試験名は関連する代表試験で、要求全体の合格を意味しない。通過は試験単位。個別の全条件は未判定。エンジン別の証跡はChromiumを例示し、同階層にWebKit・Firefoxの結果を併記（更新・オフラインはChromium）。[結果と実施条件](PHASE_9_TESTS.md)・[証跡](../evidence/phase9/)・[実機票](PHASE_9_QUICK_CHECK.md)。実機欄は今回分。旧版の満足評価は遡及適用しない。「保留」は証跡の最終照合まで公開不可。「要判断」は実装補完または利用者判断が必要。','','|ID|正式仕様|実装箇所|状態|関連自動試験・証跡|実機|残課題・境界|公開|','|---|---|---|---|---|---|---|---|']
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
 evidence='対象外' if future else f'[{test}](../tests/{test}.mjs)・[関連試験通過](../evidence/phase9/{proofs[test]})'
 if test=='traceability':evidence=evidence.replace('関連試験通過','原文照合通過')
 if k in ('S04-22','S04-26','S09-15','S08-20'):
  evidence+='・[標準面通過](../evidence/phase9/webkit-standard.json)・[別面不一致](../evidence/phase9/webkit-frequent.json)'
  gap+='。WebKit透過拡大の別面差'
 if k=='S09-21':evidence+='・[10枚ZIP](../evidence/phase9/chromium-batch.json)'
 if k=='S09-26':evidence+='・[更新](../evidence/phase9/update.json)'
 device='対象外' if future else '文書・構成' if k.startswith('S10') and k not in ('S10-09','S10-10','S10-11','S10-15') else '未実施'
 impact='対象外' if future else '要判断' if k in partial else '保留'
 out.append('|'+ '|'.join([k,desc,'、'.join(links) or '—',status,evidence,device,partial.get(k,gap),impact])+'|')
out.insert(2,'全198件。'+'、'.join(k+str(n)+'件' for k,n in counts.items())+'。S03-13は静止画部分を確認。アニメーションは将来拡張。\n')
(docs/'PHASE_9_AUDIT.md').write_text('\n'.join(out)+'\n')
print(counts)
