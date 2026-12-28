"""Real recorded instruments (VCSL + VSCO-2-CE, both CC0). SAMPLES must point at a folder with both clones:
  git clone https://github.com/sgossner/VCSL $SAMPLES/vcsl ; git clone https://github.com/sgossner/VSCO-2-CE $SAMPLES/vsco-2-ce
"""
import os, re, glob, functools
import numpy as np, soundfile as sf
from scipy.signal import resample, resample_poly
SR = 48000; ROOT = os.environ.get("SAMPLES", "/home/user/sgossner")
SI, V2 = ROOT+"/vcsl/Idiophones/Struck Idiophones/", ROOT+"/vsco-2-ce/"
N = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "B": 11}
def midi(n): m = re.match(r"([A-Ga-g]#?)(-?\d)$", n); return N[m[1].upper()]+12*(int(m[2])+1)
hz = lambda m: 440*2**((m-69)/12)
@functools.lru_cache(None)
def raw(p):
    x, r = sf.read(p, always_2d=True); x = x.mean(1)
    if r != SR: x = resample_poly(x, SR, r)
    a = np.abs(x); k = int(np.argmax(a > a.max()*.03)); x = x[max(0, k-96):].copy(); x[:48] *= np.linspace(0, 1, 48); return x/a.max()
def pitch(x, guess):
    """refine around the name's note, octave-aware: returns the measured midi number"""
    s = x[int(.03*SR):int(.45*SR)]; s = s*np.hanning(len(s)); F = np.abs(np.fft.rfft(s, 1 << 18)); f = np.fft.rfftfreq(1 << 18, 1/SR); best = None
    for o in (-12, 0, 12):
        c = hz(guess+o); w = 0
        for h, g in ((1, 1), (2, .6), (3, .4)):
            m = (f > c*h*.945) & (f < c*h*1.058); w += g*F[m].max()
        m = (f > c*.945) & (f < c*1.058)
        if best is None or w*(1.0 if o else 1.15) > best[0]: best = (w*(1.0 if o else 1.15), 69+12*np.log2(f[m][F[m].argmax()]/440), o)
    return best[1], best[2]
class Inst:
    def __init__(s, pat, note=r"_([A-G]#?\d)_", vel=None, octave=None):
        s.z = []; g = []
        for p in sorted(glob.glob(pat)):
            m = re.search(note, os.path.basename(p))
            if not m or (vel and not re.search(vel, os.path.basename(p))): continue
            t, o = pitch(raw(p), midi(m[1])); g.append(o); s.z.append((midi(m[1]), t, p))
        # one octave convention per library folder; keep the measured cents, drop outliers
        s.o = octave if octave is not None else max(set(g), key=g.count); z = []
        for n, t, p in s.z:
            c = (t-n+6) % 12-6
            if abs(c) < .5: z.append((n+s.o+c, p))      # a string that far off is a bad take: use its neighbour
        s.z = z; assert z, pat; s.k = 0
    def __call__(s, m, d=1.5, rel=.08):
        near = min(abs(t-m) for t, _ in s.z); c = [q for q in s.z if abs(q[0]-m) < near+.5]; s.k += 1; t, p = c[s.k % len(c)]
        r = 2**((m-t)/12); x = raw(p)[:int((d+rel+.05)*SR*r)]; x = resample(x, max(8, int(len(x)/r)))
        e = np.ones(len(x)); a = int(d*SR); 
        if len(x) > a: e[a:] = np.exp(-np.arange(len(x)-a)/SR/(rel/3))
        x = x*e; f = min(400, len(x)//3); x[-f:] *= np.linspace(1, 0, f); return x
