import json
from PIL import Image
import numpy as np

def read(engine, i):
    with Image.open(f'/tmp/p7-{engine}{i}.png') as im:
        return np.asarray(im.convert('RGBA'),dtype=np.int16)
results = []
for i in [0,1]:
    for first,second in [('chromium','webkit'),('chromium','firefox'),('webkit','firefox')]:
        diff = np.abs(read(first,i) - read(second,i))
        results.append(dict(brightness=[0,17][i], pair=[first,second],
            different=int(np.count_nonzero(diff.any(axis=2))),
            maxRGB=int(diff[:,:,:3].max()), maeRGB=float(diff[:,:,:3].mean()),
            maxAlpha=int(diff[:,:,3].max())))
with open('evidence/phase7/quality/pixels.json','w') as f:
    json.dump(results,f,indent=2)
print(results)
