"""Inspect PNG bytes from test:phase0 independently of browser re-decoding."""
from PIL import Image, ImageChops

for engine in ["chromium", "firefox", "webkit"]:
    for mode in ["cover", "alpha"]:
        prefix = f"dist/phase-0-{engine}-{mode}"
        images = [Image.open(prefix + ext).convert("RGBA")
                  for ext in (".png", "-preview.png")]
        assert images[0].size == images[1].size
        maximum = [hi for _, hi in ImageChops.difference(*images).getextrema()]
        print(engine, mode, images[0].size, "max diff RGBA", maximum)
        assert maximum == [0, 0, 0, 0]
