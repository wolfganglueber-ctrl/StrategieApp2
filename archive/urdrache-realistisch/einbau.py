# Macht aus den Rohbildern u1–u3.png (render.py) das Modul js/bossimg.js: Schattenrand weich, WebP, base64.
# Aufruf: python einbau.py ORDNER_MIT_BILDERN ../../js/bossimg.js
import base64, io, sys, numpy as np
from PIL import Image
out = []
for p in (1, 2, 3):
    a = np.asarray(Image.open(f'{sys.argv[1]}/u{p}.png').convert('RGBA')).astype(float)
    h, w = a.shape[:2]; y, x = np.mgrid[0:h, 0:w]
    schatten = np.clip(1 - a[..., :3].max(-1) / 24, 0, 1) * (a[..., 3] < 235)
    rand = np.clip(np.minimum.reduce([x / 200, (w - 1 - x) / 230, (h - 1 - y) / 45]), 0, 1); rand = rand * rand * (3 - 2 * rand)
    al = a[..., 3]; neu = np.clip(al - 14, 0, 255) * rand
    a[..., 3] = al * (1 - schatten) + neu * schatten
    b = io.BytesIO(); Image.fromarray(a.round().astype('uint8'), 'RGBA').save(b, 'WEBP', quality=84, method=6); out.append(base64.b64encode(b.getvalue()).decode())
open(sys.argv[2], 'w').write("// Urdrache in drei Phasen: in Blender gerendert (960 × 696 px, WebP, base64), Schatten schon enthalten.\n"
    "// Erzeugt mit archive/urdrache-realistisch/ – nicht von Hand ändern.\nexport const BOSS_IMG = [\n" + ''.join(f"  'data:image/webp;base64,{o}',\n" for o in out) + '];\n')
