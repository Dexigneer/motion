"""FLINT foley. Every effect is built from what is on screen: paper, wood, stone, steel, line, flame.
Tuned hits sit in the key of the music (E minor). python3 tools/make_sfx.py -> assets/audio/sfx.wav"""
import json
import numpy as np
from beatmap import *
R = np.random.default_rng(77)
n_ = lambda d: int(d * SR)
T = lambda d: np.arange(n_(d)) / SR
nz = lambda d: R.standard_normal(n_(d))
HZ = lambda m: 440 * 2 ** ((m - 69) / 12)
norm = lambda x, p=1.0: x / (np.abs(x).max() + 1e-9) * p


def ad(d, a, r):                       # attack / exponential release
    t = T(d); return np.minimum(1, t / a) * np.exp(-np.maximum(0, t - a) / r)


def lay(*parts):                       # (delay, sig, gain)
    n = max(n_(d) + len(s) for d, s, g in parts); y = np.zeros(n)
    for d, s, g in parts: y[n_(d):n_(d) + len(s)] += s * g
    return y


def modal(d, modes, strike=.0015):     # a struck body: [(hz, amp, decay s)]
    t = T(d); y = sum(a * np.sin(2 * np.pi * f * (1 + R.normal(0, .002)) * t + R.uniform(0, .5)) * np.exp(-t / tau) for f, a, tau in modes)
    return y * np.minimum(1, t / strike)


def moving(src, f, q=2.0):             # noise through a gliding resonance (state-variable filter)
    f = np.broadcast_to(f, len(src)); lo = bd = 0.; out = np.empty(len(src)); k = 2 * np.sin(np.pi * np.minimum(f, 9000) / SR); d = 1 / q
    for i, x in enumerate(src):
        lo += k[i] * bd; hi = x - lo - d * bd; bd += k[i] * hi; out[i] = bd
    return out


def air(d, f0, f1, peak=.6, q=1.3, f2=None):   # a body of air moving past
    t = np.linspace(0, 1, n_(d)); f = f0 * (f1 / f0) ** np.minimum(1, t / peak); 
    if f2: f = np.where(t > peak, f1 * (f2 / f1) ** ((t - peak) / (1 - peak)), f)
    e = np.where(t < peak, (t / peak) ** 2.2, ((1 - t) / (1 - peak)) ** 1.6)
    return norm(moving(nz(d), f, q) * e)


def paper(d, rate, lo=900, hi=9000, shape=None):   # crumple: thousands of tiny folds letting go
    y = np.zeros(n_(d) + 400); t = np.linspace(0, 1, n_(d)); s = np.ones_like(t) if shape is None else shape(t)
    for i in np.flatnonzero(R.random(n_(d)) < rate * s / SR):
        L = int(R.uniform(20, 240)); y[i:i + L] += R.standard_normal(L) * np.exp(-np.arange(L) / (L / 4)) * R.exponential(.5) * s[min(i, len(s) - 1)]
    return norm(filt(y[:n_(d)], lo, hi))


def crackle(d, rate, shape=None):      # fire: sparse, sharp, uneven
    y = np.zeros(n_(d) + 2000); t = np.linspace(0, 1, n_(d)); s = np.ones_like(t) if shape is None else shape(t)
    for i in np.flatnonzero(R.random(n_(d)) < rate * s / SR):
        L = int(R.uniform(60, 900)); f = R.uniform(900, 5200); k = np.arange(L)
        y[i:i + L] += np.sin(2 * np.pi * f * k / SR) * np.exp(-k / (L / 6)) * R.exponential(.4) + R.standard_normal(L) * np.exp(-k / 25) * .4
    return norm(filt(y[:n_(d)], 500, 9000))


# ── materials ──────────────────────────────────────────────────────────────
def wood(m, d=.3, hard=1.0):           # a tuned block of wood, one per letter
    f = HZ(m); return norm(modal(d, [(f, 1, .07), (f * 2.76, .45 * hard, .028), (f * 5.4, .2 * hard, .011)]) + filt(nz(d), 900, 5000) * ad(d, .0008, .006) * .35 * hard)


def card(size=1.0):                    # a stiff card slapped on a table
    d = .22; return norm(lay((0, filt(nz(d), 350 / size, 5200) * ad(d, .001, .016), 1), (0, modal(d, [(170 / size, 1, .03), (410 / size, .5, .016)]), .8), (.018, paper(.12, 900, 1200, 8000, lambda t: (1 - t) ** 3), .22)))


