"""Check both distribution trees, icon safety and resources, without altering images."""
from pathlib import Path
import hashlib, json, re
from math import hypot
from PIL import Image

def digest(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()

result = {'master':digest(Path('artwork/icon.png')), 'icons':{}}
for name,n in [('icon-192',192),('icon-512',512),('apple-touch-icon',180),('favicon',32),('maskable-192',192),('maskable-512',512)]:
    file=name+'.png'
    src=Path('public')/file
    im=Image.open(src).convert('RGBA')
    assert im.size==(n,n) and im.getextrema()[3]==(255,255)
    # Brightness of the motif including dark mauve edges vs. the dark purple field.
    r=max(hypot((x+.5)/n-.5,(y+.5)/n-.5) for y in range(n) for x in range(n)
          if max(im.getpixel((x,y))[:3])>=65)
    if name.startswith('maskable'):
        assert r + .71/n <= .40,(name,r)
    result['icons'][file]={'px':n,'maxRadius':r,'sha256':digest(src)}

for mode in ['release','staging']:
    root=Path(mode+'-dist')
    html=(root/'index.html').read_text()
    sw=(root/'sw.js').read_text()
    manifest=json.loads((root/'studio.webmanifest').read_text())
    assert manifest['name']==manifest['short_name']=='作品紹介画像工房'
    assert manifest['description']=='Story Showcase Studio'
    assert manifest['start_url']==manifest['scope']==manifest['id']=='./'
    assert manifest['display']=='standalone'
    assert len(manifest['icons'])==4
    ver=re.search(r'studio.webmanifest(\?v=[0-9a-f]{12})',html)[1]
    for file,item in result['icons'].items():
        assert item['sha256']==digest(root/file)
        assert file+ver in sw
        if file.startswith(('maskable','icon-')):
            assert any(i['src']==file+ver and i['sizes']==f"{item['px']}x{item['px']}" and i['purpose']==('maskable' if file.startswith('maskable') else 'any') for i in manifest['icons'])
        else:
            assert file+ver in html
    assets={str(p.relative_to(root)):digest(p) for p in root.rglob('*') if p.is_file()}
    assert len([f for f in assets if f.startswith('fonts/')])==128
    assert all(assets[f]==digest(Path('public')/f) for f in assets if f.startswith('fonts/'))
    assert 'studio.svg' not in assets
    if mode=='release':
        assert 'noindex' not in html
        assert all(not re.search(r'^(quality/|phase-|test\.|dusk\.|lake\.)',f) for f in assets)
        payload=''.join((root/f).read_text() for f in assets if f.endswith(('.html','.js','.webmanifest')))
        assert not re.search(r'Phase[ -]?\d|検証版|studio-staging-|/quality/|staging:v9|test\.ttf|lake\.webp|dusk\.png',payload,re.I)
        assert 'studio-release-v9:' in sw
    else:
        assert 'noindex' in html and 'quality/final.html' in assets and 'studio-v9:' in sw
    result[mode]={'count':len(assets),'bytes':sum((root/f).stat().st_size for f in assets),'version':ver,'files':assets}
    print(mode,len(assets),result[mode]['bytes'])
print(result['icons'])
Path("evidence/final").mkdir(exist_ok=True, parents=True)
Path("evidence/final/assets.json").write_text(json.dumps(result,indent=2,sort_keys=True)+'\n')
