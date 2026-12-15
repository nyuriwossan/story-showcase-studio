from PIL import Image,ImageChops
from pathlib import Path
for p in sorted(Path('evidence').glob('*-preview.png')):
 a,b=[Image.open(q).convert('RGBA') for q in (p,str(p).replace('-preview',''))]
 def stats(a,b):
  d=ImageChops.difference(a,b)
  return [(max(i for i,n in enumerate(c.histogram()) if n),sum(c.histogram()[1:])) for c in d.split()]
 print(p.name,'RGBA',stats(a,b),'premultiplied',stats(a.convert('RGBa'),b.convert('RGBa')))
