"""Cut the type out of paper.

Reads the one typeface of the film (Caprasimo), flattens every glyph and re-cuts its outline
with slightly imprecise, straight scissor facets. Two different cuts per glyph, so repeated
letters in a word are never identical. Output: assets/film/glyphs.js
  B = display cut, M = text cut (much gentler knife). Both from the same single weight.
Usage: python3 tools/build_glyphs.py
"""
import io, json, math
import numpy as np
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

SRC = "assets/fonts/Caprasimo.woff2"
CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;!?'’“”-–…·+"


def flatten(gs, name, up):
    pen = DecomposingRecordingPen(gs)
    gs[name].draw(pen)
    out, cur, corner = [], [], []
    def add(p, c):
        cur.append(p); corner.append(c)
    for op, a in pen.value:
        if op == "moveTo":
            cur, corner = [], []; add(a[0], True)
        elif op == "lineTo":
            corner[-1] = True; add(a[0], True)
        elif op == "qCurveTo":
            pts = list(a); p0 = cur[-1]
            for i in range(len(pts) - 1):
                c = pts[i]
                e = pts[i + 1] if i == len(pts) - 2 else ((c[0] + pts[i+1][0]) / 2, (c[1] + pts[i+1][1]) / 2)
                for k in range(1, 9):
                    u = k / 8
                    add(((1-u)**2*p0[0] + 2*u*(1-u)*c[0] + u*u*e[0], (1-u)**2*p0[1] + 2*u*(1-u)*c[1] + u*u*e[1]), False)
                p0 = e
        elif op == "curveTo":
            p0 = cur[-1]; c1, c2, e = a
            for k in range(1, 11):
                u = k / 10; add(tuple((1-u)**3*p0[i] + 3*u*(1-u)**2*c1[i] + 3*u*u*(1-u)*c2[i] + u**3*e[i] for i in (0, 1)), False)
        elif op in ("closePath", "endPath"):
            out.append(np.array(cur, float) * 1000 / up)
    return out


def rdp(p, eps):
    if len(p) < 3: return p
    a, b = p[0], p[-1]
    d = b - a; L = math.hypot(*d)
    q = p - a
    dist = np.abs(q[:, 0]*d[1] - q[:, 1]*d[0]) / L if L > 1e-6 else np.hypot(q[:, 0], q[:, 1])
    i = int(dist.argmax())
    if dist[i] <= eps: return np.array([a, b])
    return np.vstack([rdp(p[:i+1], eps)[:-1], rdp(p[i:], eps)])


def cut(c, eps, jit, rng):
    if np.allclose(c[0], c[-1]): c = c[:-1]
    # start at an extreme point so the closed simplification is stable
    k = int((c[:, 0] + c[:, 1]).argmin()); c = np.roll(c, -k, 0)
    far = int(np.hypot(*(c - c[0]).T).argmax())
    r = np.vstack([rdp(c[:far+1], eps)[:-1], rdp(np.vstack([c[far:], c[:1]]), eps)[:-1]])
    r = r + rng.normal(0, jit, r.shape).clip(-1.8*jit, 1.8*jit)
    # long straight cuts wander a hair in the middle
    o = []
    for i in range(len(r)):
        a, b = r[i], r[(i+1) % len(r)]; o.append(a); L = np.hypot(*(b-a))
        if L > 260:
            n = np.array([-(b-a)[1], (b-a)[0]]) / L
            u = rng.uniform(.35, .65); o.append(a + (b-a)*u + n*rng.normal(0, jit*.9))
    return np.array(o)


def build(w, eps, jit, seed):
    f = TTFont(SRC)
    f.flavor = None
    b = io.BytesIO(); f.save(b)
    up = f["head"].unitsPerEm; gs = f.getGlyphSet(); cm = f.getBestCmap()
    face = hb.Face(b.getvalue()); font = hb.Font(face)
    def adv(s):
        buf = hb.Buffer(); buf.add_str(s); buf.guess_segment_properties()
        hb.shape(font, buf, {"kern": True, "liga": False, "calt": False})
        return sum(p.x_advance for p in buf.glyph_positions) * 1000 / up
    A = {c: adv(c) for c in CH if ord(c) in cm}
    G = {}
    for c in A:
        cs = flatten(gs, cm[ord(c)], up); vs = []
        for v in range(2):
            rng = np.random.default_rng(seed + ord(c) * 7 + v)
            d = ""
            for k in cs:
                p = cut(k, eps, jit, rng)
                d += "M" + "L".join(f"{x:.0f} {-y:.0f}" for x, y in p) + "Z"
            vs.append(d)
        G[c] = [round(A[c], 1), *vs]
    K = {}
    for a in A:
        for c in A:
            k = adv(a + c) - A[a] - A[c]
            if abs(k) > 1: K[a + c] = round(k)
    return {"g": G, "k": K}


data = {"B": build(0, 3.4, 2.6, 11), "M": build(0, 1.6, 1.0, 50)}
open("assets/film/glyphs.js", "w").write("window.GLYPHS=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")
print({k: len(v["g"]) for k, v in data.items()})
