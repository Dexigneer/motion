"""FLINT v3 sound: 128 BPM beat + one SFX stem, both cut to the film's beat map.

python3 tools/make_audio.py   # samples (only if assets/sfx is missing)
python3 tools/make_mix.py     # -> assets/music/beat.wav, assets/music/sfx_mix.wav
Everything is synthesized, deterministic and license-free. CUES = (beat, sample, gain, pan).
"""
import importlib.util, os, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "assets", "music")
spec = importlib.util.spec_from_file_location("kit", os.path.join(HERE, "make_audio.py"))
A = importlib.util.module_from_spec(spec); spec.loader.exec_module(A)
SR, B = 48000, 60 / 128
DUR = 52 * B
N = int(SR * DUR)
n_, env, band, noise, tone, sweep, click, mix = A.n_, A.env, A.band, A.noise, A.tone, A.sweep_noise, A.click, A.mix


def load(name):
    with wave.open(os.path.join(HERE, "..", "assets", "sfx", name + ".wav")) as w:
        x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
        return x.reshape(-1, w.getnchannels()).mean(1)


def put(bus, sig, beat, g=1.0, pan=0.0):
    st = int(beat * B * SR)
    if st < 0:
        sig, st = sig[-st:], 0
    e = min(N, st + len(sig))
    if e <= st:
        return
    bus[st:e, 0] += sig[: e - st] * g * np.cos((pan + 1) * np.pi / 4) * 1.414
    bus[st:e, 1] += sig[: e - st] * g * np.sin((pan + 1) * np.pi / 4) * 1.414


