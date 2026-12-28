"""WILT foley: leaves, stems, water, bubbles, soil. All synthesized. python3 tools/make_sfx.py -> assets/audio/sfx.wav"""
import numpy as np
from beatmap import *
R = np.random.default_rng(19)
n_ = lambda d: int(d * SR); T = lambda d: np.arange(n_(d)) / SR; nz = lambda d: R.standard_normal(n_(d)); HZ = lambda m: 440 * 2 ** ((m - 69) / 12)
norm = lambda x: x / (np.abs(x).max() + 1e-9)
env = lambda d, a, r: np.minimum(1, T(d) / a) * np.exp(-np.maximum(0, T(d) - a) / r)
sine = lambda f: np.sin(2 * np.pi * np.cumsum(f) / SR)


def lay(*p):
    y = np.zeros(max(n_(d) + len(s) for d, s, g in p))
    for d, s, g in p: y[n_(d):n_(d) + len(s)] += s * g
    return y


def rustle(d, rate=900, lo=1400, hi=7500, shape=lambda t: np.sin(np.pi * t)):    # dry leaves
    y = np.zeros(n_(d) + 900); t = np.linspace(0, 1, n_(d)); s = shape(t)
    for i in np.flatnonzero(R.random(n_(d)) < rate * s / SR): L = int(R.uniform(80, 700)); y[i:i + L] += R.standard_normal(L) * np.hanning(L) * R.exponential(.5)
    return norm(filt(y[:n_(d)], lo, hi))


def breeze(d, f0, f1):
    n = nz(d); t = np.linspace(0, 1, n_(d)); a = filt(n, f0 * .6, f0 * 1.6); c = filt(n, f1 * .6, f1 * 1.6); return norm((a * (1 - t) + c * t) * np.sin(np.pi * t) ** 1.5)


def tap(m, d=.22): f = HZ(m); t = T(d); return norm((np.sin(6.283 * f * t) * np.exp(-t / .05) + .35 * np.sin(6.283 * f * 3.9 * t) * np.exp(-t / .012)) * np.minimum(1, t / .002) + .12 * filt(nz(d), 800, 3500) * env(d, .001, .008))
def bubble(m, d=.13): t = T(d); return norm(sine(HZ(m) * (1 + .9 * (t / d) ** 1.4)) * env(d, .006, .035))
def plip(m, d=.3): t = T(d); return norm(sine(HZ(m) * (1 + 1.1 * np.exp(-((t - .05) / .022) ** 2) - .25 * t / d)) * env(d, .002, .055) + .1 * filt(nz(d), 2000, 7000) * env(d, .001, .01))
def bendy(m0, m1, d): t = np.linspace(0, 1, n_(d)); f = HZ(m0 + (m1 - m0) * t ** 1.3 + .5 * np.sin(2 * np.pi * 7 * T(d))); return norm((sine(f) + .3 * sine(f * 2) + .12 * sine(f * 3)) * np.sin(np.pi * t) ** .6)
def thud(f=80, d=.35): t = T(d); return norm(sine(f * (1 + 1.2 * np.exp(-t / .02))) * np.exp(-t / .08) + .25 * filt(nz(d), 150, 1800) * env(d, .001, .015))
def buzz(d=.34): t = T(d); on = (np.sin(2 * np.pi * 5.9 * t + .3) > -.2).astype(float); on = np.convolve(on, np.ones(300) / 300, "same"); return norm(filt(np.sign(np.sin(2 * np.pi * 148 * t)) * on, 100, 1100))


def water(d, body=700, shape=None, drops=60):       # a pour: soft body plus hundreds of tiny rising bubbles
    t = np.linspace(0, 1, n_(d)); s = np.sin(np.pi * t) ** .5 if shape is None else shape(t); y = np.zeros(n_(d) + 6000)
    for i in np.flatnonzero(R.random(n_(d)) < drops * s / SR): L = int(R.uniform(900, 4500)); k = np.arange(L) / SR; f = R.uniform(350, 1900); y[i:i + L] += np.sin(6.283 * (f * k + f * 6 * k * k)) * np.exp(-k / (L / SR / 5)) * R.exponential(.35)
    return norm(norm(y[:n_(d)]) + .5 * norm(filt(nz(d), 180, body * 3, 1)) * s)


