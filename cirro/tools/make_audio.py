"""Cirro v7 sound: blue-hour deep house with a fado-style twelve-string (120 BPM) + picture-locked SFX stem. Synthesised, deterministic, licence-free.
Usage: python3 tools/make_audio.py   (reads src/marks.json exported from the film)"""
import json, os, wave
import numpy as np
SR, B = 48000, 60 / 120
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

# ---- instruments ------------------------------------------------------------
mu, fx = Bus(), Bus()
def guitarra(n, d=1.1, b=.92): a = pluck(n, d, b, .9978); c = pluck(n + 12, d * .8, b, .997); m = min(len(a), len(c)); a = a.copy(); a[:m] += .42 * np.roll(c[:m], 260); return a
def pad(ns, d, a=.5):
    x = tt(d); y = sum(np.sin(2 * np.pi * hz(n) * (1 + k * .0021) * x + n + k) / (1 + .25 * i) for i, n in enumerate(ns) for k in (-1, 0, 1)); return y * np.minimum(1, x / a) * np.minimum(1, (d - x) / .5)
def sub(n, d): x = tt(d); return np.tanh(1.6 * np.sin(2 * np.pi * hz(n) * x)) * np.minimum(1, x / .012) * np.minimum(1, (d - x) / .05) * np.exp(-x * 1.2)
def hatc(d=.05): x = tt(d); return band(rng.standard_normal(len(x)), 7500, 15000) * np.exp(-x * 75)
def hato(): x = tt(.2); return band(rng.standard_normal(len(x)), 6500, 14000) * np.exp(-x * 19)
def clapd(): x = tt(.28); return band(rng.standard_normal(len(x)), 900, 4200) * (np.exp(-x * 21) * .6 + sum(np.exp(-np.abs(x - o) * 260) for o in (0, .012, .025)))
def blind(d=.16, sd=0):  # roller blind: a run of slat clicks
    y = np.zeros(int(SR * (d + .08))); n = 7
    for i in range(n): k = knock(700 + (sd * 37 + i * 61) % 500, .025); j = int(SR * d * i / n); y[j:j + len(k)] += k * (.5 + .5 * i / n)
    e = thud(150, .07); j = int(SR * d); y[j:j + len(e)] += e[: len(y) - j] * .9; return y
def air(d, lo=300, hi=3500, pk=.6, sd=1): return paper(d, lo, hi, pk, sd)
def drop_(f=70, d=1.0): x = tt(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .7 * np.exp(-x * 9))) / SR) * np.exp(-x * 4)
K, CL = kick(), clapd()
prog = [(38, [62, 65, 69, 72]), (34, [62, 65, 70, 74]), (41, [60, 65, 69, 72]), (36, [60, 64, 67, 74])]  # Dm7 · Bb · F · C
hook = [(0, 81), (.5, 77), (.75, 79), (1.5, 81), (2, 84), (2.5, 81), (3, 79), (3.5, 77), (4, 77), (4.5, 74), (4.75, 77), (5.5, 81), (6, 79), (6.5, 77), (7, 76), (7.5, 72)]
# I  cold: pulse, blinds
mu.put(pad([38, 50, 57, 62], 5.7, 1.2), 0, .2); mu.put(guitarra(74, 2), .1, .22, .2); mu.put(guitarra(69, 2), .9, .16, -.2)
for q in range(8, 23):
    t = q * B / 2; mu.put(sub(26 if q < 16 else 22, .2), t, .3); 
    if q % 2: mu.put(hatc(), t, .1, .3)
    if q >= 12 and q % 4 == 2: mu.put(clapd(), t, .16)
