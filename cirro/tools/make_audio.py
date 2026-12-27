"""Cirro v6 sound: surf-rock chase (160 BPM) + picture-locked SFX stem. Synthesised, deterministic, licence-free.
Usage: python3 tools/make_audio.py   (reads src/marks.json exported from the film)"""
import json, os, wave
import numpy as np
SR, B = 48000, 60 / 160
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

# ---- voices ------------------------------------------------------------------
def sweep(f0, f1, d, vib=0, vr=0, shape=2.0, harm=(1, .4, .2)):
    x = tt(d); f = f0 * (f1 / f0) ** (x / d) * (1 + vib * np.sin(2 * np.pi * vr * x)); ph = 2 * np.pi * np.cumsum(f) / SR
    return sum(a * np.sin(ph * (i + 1)) for i, a in enumerate(harm)) * np.minimum(1, x / .01) * (1 - x / d) ** (1 / shape)
def boing(f=130, d=.6): x = tt(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .6 * np.exp(-x * 5) * np.sin(2 * np.pi * 17 * x)) + 90 * x) / SR) * np.exp(-x * 6)
def squeak(d=.35): x = tt(d); return np.sign(np.sin(2 * np.pi * np.cumsum(900 + 500 * np.sin(np.pi * x / d) + 60 * np.sin(2 * np.pi * 41 * x)) / SR)) * np.sin(np.pi * x / d) * .5
def crash(d=1.3): x = tt(d); return band(rng.standard_normal(len(x)), 3000, 13000) * np.exp(-x * 4)
def snare(): x = tt(.2); return band(rng.standard_normal(len(x)), 1100, 8000) * np.exp(-x * 24) + .7 * np.sin(2 * np.pi * 196 * x) * np.exp(-x * 30)
def tom(f): x = tt(.28); return np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.exp(-x * 30))) / SR) * np.exp(-x * 13)
def gulp(k=0): x = tt(.16); return np.sin(2 * np.pi * np.cumsum((300 + 40 * k) * np.exp(-x * 9) + 80) / SR) * np.sin(np.pi * x / .16)
def chirp(a, b, d=.16): return sweep(a, b, d, .03, 30, 3, (1, .25, .5))
def gtr(n, d=.34, g=.9): y = pluck(n, d, g, .9965); return np.tanh(y * 2.2)
mu, fx = Bus(), Bus()
K, S, C = kick(), snare(), crash()
bt = lambda b: b * B
def beat(b0, b1, lead, chords, low=40, dens=1, lg=.3):
    """surf kit + picked lead in eighths + root/fifth bass"""
    for q in range(int((b1 - b0) * 2)):
        b = b0 + q / 2; t = bt(b); bar = int((b - b0) // 4) % len(chords); root, tri = chords[bar]
        i = q % 8
        if i in (0, 3, 4): mu.put(K, t, .55 * dens)
        if i in (2, 6): mu.put(S, t, .42 * dens)
        if i == 3 and dens >= 1: mu.put(S, t, .2)
        mu.put(shake(.05), t, .11 if q % 2 else .16, .4); mu.put(shake(.04), t + B / 4, .06, -.4)
        mu.put(pluck(low + root + (7 if i in (3, 7) else 0), .3, .25, .994), t, .5)
        n = lead[q % len(lead)]
        if n is not None:
            nn = n + root if n < 40 else n
            for h in range(2): mu.put(gtr(nn, .17), t + h * B / 4, lg * (1 if h == 0 else .62), .28)
        if i in (2, 6): [mu.put(gtr(low + 24 + root + z, .16, .6), t, .12, -.5) for z in tri]
# lonely room
for i in range(5): fx.put(knock(1700 if i % 2 else 1300, .03), .12 + i * .3, .1, -.4)
mu.put(pluck(52, 1.4, .25), .1, .3); mu.put(pluck(59, 1.2, .25), .5, .2); mu.put(pluck(58, 1.0, .25), .8, .18)
fx.put(sweep(420, 300, .42, .02, 6), .56, .1)
x = tt(.3); buzz = np.sign(np.sin(2 * np.pi * 150 * x)) * (np.sin(2 * np.pi * 14 * x) > -.3); fx.put(band(buzz, 100, 1600), M["ping"], .22, -.5); fx.put(bell(1900, .5), M["ping"], .16, -.5)
for i in range(12): fx.put(knock(520 + i * 60, .07), M["ping"] + .2 + i * .035, .24, -.6)
fx.put(chirp(700, 1500, .2), 1.29, .22, .2)
for i in range(6): mu.put(tom(90 + i * 22), 1.3125 + i * B / 4 , .24 + i * .05)
# chase
Em = [(0, (0, 3, 7)), (0, (0, 3, 7)), (5, (0, 3, 7)), (7, (0, 4, 7))]
la = [64, 67, 71, 70, 71, 76, 75, 71, 64, 67, 71, 72, 71, 67, 66, 63]
beat(5, 15, la, Em); mu.put(C, bt(5), .26); mu.put(C, bt(10), .2)
fx.put(thud(70, .4), M["bolt"] + .45, .8); [fx.put(knock(260 + i * 70, .1), M["bolt"] + .45 + i * .03, .34, .2) for i in range(6)]; fx.put(squeak(.2), M["bolt"], .1)
for a, d, h in M["hops"]: fx.put(sweep(260, 620, .22), a, .2); fx.put(thud(120), a + d, .3)
for i, a in enumerate(M["app"]): fx.put(sweep(1500, 300, .22), a - .22, .09, -.5 + i % 4 * .33); fx.put(thud(76 + i % 3 * 9, .22), a, .46, -.5 + i % 4 * .33)
for i in range(10): fx.put(knock(200 + (i * 71) % 160, .06), 2.6 + i * .3, .16, -.7)
# cliff: brakes, awkward silence, gulp
fx.put(squeak(.45), M["cliff"] + .02, .22, -.4)
for i in range(7): fx.put(knock(700 - i * 40, .04), M["cliff"] + .06 + i * (.07 + i * .008), .16, .2)
for i in range(3): fx.put(bell(3100, .1), 6.28 + i * .06, .05, .5)
fx.put(pluck(76, .5, .8), M["sign"], .3); fx.put(knock(420, .1), M["sign"] + .06, .3); fx.put(gulp(), 6.98, .4); fx.put(bell(2300, .7), 7.02, .06)
# fall and catch
fx.put(sweep(1700, 240, M["catch"] - M["fall"] - .04, .03, 9, 6, (1, .15)), M["fall"], .3); fx.put(sweep(900, 520, .8, .09, 13, 5, (1, .7, .5)), M["fall"] + .06, .16)
for i in range(6): mu.put(S, M["catch"] - (6 - i) * B / 4, .1 + i * .05)
fx.put(boing(120, .7), M["catch"], .6); fx.put(thud(60, .5), M["catch"], .9); fx.put(paper(.5, 500, 5000, .05, 7), M["catch"], .4); mu.put(C, M["catch"], .4)
for i, n in enumerate([57, 64, 69, 73, 76]): mu.put(gtr(n, 1.2), M["catch"], .22, -.5 + i * .25)
for i in range(9): fx.put(thud(110 + i * 6), M["catch"] + .33 + i * .035 + (.12 if i > 3 else 0), .3)
fx.put(chirp(620, 1200), M["catch"] + .5, .2, .4); fx.put(chirp(900, 1500), M["catch"] + .68, .2, .4)
A = [(0, (0, 4, 7)), (0, (0, 4, 7)), (5, (0, 4, 7)), (7, (0, 4, 7))]
lm = [69, 73, 76, 78, 76, 73, 71, 73, 69, 71, 73, 76, 81, 78, 76, 73]
beat(22, 28, lm, A, 45); fx.put(paper(.5, 600, 6000, .5, 8), M["vibe"] - .1, .5)
beat(28, 35, [None, None, 76, None, None, 73, None, None], A, 45, .55, .16)
for i, a in enumerate(M["says"]): fx.put(chirp(520 + i * 60, 900 + i * 90, .2), a + .02, .24, .5); fx.put(paper(.3, 700, 5000, .4, 20 + i), a + .1, .16)
for i, a in enumerate(M["eats"]): fx.put(gulp(i), a, .5, -.4); mu.put(pluck([69, 73, 76, 81, 85][i], .6, .8), a, .3, -.3)
x = tt(.26); fx.put(np.sin(2 * np.pi * np.cumsum(60 + 260 * x) / SR) * (x / .26), M["boom"] - .26, .4)
fx.put(thud(55, .6), M["boom"], 1.0); fx.put(paper(.8, 500, 7000, .05, 9), M["boom"], .55); mu.put(C, M["boom"], .4)
# the page: every hop is a note
beat(36, 57, lm, A, 45); mu.put(C, bt(36), .3); mu.put(C, 16.62, .28); mu.put(C, 19.66, .28)
up = [69, 73, 76, 78, 81, 85, 88, 90]
for i, (a, m) in enumerate(M["way"][1:-1]):
    fx.put(pluck(up[i % 8], .5, .9), a, .34, -.3 + (i % 3) * .3); fx.put(knock(300 + (i % 4) * 90, .07), a, .3)
    if m == "water": [fx.put(paper(.14, 1500, 9000, .1, 40 + j), a - .56 + j * .07, .26) for j in range(8)]
    if m == "surf": fx.put(paper(.6, 500, 7000, .5, 60), a - .5, .4)
    if m == "hot": fx.put(paper(.25, 4000, 14000, .05, 61 + i), a, .26); fx.put(chirp(900, 1500, .1), a + .03, .16)
    if m in ("spin", "dive"): fx.put(sweep(400, 1300, .3), a - .34, .14)
fx.put(paper(.35, 900, 7000, .6, 70), 13.75, .3)
# the tap
fx.put(sweep(500, 1500, .22), 21.62, .16); fx.put(sweep(1500, 300, .26), M["slam"] - .27, .2)
for i in range(8): mu.put(tom(80 + i * 16), bt(57) + i * B / 4, .3 + i * .05)
fx.put(thud(48, .8), M["slam"], 1.0); fx.put(knock(180, .2), M["slam"], .6); mu.put(C, M["slam"], .5)
for i in range(9): fx.put(knock(500 + i * 90, .07), M["slam"] + .13 + i * .035, .36, .1 - i * .1); fx.put(paper(.08, 900, 6000, .05, 80 + i), M["slam"] + .13 + i * .035, .3, .1 - i * .1)
fx.put(bell(1568, 1.0), M["slam"] + .12, .3, -.3); fx.put(bell(2093, 1.0), M["slam"] + .22, .26, -.3)
beat(59, 65, lm, A, 45, 1, .34); fx.put(boing(150, .5), M["launch"] - .04, .5); fx.put(sweep(200, 1100, .45), M["launch"], .24)
fx.put(thud(52, .6), M["ram"], .9); [fx.put(knock(400 + (i * 97) % 500, .08), M["ram"] + i * .02, .3, -.8 + i * .13) for i in range(13)]; mu.put(C, M["ram"], .4)
# rooftop: ukulele, half time
fx.put(paper(.5, 400, 3000, .4, 95), M["roof"] - .06, .3); fx.put(thud(90, .25), M["roof"] + .36, .4); fx.put(bell(2637, .9), M["roof"] + .7, .14); fx.put(bell(3136, .9), M["roof"] + 1.34, .1)
def strum(t, ns, g=.26, d=1.3): [mu.put(pluck(n, d, .5, .998), t + i * .022, g, -.3 + i * .18) for i, n in enumerate(ns)]
strum(M["roof"] + .38, [69, 73, 76, 81]); strum(M["roof"] + .94, [69, 73, 76, 81], .16, .7); strum(M["roof"] + 1.13, [69, 74, 78, 81], .22)
strum(M["logo"], [57, 64, 69, 73, 76, 81], .34, 1.6); mu.put(K, M["logo"], .45); [fx.put(thud(110 + i * 8), M["logo"] + .14 + i * .05, .32, -.4 + i * .15) for i in range(5)]
fx.put(chirp(800, 1500), M["logo"] + .5, .22, -.3); strum(M["logo"] + .62, [69, 73, 76, 81], .2, .8); strum(M["logo"] + .94, [66, 69, 74, 78], .22, .9); fx.put(bell(2349, .8), M["logo"] + 1.2, .16, .3)
strum(M["logo"] + 1.5, [57, 64, 69, 73, 76, 81], .3, 1.6); mu.put(pluck(33, 1.6, .2, .998), M["logo"] + 1.5, .4)

def verb(b, g):
    x = tt(.9); out = b.copy()
    for c in (0, 1):
        ir = band(np.random.default_rng(9 + c).standard_normal(len(x)), 350, 6500) * np.exp(-x * 7.5); ir /= np.sqrt(np.sum(ir ** 2)); n = 1 << int(np.ceil(np.log2(N + len(ir)))); out[:, c] += g * np.fft.irfft(np.fft.rfft(b[:, c], n) * np.fft.rfft(ir, n), n)[:N]
    return out
def save(name, b, peak, drive):
    b = verb(b, .14)[: int(SR * DUR)]; b = np.tanh(b * drive); f = int(SR * .7); b[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.3; b = b / np.max(np.abs(b)) * peak
    p = R + "/assets/music/" + name; w = wave.open(p, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b * 32767).astype(np.int16).tobytes()); w.close(); print(name, "rms dB", round(20 * np.log10(np.sqrt(np.mean(b ** 2))), 1))
save("cirro_v6_music.wav", mu.b, .8, 1.15); save("cirro_v6_sfx.wav", fx.b, .8, 1.2)