def slab(f=62, d=.75):                 # a heavy sheet of wood dropped flat
    t = T(d); sub = np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * np.exp(-t / .022))) / SR) * np.exp(-t / .16)
    return norm(lay((0, sub, 1), (0, modal(d, [(148, .6, .07), (233, .45, .05), (391, .35, .035), (640, .22, .02)]), .8), (0, filt(nz(d), 200, 4200) * ad(d, .001, .022), .75), (.03, paper(.35, 1200, 700, 6000, lambda t: (1 - t) ** 2.5), .2)))


def stone(big=False, tilt=1.0):        # two flints: glassy, very short, with a scrape
    ms = [(1840, 1, .017), (2710, .8, .013), (3960, .7, .010), (5230, .5, .008), (7120, .35, .005)]
    y = lay((0, modal(.2, [(f * tilt, a, tau * (2.1 if big else 1)) for f, a, tau in ms], .0004), 1), (0, filt(nz(.2), 1500, 9000) * ad(.2, .0004, .006), .9), (.004, paper(.13, 5200, 2500, 11000, lambda t: (1 - t) ** 1.6), .4), (0, modal(.2, [(310, 1, .02), (520, .6, .014)]), .55))
    return norm(y)


def snip(up=1.0):                      # steel sliding on steel, then the bite
    d = .15; t = np.linspace(0, 1, n_(d)); sl = moving(nz(d), 3400 * up * 2 ** (1.1 * t), 5) * t ** 1.5 * (.75 + .25 * np.sin(2 * np.pi * 95 * T(d)))
    return norm(lay((0, norm(sl), .5), (d - .012, modal(.16, [(3170 * up, 1, .018), (4890 * up, .7, .013), (7430 * up, .5, .009)], .0004) + filt(nz(.16), 2000, 9000) * ad(.16, .0005, .007) * 1.5, .8), (d - .01, paper(.13, 5000, 1500, 8000, lambda t: 1 - t), .5)))


def tear(d=.4):                        # a sheet ripped end to end
    t = np.linspace(0, 1, n_(d)); g = (R.random(n_(d)) < .035 + .05 * t) * R.standard_normal(n_(d)); return norm(filt(np.convolve(g, np.exp(-np.arange(60) / 12), "same"), 1100, 8500) * np.sin(np.pi * t) ** .5 * (.6 + .4 * t))


def gulp(m, d=.17):                    # a wet little swallow, on pitch
    t = T(d); f = HZ(m) * (.62 + .75 * np.exp(-((t - .035) / .03) ** 2) + .35 * t / d); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * ad(d, .006, .035) + .16 * filt(nz(d), 600, 2600) * ad(d, .002, .012))


def pop(m, d=.12):                     # finger out of the cheek
    t = T(d); f = HZ(m) * (.55 + 1.1 * np.minimum(1, t / .028)); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * ad(d, .002, .02) + .5 * filt(nz(d), 700, 3500) * ad(d, .0005, .004))


def string(m, d=.8, damp=.994, bright=.5):   # plucked fishing line (Karplus-Strong)
    p = int(SR / HZ(m)); buf = filt(R.standard_normal(p), None, 7000); out = np.empty(n_(d)); last = 0
    for i in range(len(out)):
        v = buf[i % p]; out[i] = v; buf[i % p] = damp * (bright * v + (1 - bright) * last); last = v
    return norm(out)


def ratchet(d, r0, r1):                # reel clicks; rate glides r0 -> r1 per second
    parts = []; t = 0
    while t < d:
        parts.append((t, modal(.03, [(2300 * R.uniform(.96, 1.04), 1, .004), (4100, .6, .003), (980, .5, .006)], .0004), R.uniform(.7, 1))); t += 1 / (r0 + (r1 - r0) * t / d)
    return norm(lay(*parts))


def flame(d, up=.12, f=900):           # whoomph: a soft lung of fire
    t = T(d); e = np.minimum(1, t / up) ** 1.5 * np.exp(-np.maximum(0, t - up) / (d * .28)); flut = 1 + .45 * filt(nz(d), None, 16) * 40
    return norm(lay((0, filt(nz(d), 60, f) * e * np.clip(flut, .2, 2), 1), (0, crackle(d, 45, lambda q: np.interp(q, [0, .15, 1], [0, 1, .3])), .32), (0, filt(nz(d), 1200, 5000) * e ** 2, .18)))


def bell(d=1.5):                       # the dinner triangle
    return norm(modal(d, [(2637, 1, .5), (5210, .55, .32), (7890, .4, .2), (3720, .25, .3), (11200, .2, .09)], .0006))


def match():                           # head dragged along the box: three quick grabs, then it catches
    d = .34; t = np.linspace(0, 1, n_(d)); grab = .35 + .65 * np.clip(np.sin(2 * np.pi * (2.6 * t + .1)), 0, 1)
    return norm(moving(nz(d), 2600 * 2 ** (1.2 * t), 1.6) * grab * (.4 + .6 * t) + .7 * paper(d, 9000, 2500, 11000))


