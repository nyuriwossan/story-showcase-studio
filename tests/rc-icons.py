"""Inspect temporary artwork and cache references without modifying icon files."""
from pathlib import Path
from math import hypot
import json, re
from PIL import Image

base = Path("staging-dist")
manifest = json.loads((base/"studio.webmanifest").read_text())
html = (base/"index.html").read_text()
worker = (base/"sw.js").read_text()
assert manifest["scope"] == manifest["start_url"] == "./"
assert manifest["display"] == "standalone"
suffix = re.search(r'studio.webmanifest(\?v=[a-f0-9]{12})',html)[1]
out = {"temporary":True, "suffix":suffix,"scope":manifest["scope"],"icons":{}}
for name,size in (("icon-192",192),("icon-512",512),("apple-touch-icon",180),("favicon",32)):
    filename = name+".png"
    url = filename+suffix
    assert url in worker
    if name.startswith("icon-"):
        assert any(i["src"]==url and i["sizes"]==f"{size}x{size}" and i.get("purpose","any")=="any"
                   for i in manifest["icons"])
    else:
        assert url in html
    im=Image.open(base/filename).convert("RGBA")
    assert im.size==(size,size)
    radius=max(hypot(x+.5-size/2,y+.5-size/2) for x in range(size) for y in range(size)
               if min(im.getpixel((x,y)))>200)/size
    out["icons"][filename]={"size":size,"whiteRadiusFraction":radius,"withinMaskableCircle":radius<=.4}
Path("evidence/rc/icons.json").write_text(json.dumps(out,indent=2)+"\n")
