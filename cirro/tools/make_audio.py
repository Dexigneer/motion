"""Cirro v5 sound: plucked-string groove (128 BPM) + picture-locked SFX stem. Synthesised, deterministic, licence-free.
Usage: python3 tools/make_audio.py   (reads src/marks.json exported from the film)"""
import json, os, wave
import numpy as np
SR, B = 48000, 60 / 128
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
M = json.load(open(R + "/src/marks.json")); DUR = M["END"]; N = int(SR * (DUR + 2.5))
rng = np.random.default_rng(5)
tt = lambda d: np.arange(int(SR * d)) / SR
hz = lambda n: 440 * 2 ** ((n - 69) / 12)

def band(s, lo, hi):
    f = np.fft.rfft(s); q = np.fft.rfftfreq(len(s), 1 / SR)
    g = 1 / (1 + (lo / np.maximum(q, 1)) ** 6) / (1 + (q / hi) ** 6)
    return np.fft.irfft(f * g, len(s))

_ks = {}
def pluck(n, d=0.9, bright=0.5, damp=0.996, mute=False):
    """Karplus–Strong string"""
    k = (n, d, bright, damp, mute)
    if k in _ks: return _ks[k]
    P = SR / hz(n); Pi = int(P); L = int(SR * d)
    ex = rng.uniform(-1, 1, Pi + 1)
    for _ in range(int(1 + (1 - bright) * 6)): ex = (ex + np.roll(ex, 1)) / 2
    pos = max(1, int(Pi * 0.18)); ex = ex - np.roll(ex, pos); ex -= ex.mean()
    y = np.zeros(L + Pi + 2); y[:Pi + 1] = ex
    g = 0.93 if mute else damp
    for i in range(Pi + 1, len(y), Pi):
        j = min(len(y), i + Pi); a = y[i - Pi:j - Pi]; b = y[i - Pi - 1:j - Pi - 1]
        y[i:j] = g * (0.5 * a + 0.5 * b)
    y = y[:L]; y /= np.max(np.abs(y)) + 1e-9
    x = np.arange(L) / SR; y *= np.minimum(1, (d - x) / 0.04)
    # small wooden body
    y = y + 0.5 * band(y, 180, 420) + 0.25 * band(y, 800, 1500)
    # integer-period detune correction by resampling
    ratio = P / (Pi + 0.5); idx = np.arange(int(L * min(1, 1 / ratio) - 2)) * (1 / ratio); y = np.interp(np.clip(idx, 0, L - 1), np.arange(L), y)
    _ks[k] = y; return y

def kick():
    x = tt(0.3); return np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(50 + 95 * np.exp(-x * 34)) / SR) * np.exp(-x * 11)) + band(rng.standard_normal(len(x)), 1500, 5000) * np.exp(-x * 260) * 0.15
def snapf():
    x = tt(0.22); return (band(rng.standard_normal(len(x)), 1500, 3800) * (np.exp(-x * 85) + 0.35 * np.exp(-np.abs(x - 0.012) * 260)) + 0.35 * np.sin(2 * np.pi * 1900 * x) * np.exp(-x * 130))
def shake(d=0.07):
    x = tt(d); return band(rng.standard_normal(len(x)), 5500, 12500) * np.sin(np.pi * np.clip(x / d, 0, 1)) ** 2
def knock(f=420, d=0.09):
    x = tt(d); return np.sin(2 * np.pi * f * x) * np.exp(-x * 60) + 0.5 * np.sin(2 * np.pi * f * 2.7 * x) * np.exp(-x * 95)
def paper(d, lo=900, hi=7000, a=0.35, seed=0):
    r = np.random.default_rng(seed); x = tt(d); s = band(r.standard_normal(len(x)), lo, hi); k = np.interp(x, np.linspace(0, d, 26), r.uniform(0.35, 1, 26)); u = x / d
    return s * k * np.where(u < a, u / a, (1 - u) / (1 - a)) ** 1.6
def thud(f=95, d=0.16):
    x = tt(d); return np.sin(2 * np.pi * np.cumsum(f + 70 * np.exp(-x * 60)) / SR) * np.exp(-x * 30) + band(rng.standard_normal(len(x)), 500, 3500) * np.exp(-x * 90) * 0.8
def bell(f=1480, d=1.0):
    x = tt(d); return sum(a * np.sin(2 * np.pi * f * r * x) * np.exp(-x * k) for r, a, k in [(1, 1, 5), (2.01, .5, 8), (2.74, .35, 11), (4.1, .2, 18)])