for i, t in enumerate(M["lit37"][1:]): fx.put(blind(.09, i), t, .22 if i < 8 else .15, (i * 7 % 11 - 5) / 6)
fx.put(air(1.9, 200, 2600, .8, 2), .1, .3); fx.put(drop_(60, .8), M["text1"] - .1, .5)
for i in range(4): fx.put(blind(.13, 20 + i), M["text1"] - .1 + i * .06, .24, -.6 + i * .4)
fx.put(air(.3, 600, 6000, .5, 3), M["text2"] - .02, .2)
for i in range(14): fx.put(blind(.08, 40 + i), M["twelve"] + i * .022, .2, (i * 5 % 9 - 4) / 5)
for i in range(12): fx.put(knock(500 + i % 4 * 120, .06), M["twelve"] + .28 + i * .012, .14, (i % 6 - 2.5) / 3)
for i, t in enumerate(M["closes"]): fx.put(blind(.07, 60 + i), t - .1, .3, (i % 6 - 2.5) / 3); fx.put(thud(120 - i * 4, .12), t, .3)
fx.put(thud(55, .7), M["closes"][-1] + .02, .7)
# II  silence, then light
mu.put(pluck(50, 2.2, .3, .999), M["zero"] + .1, .26); fx.put(bell(2794, 1.4), M["lit"], .12); mu.put(guitarra(81, 2.4), M["lit"], .34); mu.put(guitarra(86, 2.2), M["lit"] + .25, .28, .3); fx.put(air(.5, 500, 7000, .85, 5), M["lit"] - .02, .26)
# III  the groove, 8.0 -> 21.25
for bar in range(4, 11):
    t0 = bar * 2.0; root, ch = prog[bar % 4]
    mu.put(pad(ch + [root + 12], 2.15, .12), t0, .2)
    for q in range(4):
        t = t0 + q * B
        if t >= 21.7: break
        quiet = 21.2 < t; calm = 10.5 <= t < 13.5
        if not quiet: mu.put(K, t, .66 if not calm else .5)
        if q % 2 and not quiet: mu.put(CL, t, .27, .08)
        mu.put(hato(), t + B / 2, .13, .3)
        for h in range(4): mu.put(hatc(), t + h * B / 4 + (.012 if h % 2 else 0), .075 if h % 2 else .045, -.3)
        for o, iv in ((.5, 0), (.75, 12 if q == 3 else 0)): mu.put(sub(root - 12 + iv, .22), t + o * B, .52)
        if not calm:
            for i, n in enumerate(ch): mu.put(pluck(n, .3, .6, .99), t + B * .5 + i * .004, .07, .5)
    h0 = 8 * ((bar // 2) % 1)
    for o, n in hook:
        b = o + bar * 4
        if bar % 2 == 0 and b * B < 21.2: mu.put(guitarra(n - (12 if 10.5 <= b * B < 13.4 else 0), .9), b * B, .3 if b * B >= 13.4 else .22, -.18 + (n % 5) * .1)
fx.put(drop_(48, 1.2), M["word"] + .05, .7); fx.put(air(.62, 400, 4500, .4, 6), M["word"], .22)
fx.put(air(.72, 200, 5200, .85, 7), M["dive"], .42); fx.put(drop_(55, .7), M["vibe"] + .1, .4)
t0, cps, n = M["typed"]
for i in range(n): fx.put(knock(1300 + (i * 53) % 420, .02), t0 + i / cps, .07, -.3)
for i, t in enumerate(M["keys"]): fx.put(air(.22, 500, 5000, .3, 70 + i), t, .18, .4 - i * .15); fx.put(thud(130 + i * 12, .1), t + .14, .26); mu.put(guitarra([74, 77, 79, 81, 84, 86][i], .9), t + .06, .22, .5 - i * .2)
fx.put(paper(.2, 2500, 9000, .5, 80), t0 + n / cps + .02, .14); fx.put(knock(900, .05), M["send"], .34); fx.put(air(.68, 200, 6000, .9, 8), M["send"] + .1, .5)
# one breath per photograph
for i, t in enumerate(M["beats"]):
    fx.put(drop_(62, .35), t, .34)
    if i < len(M["beats"]) - 1: fx.put(air(.44, 260, 4200 + i * 250, .68, 90 + i), t + .06, .3, (-1) ** i * .35)
fx.put(blind(.1, 3), M["beats"][0] + .02, .3); fx.put(bell(1175, .5), M["beats"][1], .08); fx.put(bell(2350, .5), M["beats"][4] - .3, .08); fx.put(air(.6, 200, 1500, .4, 120), M["beats"][5], .24); fx.put(air(.5, 4000, 12000, .2, 121), M["beats"][7], .14)
fx.put(air(.5, 250, 3000, .7, 9), M["tap"] - .14, .34)
for i in range(3): fx.put(thud(120, .1), M["tap"] + .3 + i * .09, .28, -.1 + i * .4)
fx.put(knock(700, .05), M["click"], .5); fx.put(thud(80, .25), M["click"], .5)
for i, n in enumerate([77, 81, 86]): mu.put(guitarra(n, 1.3), M["click"] + .12 + i * .11, .34, -.1 + i * .4); fx.put(blind(.09, i), M["click"] + .1 + i * .11, .2, i * .4)
# IV  tram 28
x = tt(1.9); rum = band(rng.standard_normal(len(x)), 40, 420) * np.exp(-((x - .86) / .36) ** 2) * (1 + .35 * np.sign(np.sin(2 * np.pi * 11 * x))) + .25 * band(rng.standard_normal(len(x)), 1500, 5000) * np.exp(-((x - .86) / .24) ** 2)
fx.put(rum, M["tram"] - .48, .8)
for d in (0, .16): fx.put(bell(1320, .8), M["tram"] - .2 + d, .26, .6)
fx.put(drop_(46, 1.1), M["less"], .5)
# V  home: one guitar, one window
for bt, ns in [(M["tram"] + .72, [50, 57, 65, 69, 74]), (M["one"] + .05, [46, 58, 65, 70, 74]), (M["logo"] + .15, [41, 53, 60, 69, 77, 81])]:
    for i, n in enumerate(ns): mu.put(guitarra(n, 2.6, .7), bt + i * .035, .34, -.4 + i * .18)
    mu.put(pad([ns[0], ns[1], ns[2], ns[3]], 2.2, .3), bt, .2); mu.put(sub(ns[0] - 12, 1.3), bt, .4)
for i in range(10): mu.put(guitarra(81, .4), M["tram"] + 1.0 + i * .058, .1 + .012 * i, .3)
for o, n in [(.55, 77), (.8, 81), (1.05, 84), (1.55, 81)]: mu.put(guitarra(n, 1.6), M["one"] + o, .22, .3)
fx.put(air(1.35, 200, 2800, .55, 11), M["pull"], .36); [fx.put(knock(300 + i * 80, .1), M["pull"] + .62 + i * .1, .34, .5) for i in range(2)]; fx.put(thud(70, .4), M["pull"] + 1.3, .3)

def verb(b, g):
    x = tt(1.9); out = b.copy()
    for c in (0, 1):
        ir = band(np.random.default_rng(9 + c).standard_normal(len(x)), 350, 6500) * np.exp(-x * 3.3); ir /= np.sqrt(np.sum(ir ** 2)); n = 1 << int(np.ceil(np.log2(N + len(ir)))); out[:, c] += g * np.fft.irfft(np.fft.rfft(b[:, c], n) * np.fft.rfft(ir, n), n)[:N]
    return out
def save(name, b, peak, drive):
    b = verb(b, .14)[: int(SR * DUR)]; b = np.tanh(b * drive); f = int(SR * .7); b[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.3; b = b / np.max(np.abs(b)) * peak
    p = R + "/assets/music/" + name; w = wave.open(p, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b * 32767).astype(np.int16).tobytes()); w.close(); print(name, "rms dB", round(20 * np.log10(np.sqrt(np.mean(b ** 2))), 1))
save("cirro_v7_music.wav", mu.b, .8, 1.1); save("cirro_v7_sfx.wav", fx.b, .8, 1.15)
