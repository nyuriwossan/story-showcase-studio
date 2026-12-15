from pathlib import Path
from PIL import Image,ImageChops
import statistics, json
folder=Path('evidence/extra')
for engine in ['chromium','webkit','firefox']:
    report=json.loads((folder/(engine+'.json')).read_text())
    assert report['end'] and len(report['modes'])==2
    print(engine, [(r['mode'],r['error']) for r in report['blend']['rows']])
    for mode in ['Canvas','Konva']:
        files=[folder/f'{engine}-{mode}-{kind}.png' for kind in ['view','out']]
        a,b=[Image.open(f).convert('RGBA') for f in files]
        assert a.size == b.size == (720,1280)
        diff=ImageChops.difference(a,b)
        print(engine,mode,'max RGBA', [d[1] for d in diff.getextrema()])
        assert not any(d[1] for d in diff.getextrema())
samples=json.loads((folder/'memory.json').read_text())
for mode in ['Canvas 2D','Konva']:
    group=[s for s in samples if s['mode']==mode]
    assert len(group)==3
    for field in ['loaded','peak','end']:
        vals=[(s[field]-s['before'])/1024 for s in group]
        print(mode,field,'MiB',vals,'median',round(statistics.median(vals),2))