class Bus:
    def __init__(s): s.b = np.zeros((N, 2))
    def put(s, y, t, g=1.0, pan=0.0):
        i = int(t * SR); 
        if i < 0 or i >= N: return
        y = y[: N - i]; y = y / (np.max(np.abs(y)) + 1e-9) * g; a = (pan + 1) * np.pi / 4
        s.b[i:i + len(y), 0] += y * np.cos(a) * 1.3; s.b[i:i + len(y), 1] += y * np.sin(a) * 1.3
mu, fx = Bus(), Bus()

# ---- groove -----------------------------------------------------------------
prog = [(41, [60, 65, 69, 72]), (45, [60, 64, 69, 76]), (46, [62, 65, 70, 74]), (48, [60, 64, 67, 74])]  # F · Am · Bb · C(add9)
K, S = kick(), snapf()
hook = [(0, 3), (.75, 2), (1.5, 1), (2, 3), (2.75, 0), (3.25, 2), (3.5, 1)]
for bar in range(14):
    t0 = bar * 4 * B; root, ch = prog[bar % 4]
    if bar < 12:
        for o, i in hook:
            b = bar * 4 + o
            if b >= 48 or (9.5 < b < 12): continue
            g = 0.2 if b < 4 else 0.3 if b < 12 else 0.36
            mu.put(pluck(ch[i] + (12 if b >= 24 and i == 3 else 0), 1.0, 0.45 if b < 12 else 0.7), t0 + o * B, g, -0.35 + 0.23 * i)
            if b >= 32 and o in (0, 1.5, 2.75): mu.put(pluck(ch[(i + 2) % 4] + 12, .7, .8), t0 + (o + .25) * B, 0.15, 0.55)
    for q in range(4):
        b = bar * 4 + q; t = b * B
        if b >= 48: break
        full = b >= 12
        if b >= 4 and not 9 <= b < 12: mu.put(K, t if full else t, 0.62 if full else 0.4 if q % 2 == 0 else 0.0001)
        if (full or 4 <= b < 9) and q % 2 == 1: mu.put(S, t, 0.34 if full else 0.24, 0.12); 
        if full and q % 2 == 1: mu.put(S, t + 0.013, 0.16, -0.3)
        for h in range(4 if full else 2):
            if b >= 2 and not 9.5 <= b < 12: mu.put(shake(), t + h * B / (4 if full else 2) + (0.012 if h % 2 else 0), (0.10 if h % 2 else 0.055) * (1 if full else .8), 0.4)
        if full:
            pat = {0: [(0, 0)], 1: [(.5, 7)], 2: [(0, 0), (.75, 12)], 3: [(.5, 7), (.75, 10 if bar % 4 == 3 else 5)]}[q]
            for o, iv in pat: mu.put(pluck(root - 12 + iv, 0.55, 0.12, 0.992), t + o * B, 0.5)
        elif 4 <= b < 9 and q % 2 == 0: mu.put(pluck(root - 12, .6, .1, .992), t, 0.36)
for i, n in enumerate([41, 53, 60, 65, 69, 72, 77, 81]): mu.put(pluck(n, 2.6, 0.6, 0.9985), M["T10"] + 0.28 + i * 0.045, 0.34, -0.5 + i * 0.14)
mu.put(K, M["T10"], .5)