C = []; at = lambda s, x, g, p=0.: C.append((s, x, g, p)); add = lambda n, x, g, p=0.: at(b(n), x, g, p)
SC = [67, 69, 71, 74, 76, 79, 81]
add(0, thud(95), .5); add(.05, rustle(.7), .22)
for i in range(6): at(.0 + i * .05, tap(SC[i % 7]), .16, -.4 + i * .16)
for i in range(4): at(b(.35) + i * .07, tap(SC[i] - 12), .3, -.5 + i * .33)
add(1.7, bubble(79), .16, .3); add(2.7, bubble(76), .16, -.3)
add(4.1, bendy(74, 55, 1.05), .2); add(4.2, rustle(1.1, 700), .26); add(5.1, breeze(.7, 900, 400), .12, -.3); add(6.35, tap(60), .28, -.4); add(6.35, rustle(.2, 1500), .2, -.4)
for i in range(9): at(b(5.65) + i * .035, tap(62 - i % 3), .1, -.5 + i * .12)
add(7.35, breeze(.6, 500, 260), .3); add(7.7, breeze(.5, 300, 900), .3); add(8.0, thud(120), .3)
for k, m in ((8.7, 76), (10, 74), (11.6, 71)): add(k, buzz(), .24); add(k, bubble(m, .16), .5, -.2); at(b(k) + .07, bubble(m + 5, .14), .4, -.2)
add(13.1, bubble(79, .16), .45, .25); at(b(13.1) + .08, bubble(86, .16), .45, .25)
add(13.9, breeze(.5, 400, 1000), .28, .4); add(14.3, breeze(.55, 700, 1700), .28); add(14.5, bendy(60, 64, .25), .1, .4)
add(14.85, water(1.55, 900), .5, .05); add(15.1, water(1.5, 420, lambda t: t ** .7 * np.minimum(1, (1 - t) * 9), 40), .6)
for i in range(8): at(b(15.4) + i * .19, plip(64 + SC[i % 7] % 12), .2, -.6 + i * .17)
add(16.9, breeze(.75, 200, 800), .4); at(b(17.4), norm(filt(nz(3.4), 40, 260)) * np.sin(np.pi * np.linspace(0, 1, n_(3.4))) ** .4, .28)
for i in range(22): at(b(17.6) + i * .11 + R.uniform(0, .06), bubble(int(R.uniform(60, 80)), .1), .13 * (1 - i / 34), R.uniform(-.8, .8))
for i in range(26): at(b(18.6) + i * .07 + R.uniform(0, .05), tap(int(R.uniform(48, 62)), .08), .12, R.uniform(-.7, .7))     # roots finding their way
add(18.7, rustle(1.7, 500, 300, 2600), .22)
for k, m in ((19.4, 55), (20, 59), (20.6, 62)): add(k, tap(m, .3), .42); add(k, thud(100), .22)
for i in range(6): add(20.3 + i * .6, bendy(66, 71, .13), .06, -.6 + i * .22)                                        # the worm, politely
add(23.3, breeze(1.1, 220, 1500), .5); add(24.05, rustle(.5, 1600), .34)
for i, (k, m) in enumerate(((25.1, 67), (26.3, 71), (27.5, 74))): add(k, breeze(.3, 500, 1300), .28); add(k, rustle(.45, 1200, 900, 6000), .3); at(b(k) + .13, tap(m, .3), .4); at(b(k) + .13, thud(130, .2), .2)
for i, k in enumerate((29.2, 29.45, 30.4, 30.65, 31.6, 31.85)): add(k, tap(SC[i] - 12, .25), .34, -.5 if i % 2 == 0 else .5); at(b(k) + .06, rustle(.25, 1300), .22, -.5 if i % 2 == 0 else .5); at(b(k) + .1, bubble(SC[i] + 5), .16, -.5 if i % 2 == 0 else .5)
for i, k in enumerate((33, 33.5)): add(k, thud(110), .3); [at(b(k) + j * .05, tap(SC[j % 7] - 12 + i * 5), .2, -.5 + j * .13) for j in range(6 + 3 * i)]
add(34.3, rustle(.8, 1500), .3); [at(b(34.3) + i * .045, plip(74 + i % 5 * 2, .2), .1, -.6 + i * .11) for i in range(11)]
add(36.1, breeze(.8, 260, 1300), .55); add(36.4, rustle(.6, 2200, 700, 6000), .3); add(37.5, thud(90), .36); add(37.6, rustle(.6), .22); add(37.75, bendy(67, 58, .6), .13)
add(38.2, bendy(88, 79, .42), .05); add(39, plip(79, .5), .8); at(b(39) + .05, plip(86, .4), .4, .2); [at(b(39) + .1 + i * .05, plip(80 + i * 2, .2), .13, R.uniform(-.7, .7)) for i in range(8)]
for i in range(4): at(b(39.05) + i * .07, bendy(55 + i * 3, 67 + i * 3, .22), .13, -.4 + i * .27)
for i in range(13): at(b(39.9) + i * .025, tap(SC[i % 7], .08), .1, -.5 + i * .08)
add(41, breeze(.35, 500, 1100), .26, -.4); at(b(41.35), thud(115), .4); at(b(41.35), tap(59), .4); add(42.85, bubble(74), .3); add(43.8, thud(105), .34); add(43.8, rustle(.4), .22)

out = np.zeros((N, 2))
for s, x, g, p in C:
    x = x.copy(); k = max(64, int(len(x) * .2)); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2; put(out, x, s, g, float(np.clip(p, -1, 1)))
out = np.tanh(filt(room(out, .4, .16, 21), 45) * .9) * .6
out[-int(.2 * SR):] *= np.linspace(1, 0, int(.2 * SR))[:, None]
write("sfx.wav", out); print(len(C), "cues, peak", round(np.abs(out).max(), 2))