# ── cue sheet: (film beat, sound, gain, pan) ───────────────────────────────
E = [64, 67, 69, 71, 74, 76, 79]       # E minor pentatonic
C = []
add = lambda beat, s, g=.5, p=0.: C.append((b(beat), s, g, p))
at = lambda sec, s, g=.5, p=0.: C.append((sec, s, g, p))
# 1 · 400 CLIPS / 0 REELS
for i in range(3): at(.03 + i * .085, slab(80 - i * 6, .4), .42, -.5 + i * .5)
for i in range(5): at(.17 + i * .045, wood(E[i] - 12, .2, .6), .24, -.6 + i * .3)
add(1.35, paper(.75, 1500, 900, 8000, lambda t: np.sin(np.pi * t)), .16)
for i, c in enumerate([1, 6, 3, 9, 0, 5, 7, 2, 10, 4, 8, 11]): at(b(1.55) + i * .083, card(1 + .06 * (i % 4)), .34 + .02 * i, -.75 + c * .136)
add(3.62, air(.26, 500, 1900, .85), .3); at(b(4) + .06, slab(52, .9), .68, -.25); add(4.12, paper(.5, 2600, 800, 7000, lambda t: (1 - t) ** 1.5), .3, .1)
for i in range(5): at(b(4.36) + i * .032, card(.7), .24, 0 + i * .17)
add(5.5, wood(52, .3), .3, -.4)
add(6.5, air(.85, 160, 1500, .8, 1.1, 500), .5); add(7.0, paper(.5, 1800, 1500, 9000, lambda t: np.sin(np.pi * t) ** 2), .16)
# 2 · STILL CUTTING?
for i in range(5): at(b(9.22) + i * b(.35), snip(.92 + .04 * i), .5 + .03 * i, -.7 + i * .33)
add(9.5, tear(.7), .16, .1); add(11.05, tear(.3), .42); add(11.15, air(.4, 900, 260, .25), .36); add(11.35, card(1.5), .25, .5)
# 3 · stones
add(12.5, stone(), .75, -.06); add(13, stone(tilt=1.07), .82, .06); add(13.55, air(.22, 300, 900, .9), .16)
add(14, stone(True, .93), 1.0); add(14.02, slab(48, .9), .7); at(b(14) + .02, flame(1.0, .07, 1500), .75)
for i, m in enumerate((64, 67)): add(14.8 + i * .15, wood(m, .22), .26, -.5 + i * .1); add(14.86 + i * .15, wood(m + 7, .22), .26, .5 - i * .1)
add(16.42, air(.3, 400, 1500, .5, 1.6, 700), .2, -.3)
for i, m in enumerate([64, 67, 69, 71, 76]):
    add(17 + i * .5, wood(m, .4), .55, -.7 + i * .35); at(b(17 + i * .5) + .01, flame(.32, .03, 2200), .17, -.7 + i * .35)
add(19.3, air(.34, 350, 1300, .5, 1.6, 500), .22, .4); add(20, slab(70, .4), .3, .4)
# 4 · RAW CLIPS IN
for i in range(3): add(20.18 + i * .28, paper(.24, 2600, 1000, 8000, lambda t: (1 - t)), .22, -.5)
for i in range(18):
    s = b(21.4) + i * .068; m = E[(i * 3) % 7] - 12 + (12 if i % 5 == 4 else 0)
    at(s, gulp(m), .22 + .004 * i, .4 + .15 * np.sin(i)); 
    if i % 2 == 0: at(s - .2, paper(.18, 1600, 1200, 8000, lambda t: t), .12, -.2 + .1 * (i % 5))
for i in range(11): at(b(23.25) + i * .032 + .3, card(.8), .17, -.1 + i * .05)
add(23.2, air(.5, 300, 1700, .85), .28, .1)
add(24.1, gulp(45, .3), .75, .3); add(24.2, slab(58, .4), .35, .3); add(24.42, air(.62, 140, 1000, .75, 1, 300), .55); add(24.5, flame(.6, .3, 700), .35)
# 5a · the hook
add(24.95, ratchet(.42, 60, 18), .16, .2)
add(25.72, ratchet(.36, 34, 60), .24, .3); add(26.5, stone(tilt=1.5), .22, .3); add(26.5, string(52, .7, .975), .5, .3); add(26.95, ratchet(.3, 45, 95), .3, .3); add(26.97, string(64, .5, .97), .34, .3)
add(26.98, air(.32, 500, 2400, .6), .32, .3); add(27.35, air(.5, 260, 900, .45, 1.1, 300), .34)
# 5b · dead air
for i in range(8): at(b(27.45) + i * .05, wood(40 + E[i % 7] % 12, .12, .4), .1, -.8 + i * .2)
for k, p in ((28.75, -.35), (29.2, .3)):
    at(b(k) - .13, snip(.6)[:n_(.13)], .3, p); add(k, slab(66, .45), .72, p); at(b(k), modal(.3, [(1180, 1, .06), (1930, .6, .05), (3240, .4, .03)]), .1, p); at(b(k) + .09, paper(.3, 2200, 700, 6000, lambda t: 1 - t), .2, p)