def save(name, x, peak):
    x = x / np.percentile(np.abs(x), 99.7) * .95  # squeeze the few tallest hits, keep the punch
    x = np.tanh(x * 1.1)
    x = x / np.abs(x).max() * peak
    f = n_(.03); x[-f:] *= np.linspace(1, 0, f)[:, None]
    with wave.open(os.path.join(OUT, name), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


# ── beat: stomps, claps, stone clicks, a rubbery bass and a wooden riff ─────
m = np.zeros((N, 2))
kick = tone(.34, 165, 46) * env(n_(.34), .001, .15) + .3 * click(.34, 900, 5000, .004)
stomp = tone(.3, 110, 50) * env(n_(.3), .001, .1) + .5 * band(noise(.3), 80, 900) * env(n_(.3), .001, .05)
clap = mix(*[np.pad(band(noise(.2), 1000, 7000) * env(n_(.2), .001, .045), (n_(k * .012 + (k == 3) * .006), 0)) for k in range(4)])
rock = click(.07, 1800, 6500, .01) + .8 * tone(.07, 1250, 980) * env(n_(.07), .0005, .014)
shk = band(noise(.07), 6500, 15000) * env(n_(.07), .006, .022)


def bass(f, d):
    s = tone(d, f * 1.5, f, kind="saw") * .5 + tone(d, f) * .9
    return band(s, 30, 750) * env(n_(d), .004, d * .7, 2.6)


def wood(f, d=.34):
    n = n_(d)
    return tone(d, f) * env(n, .001, .13) + .35 * tone(d, f * 3.93) * env(n, .0005, .035) + .12 * click(d, 1500, 6000, .004)


A1 = 55.0
semi = lambda s: A1 * 2 ** (s / 12)
ROOT = [0, 0, 3, -2]
RIFF = [(0, 0), (.75, 7), (1.5, 12), (2, 10), (2.75, 7), (3.5, 3)]
QUIET = [(8, 14), (24.25, 25), (30.5, 31), (44.4, 45.5), (46, 47)]
quiet = lambda x: any(a <= x < z for a, z in QUIET)
for b in range(50):
    bar, q = b // 4, b % 4
    full = b >= 14
    if not quiet(b) and b < 49:
        put(m, kick, b, .95 if full else .8)
        if q % 2 == 1:
            put(m, clap, b, .5, .08)
    if not quiet(b + .5) and b < 49:
        put(m, shk, b + .5, .3, .25)
        put(m, bass(semi(ROOT[bar % 4]), B * .42), b + .5, .62)
        if q in (0, 3):
            put(m, bass(semi(ROOT[bar % 4] + (12 if q == 3 else 0)), B * .3), b, .42)
        if full:
            put(m, shk, b + .25, .15, -.3); put(m, shk, b + .75, .18, -.3)
            put(m, rock, b + .75, .22, .4 if b % 2 else -.4)
            if b >= 37:
                put(m, stomp, b + .75, .35)
for bar in range(13):
    for off, s in RIFF:
        at = bar * 4 + off
        if at < 49 and not quiet(at) and at >= 14:
            put(m, wood(semi(ROOT[bar % 4] + s + 24)), at, .3, -.25 + .1 * off)
            if at >= 37:
                put(m, wood(semi(ROOT[bar % 4] + s + 36)), at, .12, .35)
for x in np.arange(8, 11, .5):
    put(m, rock, x, .3, (-1) ** int(x * 2) * .3)
for x in (8, 9, 10):
    put(m, stomp, x, .6)
for end, d in ((14, 1.2), (37, .8), (45.4, .6), (47, .45)):
    put(m, sweep(d, 300, 8000, .4, np.linspace(0, 1, n_(d)) ** 3), end - d / B, .3)
for x in (14, 47):
    put(m, kick, x, 1.1); put(m, tone(1.4, 55) * env(n_(1.4), .003, .7, 3), x, .5)
for s in (0, 7, 12, 15, 19):
    put(m, wood(semi(s + 24), 1.6) * .7, 49 + s * .012, .3, s / 20 - .4)
put(m, kick, 49, .9); put(m, tone(1.3, 55) * env(n_(1.3), .003, .6, 3), 49, .5)
save("beat.wav", m, .82)

# ── effects, placed on the picture ──────────────────────────────────────────
C = CUES = [(0.05, "thud", .7, -.4), (.25, "thud", .6, 0), (.45, "thud", .6, .4), (1.5, "flap", .5, 0)]
C += [(1.55 + i * .083 / B, "tok" if i % 2 else "clack", .55, ((i * 5) % 12 - 6) / 8) for i in range(12)]
C += [(3.75, "sup", .5, 0), (4.1, "slam", 1, -.3), (4.35, "stretch", .5, .4), (5.5, "boing_lo", .5, -.3), (6.5, "whoosh_in", .8, 0), (7.6, "whomp", .7, 0),
      (8.05, "thud", .6, 0), (9.0, "schwing", .6, -.6), (11.1, "sup", .7, 0), (11.3, "thud", .5, 0), (11.6, "whoosh", .5, 0)]
C += [(9.4 + i * .35, "snip", .9, -.6 + i * .3) for i in range(5)]
C += [(12.5, "clack", 1, 0), (12.5, "strike", .5, 0), (13, "clack", 1, 0), (13, "strike", .6, 0), (14, "slam", 1, 0), (14, "strike", 1, 0), (14.4, "boing", .6, 0),
      (14.8, "pop_1", .5, -.4), (14.95, "pop_2", .5, -.4), (14.8, "pop_1", .5, .4), (14.95, "pop_2", .5, .4), (15.95, "sup", .4, 0), (16.45, "schwip", .5, -.3)]
C += [(17 + i * .5, f"pop_{i + 1}", .9, -.7 + i * .35) for i in range(5)] + [(17 + i * .5, "tok", .5, -.7 + i * .35) for i in range(5)]
C += [(19.25, "schwip", .5, .5), (20, "boing_lo", .6, .4), (20.2, "zip", .4, -.4), (20.5, "zip", .4, -.4), (20.75, "zip", .4, -.4)]
C += [(21.4 + i * .068 / B, f"pop_{i % 6 + 1}", .38, .45) for i in range(18)] + [(20.8, "whoosh_in", .5, .2), (21.9, "whoosh_in", .45, .2)]
C += [(23.3, "cascade", .6, -.2), (23.5, "sup", .5, .1), (24.12, "whomp", .9, .3), (24.4, "wub", .7, 0), (24.6, "whoosh_in", .9, 0), (25.1, "flap", .45, 0),
      (25.7, "zip", .5, .3), (26.5, "clack", .9, .3), (26.5, "ping", .5, .3), (27, "schwip", .8, .3), (27.4, "whoosh", .8, 0),
      (28.7, "kachunk", 1, -.4), (29.15, "kachunk", 1, .3), (29.75, "slam", .9, 0), (30.4, "bwamp", .6, 0), (30.75, "whoosh", .5, 0),
      (31.5, "thud", .9, 0), (31.5, "pop_3", .7, 0), (32.25, "thud", .9, -.4), (32.25, "pop_4", .7, -.4), (33, "slam", .8, .2), (33, "pop_6", .8, .2),
      (33.6, "sup", .5, 0), (33.8, "stretch", .4, 0), (34, "tiktok", .8, 0), (35, "zip", .7, 0), (35.1, "wobble", .5, 0), (35.2, "thud", .7, 0), (36.6, "sup", .4, 0),
      (37.05, "schwip", .7, .3), (37.3, "fwip", .7, .1), (37.55, "fwip", .7, .6), (37.05, "thud", .6, -.5), (37.4, "thud", .6, -.5), (37.8, "thud", .7, -.5), (38, "crunch", .35, .2)]
C += [(38.2 + i * .068 / B, f"pop_{(i * 3) % 6 + 1}", .22, .1 + (i % 5) * .15) for i in range(16)]
C += [(40.4, "whoosh_in", .7, 0), (41, "thud", 1, -.3)] + [(41 + i * .125, "tick", .75, -.4) for i in range(1, 12)]
C += [(42.5, "slam", 1, -.3), (42.55, "ding", .6, -.2), (43.05, "cascade", .6, 0), (43.1, "thud", .6, 0), (44.4, "whoosh", .9, 0), (44.6, "whomp", .6, 0), (44.8, "whoosh", .6, .2)]
C += [(45.25 + i * .128, "tok", .7, -.5 + i * .2) for i in range(5)]
C += [(46.05, "whoosh", .7, -.4), (46.3, "strike", .7, -.2), (46.6, "strike", .5, .3), (47, "strike", 1, .4), (47, "slam", .7, .3), (47.1, "boing", .5, .4),
      (47.8, "fwip", .35, -.3), (48.4, "fwip", .35, .4), (49.55, "schwip", .4, .4), (50.1, "pop_5", .8, .4), (50.1, "ding", .45, .3)]
s = np.zeros((N, 2))
cache = {}
for beat, name, g, pan in C:
    put(s, cache.setdefault(name, load(name)), beat, g, max(-1, min(1, pan)))
save("sfx_mix.wav", s, .8)
print("beat.wav + sfx_mix.wav,", len(C), "cues,", round(DUR, 3), "s")
