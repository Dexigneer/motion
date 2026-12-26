"""Flatten Space Grotesk Bold outlines to point lists -> src/glyphs.js (so letters can be hand-cut on canvas)."""
import json, os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.basePen import BasePen
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
f = TTFont(R + "/assets/fonts/SpaceGrotesk.woff2")
f = instantiateVariableFont(f, {"wght": 700})
gs, cmap, upm = f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm

class Flat(BasePen):
    # points: [x, y, corner?]
    def __init__(s, g): super().__init__(g); s.c = []
    def _moveTo(s, p): s.c.append([[p[0], p[1], 1]])
    def _lineTo(s, p): s.c[-1].append([p[0], p[1], 1])
    def _curveToOne(s, a, b, c):
        p = s._getCurrentPoint()
        for i in range(1, 17):
            t = i / 16; u = 1 - t
            s.c[-1].append([u**3*p[0]+3*u*u*t*a[0]+3*u*t*t*b[0]+t**3*c[0], u**3*p[1]+3*u*u*t*a[1]+3*u*t*t*b[1]+t**3*c[1], 1 if i == 16 else 0])
    def _closePath(s): pass

out = {}
for ch in "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789.,!?€&·-/":
    g = cmap.get(ord(ch))
    if not g: print("missing", ch); continue
    p = Flat(gs); gs[g].draw(p)
    out[ch] = {"w": round(gs[g].width / upm, 4), "c": [[[round(x/upm,4), round(-y/upm,4), k] for x, y, k in c] for c in p.c]}
out[" "] = {"w": round(gs[cmap[32]].width / upm, 4), "c": []}
open(R + "/src/glyphs.js", "w").write("window.GLYPHS=" + json.dumps(out, separators=(",", ":")) + ";\n")
print(len(out), f["OS/2"].sCapHeight/upm, f["OS/2"].sxHeight/upm)