add(29.75, card(1.8), .7); add(29.75, slab(74, .35), .45); at(b(30.35), air(.34, 200, 800, .9), .32)
# 5c · captions
for i, (k, p, m) in enumerate([(31.5, 0, 52), (32.25, -.4, 55)]): add(k, card(1.5), .62, p); add(k, wood(m, .3), .4, p)
add(33, slab(70, .4), .45, .2); add(33, pop(76, .16), .75, .2)
for i in range(3): at(b(33.62) + i * .05, air(.2, 900, 350, .3), .16, -.4 + i * .4)
# 5d · reframe
for i in range(4): at(b(34) + i * .02, wood(83, .06, 1.4), .13, -.6 + i * .4)
add(34.98, ratchet(.2, 40, 90), .3); add(35.18, card(1.6), .5); add(35.2, slab(64, .4), .36); add(35.24, wood(52), .3, -.6); add(35.3, wood(59), .3, .6)
# 6 · FIRE REELS OUT
add(36.95, air(.32, 300, 1500, .6), .28, .2)
for i in range(3): add(37.12 + i * .3, slab(76 - 4 * i, .35), .4, -.5)
for i in range(3): at(b(37.22) + i * .1, paper(.12, 3500, 900, 8000, lambda t: 1 - t), .36, .2 + i * .25); at(b(37.27) + i * .1, card(.9), .36, .2 + i * .25)
at(b(37.7), flame(1.75, .5, 850), .46, .15)
for i in range(16): at(b(38.2) + i * .068, pop(E[(i * 2) % 7] + 12, .09), .11, [.1, .45, .8][i % 3])
add(40.38, air(.32, 350, 1500, .92), .38); 
# 7 · 12 REELS BEFORE LUNCH
add(41, slab(56, .5), .6, -.3)
for i in range(1, 12): add(41 + i * .125, card(.55), .28, -.35); add(41 + i * .125, wood(64 + i, .08, 1.3), .12, -.35)
add(42.5, slab(52, .7), .75, -.3)
for i in range(6): at(b(43.02) + i * .055, wood(E[i] - 12, .2, .6), .2, -.6 + i * .24)
add(43.6, bell(), .2, .35); at(b(43.6) + .13, bell(), .15, .35); at(b(43.6) + .24, bell(), .18, .35)
# 8 · fire wipe, match, lockup
add(44.25, flame(1.15, .45, 1300), .85); add(44.4, air(.8, 180, 900, .55, 1, 260), .4)
for i, m in enumerate([52, 55, 57, 59, 64]): at(b(45.26) + i * .06, wood(m, .35), .3, -.6 + i * .25)
add(46.03, air(.3, 700, 2200, .7), .2, -.4); at(b(46.22), match(), .5, .15)
at(b(47) - .02, lay((0, filt(nz(.9), 1500, 9000) * ad(.9, .05, .16), .5), (0, flame(.9, .06, 1700), .9)), .75, .4); at(b(47) + .1, crackle(3.6, 11, lambda t: 1 - .6 * t), .15, .45)
add(49.5, air(.24, 400, 1300, .5, 1.6, 600), .14, .4); at(b(50.1), wood(76, .3), .3, .4); at(b(50.1) + .01, flame(.35, .03, 2000), .16, .4)

out = np.zeros((N, 2))
for s, x, g, p in C:
    k = max(48, int(len(x) * .22)); x = x.copy(); x[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2   # nothing ever stops dead
    put(out, x, s, g, float(np.clip(p, -1, 1)))
out = room(out, .32, .15, 11)
tt = np.arange(N) / SR; talk = np.zeros(N)       # effects lean back a little while he speaks
for a, z in json.load(open(os.path.join(HERE, "voice_spans.json"))): talk = np.maximum(talk, np.clip((tt - a + .06) / .06, 0, 1) * np.clip((z + .15 - tt) / .15, 0, 1))
out *= (10 ** (-6.5 * talk / 20))[:, None]
out = np.tanh(filt(out, 38) * .95) * .62
out[-int(.1 * SR):] *= np.linspace(1, 0, int(.1 * SR))[:, None]
write("sfx.wav", out); print(len(C), "cues, peak", round(np.abs(out).max(), 2))