# ---- picture-locked sounds ----------------------------------------------------
pent = [53, 55, 57, 60, 62]
sc = lambda i: pent[i % 5] + 12 * (i // 5)
for k, t in enumerate(M["tabs"]): fx.put(pluck(sc(k // 2) , .22, .7, mute=True), t + .02, .26 if k < 8 else .17, ((k * 5) % 7 - 3) / 5); 
fx.put(paper(.42, 600, 5200, .6, 1), M["T2"] - .06, .4)
for i in range(12): fx.put(knock(520 + (i % 4) * 70), M["T2"] + .5 + i * .03, .16, -.7 + i * .125)
x = tt(.26); fx.put(np.sin(2 * np.pi * np.cumsum(190 - 260 * x) / SR) * np.sin(np.pi * x / .26), M["FL"] - .24, .14)
x = tt(.8); fx.put(np.tanh(2 * np.sin(2 * np.pi * np.cumsum(110 * (1 + .09 * np.sin(2 * np.pi * 34 / 6.28 * x) * np.exp(-x * 6))) / SR + .6 * np.sin(2 * np.pi * 220 * x))) * np.exp(-x * 5.5), M["FL"], .34)
fx.put(paper(.35, 1200, 8000, .2, 2), M["FL"], .22)
for key, base, g in [("plan", 60, .26), ("meetIn", 65, .3), ("meetOut", 72, .22), ("cirr", 65, .34)]:
    for i, t in enumerate(M[key]): fx.put(pluck(base + [0, 4, 7, 12, 16][i % 5] * (1 if key != "meetOut" else -1), .9, .75), t, g, -.5 + i * .25)
fx.put(paper(.5, 500, 6000, .72, 3), M["A2"] - .1, .45); fx.put(thud(70, .35), M["DROP"], .6); fx.put(pluck(77, 1.2, .8), M["A3"] + .45, .3)
fx.put(paper(.5, 500, 4500, .5, 4), M["T5"] - .25, .3)
t0, cps, n = M["typ"]
for i in range(n):
    if i % 1 == 0: fx.put(knock(900 + (i * 37) % 260, .03), t0 + i / cps, .09 + (i * 7 % 5) * .012, .1)
for i, c in enumerate([6, 16, 22, 27, 39]): fx.put(pluck([65, 69, 72, 77, 58][i], .5, .8), t0 + c / cps, .3, -.6 + i * .3); fx.put(knock(700, .06), t0 + c / cps, .14)
for i in range(3): fx.put(paper(.13, 1500, 9000, .2, 10 + i), M["FOLD"] + i * .11, .36)
fx.put(paper(1.5, 500, 3600, .35, 20), M["FLY"], .34)
for i, t in enumerate(M["slap"]): fx.put(thud(100 + i * 5), t + .03, .3 if i < 12 else .5, -.6 + (i % 6) * .24); fx.put(paper(.07, 1500, 8000, .1, 30 + i), t + .02, .16)
fx.put(thud(120), M["HEART"] + .1, .34); fx.put(pluck(77, .8, .8), M["HEART"] + .08, .34); fx.put(pluck(81, .8, .8), M["HEART"] + .2, .3)
fx.put(paper(.55, 700, 7000, .3, 50), M["T7"] - .08, .42)
for i in range(3): fx.put(paper(.12, 900, 8000, .15, 60 + i), M["T7"] + .2 + i * .14, .38, -.5 + i * .5); fx.put(paper(.1, 900, 8000, .15, 70 + i), M["T8"] - .22 + i * .09, .32, .5 - i * .5)
for i, n in enumerate([65, 69, 72]): fx.put(pluck(n, .8, .8), M["T7"] + .5 + .95 * [.38, .52, .68][i], .28, -.5 + i * .5)
fx.put(paper(.16, 700, 7000, .2, 80), M["T8"] + .16, .36)
for i in range(9): fx.put(knock(1100 + i * 60, .03), M["T8"] + .42 + i * .05, .09)
fx.put(knock(240, .08), M["TAP"], .5); fx.put(knock(1500, .03), M["TAP"], .2); fx.put(thud(85, .25), M["TAP"] + .22, .6); fx.put(pluck(72, .9, .8), M["TAP"] + .24, .3); fx.put(pluck(76, .9, .8), M["TAP"] + .42, .3); fx.put(pluck(79, .9, .8), M["TAP"] + .5, .26)
fx.put(paper(.45, 400, 3000, .6, 90), M["OFF"], .28); fx.put(thud(80, .3), M["LAND"], .5); fx.put(pluck(53, 1.1, .5), M["LAND"], .5, .5)
for d in (.0, .17): fx.put(bell(1568, .9), M["RUN"] - .16 + d, .2, -.5)
for i in range(13): fx.put(knock(330 + (i * 53) % 200, .07), M["RUN"] + .1 + i * .045, .17, -.6 + i * .09)
for i in range(16): fx.put(thud(140, .05), M["RUN"] + .3 + i * .117 + (.035 if i % 2 else 0), .1, .4)
fx.put(paper(.5, 400, 3200, .4, 95), M["OUT"], .3)
for i, t in enumerate(M["end"]): fx.put(pluck(65 + [0, 4, 7, 12][i], 1.6, .8, .998), t, .34, -.5 + i * .3)

def verb(b, g):
    x = tt(.9); out = b.copy()
    for c in (0, 1):
        ir = band(np.random.default_rng(9 + c).standard_normal(len(x)), 350, 6500) * np.exp(-x * 7.5); ir /= np.sqrt(np.sum(ir ** 2)); n = 1 << int(np.ceil(np.log2(N + len(ir)))); out[:, c] += g * np.fft.irfft(np.fft.rfft(b[:, c], n) * np.fft.rfft(ir, n), n)[:N]
    return out
def save(name, b, peak, drive):
    b = verb(b, .14)[: int(SR * DUR)]; b = np.tanh(b * drive); f = int(SR * .7); b[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.3; b = b / np.max(np.abs(b)) * peak
    p = R + "/assets/music/" + name; w = wave.open(p, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b * 32767).astype(np.int16).tobytes()); w.close(); print(name, "rms dB", round(20 * np.log10(np.sqrt(np.mean(b ** 2))), 1))
save("cirro_v5_music.wav", mu.b, .8, 1.25); save("cirro_v5_sfx.wav", fx.b, .8, 1.2)
