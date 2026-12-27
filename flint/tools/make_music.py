"""FLINT theme: a finger-snapping caper in E minor, 128 BPM, scored to the picture.
Upright bass riff, muted + twang guitar, whistled hook (the spark's tune), marimba, low saxes and a small
acoustic kit. Played by real sampled instruments:
  apt install fluidsynth musescore-general-soundfont (MIT)  sonic-pi-samples (CC0);  pip install mido numpy
python3 tools/make_music.py -> assets/audio/music.wav  (needs voice_spans.json from make_voice.py)"""
import json, subprocess, tempfile
import mido
import numpy as np
from beatmap import *
SF = "/usr/share/sounds/sf3/MuseScore_General_Full.sf3"
SP = "/usr/share/sonic-pi/samples/"
rng = np.random.default_rng(12)
NOTE = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}
P = lambda s: 12 * (int(s[-1]) + 1) + NOTE[s[:-1]]
TPB = 480


def play(program, notes, gain=1.0, bank=0, bend=None):
    """notes: (beat, name|midi, beats, velocity). Rendered dry through FluidSynth."""
    ev = [(0, mido.Message("program_change", program=program, time=0))]
    for at, p, d, v in notes:
        p = P(p) if isinstance(p, str) else p
        at = max(0, at + rng.normal(0, .007)); v = int(np.clip(v + rng.normal(0, 4), 8, 127))
        if abs(at * 4 % 2 - 1) < .06: at += .03          # a touch of swing on the off-sixteenths
        ev += [(at, mido.Message("note_on", note=p, velocity=v)), (at + d, mido.Message("note_off", note=p))]
    for at, val in bend or []: ev.append((at, mido.Message("pitchwheel", pitch=int(val))))
    ev.sort(key=lambda e: (e[0], e[1].type != "note_off"))
    m = mido.MidiFile(ticks_per_beat=TPB); tr = mido.MidiTrack(); m.tracks.append(tr)
    tr.append(mido.MetaMessage("set_tempo", tempo=int(6e7 / 128))); last = 0
    for at, msg in ev:
        k = int(round(at * TPB)); tr.append(msg.copy(time=k - last)); last = k
    with tempfile.TemporaryDirectory() as d:
        m.save(d + "/a.mid")
        subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", "0.8", "-r", str(SR), "-F", d + "/a.wav", SF, d + "/a.mid"], check=True, capture_output=True)
        x = read(d + "/a.wav")
    out = np.zeros((N, 2)); n = min(N, len(x)); out[:n] = x[:n]
    return out * gain


# ── form (music beats = film seconds / B) ──────────────────────────────────
# 0 intro 8 · 8 "still cutting" tension · 14 strike, theme · 24 swallowed · 26 features · 38 fill · 40 chorus · 48 fire wipe · 52 lockup · 56 button
bass, gtr, twang, whistle, mar, sax, tpt, vib = ([] for _ in range(8))
RIFF = [(0, 0, .9, 104), (1.5, 0, .4, 88), (2, 3, .45, 96), (2.5, 3, .3, 70), (3, 5, .45, 100), (3.5, 6, .45, 96)]
RIFF2 = [(0, 7, .9, 104), (1.5, 7, .4, 88), (2, 5, .45, 96), (2.5, 5, .3, 70), (3, 3, .45, 98), (3.5, -2, .45, 92)]
E2 = P("E2")


def riff(at, n=4, tr=0, second=False, vel=0):
    for o, s, d, v in (RIFF2 if second else RIFF):
        if o < n: bass.append((at + o, E2 + s + tr, d, v + vel))


def chops(at, n, root="E", v=52):
    ch = {"E": ["B3", "D4", "G4"], "A": ["A3", "C#4", "G4"], "B": ["A3", "D#4", "F#4"]}[root]
    for i in range(n * 4):
        if i % 4 in (2, 3) or i % 8 == 5:
            for c in ch: gtr.append((at + i / 4, c, .1, v + (18 if i % 4 == 2 else -8)))


riff(0, vel=-8); riff(4, second=True, vel=-8)
# tension: a creeping chromatic line under the scissors, then only the stones
for i, n in enumerate(["E2", "E2", "F2", "F2", "F#2", "F#2", "G2", "G#2"]): bass.append((8 + i * .5, n, .3, 74 + i * 4))
for i, n in enumerate(["E4", "G4", "A#4", "D#5", "E5", "G5", "A#5", "D#6"]): vib.append((8.25 + i * .5, n, .5, 48 + i * 4))
# theme
TH = [(0, "E5", .45, 100), (.5, "G5", .45, 100), (1, "B5", .7, 112), (1.75, "A5", .22, 88), (2, "A#5", .22, 96), (2.25, "A5", .5, 98), (3, "G5", .4, 94), (3.5, "E5", .45, 92),
      (4, "G5", .45, 98), (4.5, "E5", 1.1, 108), (6, "D5", .4, 88), (6.5, "E5", 1.2, 104)]
hook = lambda dst, at, a=0, z=8, tr=0, v=0: dst.extend((at + o - a, P(n) + tr, d, vv + v) for o, n, d, vv in TH if a <= o < z)
for s in (14, 18, 22): riff(s, second=s == 18, n=2 if s == 22 else 4)
hook(whistle, 15.5, 0, 4); hook(whistle, 19.5, 4, 8)
hook(mar, 15.5, 0, 4, 0, -30); hook(mar, 19.5, 4, 8, 0, -30)
chops(14, 4); chops(18, 4); chops(22, 2)
bass += [(24, "E2", .25, 100), (24.5, "D#2", .25, 92), (25, "D2", .9, 100)]                      # swallowed
# features: groove stays low, marimba answers only between the phrases
for i, s in enumerate((26, 30, 34)): riff(s, second=i == 1, tr=5 if i == 2 else 0)
for s, r in ((26, "E"), (30, "E"), (34, "A")): chops(s, 4, r, 46)
for at, seq in ((27.7, ["B4", "D5", "E5"]), (31.4, ["E5", "D5", "B4", "A4", "G4"]), (35.6, ["A4", "C#5", "E5"])):
    for i, n in enumerate(seq): mar.append((at + i * .25, n, .25, 78 + 5 * i))
bass += [(38, "B1", .4, 104), (38.5, "B1", .3, 88), (39, "C#2", .3, 100), (39.5, "D#2", .4, 106)]    # walk-up
for i, n in enumerate(["B4", "D#5", "F#5", "A5"]): twang.append((38.5 + i * .375, n, .35, 84 + i * 6))
# chorus
riff(40); riff(44, tr=5); 
hook(whistle, 40, 0, 4); hook(twang, 40, 0, 4, -12, 4)
for o, n, d, v in [(44, "A5", .45, 100), (44.5, "C6", .45, 102), (45, "D6", .7, 110), (45.75, "C6", .22, 90), (46, "A5", .5, 98), (46.5, "G5", .45, 94), (47, "A5", .9, 104)]:
    whistle.append((o, n, d, v)); twang.append((o, P(n) - 12, d, v))
STAB = [(0, .3, 104), (.75, .2, 88), (2.5, .25, 98), (3.25, .3, 104)]
for at, ch in ((40, ["E2", "B2", "E3", "G3"]), (44, ["A2", "E3", "G3", "C#4"])):
    for o, d, v in STAB:
        for n in ch: sax.append((at + o, n, d, v - 8))
    for o, d, v in STAB[1:]: tpt.append((at + o, {"E2": "D5", "A2": "G5"}[ch[0]], d, v - 22))
for s, r in ((40, "E"), (44, "A")): chops(s, 4, r, 58)
# fire wipe: turnaround with everything climbing
bass += [(48, "B1", .8, 108), (49, "D2", .4, 98), (49.5, "D#2", .4, 98), (50, "F#2", .4, 102), (50.5, "A2", .4, 104), (51, "B2", .35, 108), (51.5, "D#2", .35, 104)]
for i, n in enumerate(["B2", "D3", "F#3", "A3", "B3", "D#4", "F#4", "A4"]): sax.append((48 + i * .5, n, .4, 72 + i * 5))
for i, n in enumerate(["B4", "D#5", "F#5", "A5", "B5", "D#6"]): mar.append((50.5 + i * .25, n, .25, 70 + i * 7))
# lockup: the hook once, full; then the button
riff(52)
hook(whistle, 52, 0, 4); hook(mar, 52, 0, 4, 0, -22); hook(twang, 52, 0, 4, -12, -6); chops(52, 4, "E", 50)
for n in ["E2", "B2", "G3", "D4"]: sax += [(52, n, .35, 104), (56, n, .16, 116)]
bass += [(56, "E1", .5, 118), (56, "E2", .5, 110)]
for n in ["E4", "G4", "B4", "D5", "F#5"]: gtr.append((56, n, .9, 82))
whistle += [(56, "E6", .22, 100)]; mar += [(56, "E5", .4, 96), (56, "B5", .4, 90)]

# ── players ────────────────────────────────────────────────────────────────
scoop = [(0, 0)]
for at, *_ in whistle:                                   # every whistled note slides up into pitch
    scoop += [(max(0, at - .02), -1500), (at + .05, -700), (at + .1, 0)]
mixbus = np.zeros((N, 2)); lead = np.zeros((N, 2))
pan = lambda x, p: x * np.array([min(1, 1 - p), min(1, 1 + p)])
bs = play(32, bass, .95)
mixbus += filt(bs, 38, 3800) + .9 * filt(np.tanh(bs * 6) / 6, 350, 2600)
mixbus += pan(filt(play(28, gtr, 1.35), 260, 7000), .45)
mixbus += pan(filt(play(12, mar, 1.5), 180, 9000), -.35)
mixbus += pan(filt(play(11, vib, 1.5), 200, 8000), .3)
sx = play(67, sax, .62) + play(66, [(a, n, d, v - 14) for a, n, d, v in sax], .4)
mixbus += pan(filt(sx, 70, 5200), -.2)
mixbus += pan(filt(play(59, tpt, .5), 300, 6500), .3)
lead += filt(play(78, whistle, .95, bend=scoop), 400, 7500)
lead += pan(filt(play(26, twang, .8), 160, 6000), .22)


def smp(name, lo=None, hi=None, d=None):
    x = read(SP + name + ".flac")
    if d: n = int(d * SR); x = x[:n] * np.linspace(1, 0, min(n, len(x)))[:, None] ** .7
    return filt(x, lo, hi) if lo or hi else x


kit = dict(k=smp("drum_bass_hard", 35, 5500, .3), ks=smp("drum_bass_soft", 35, 4000, .25), s=smp("drum_snare_soft", 140, 9000, .22), S=smp("drum_snare_hard", 140, 10000, .28),
           h=smp("drum_cymbal_closed", 500, 13000, .09), o=smp("drum_cymbal_open", 500, 12000, .3), sn=smp("perc_snap", 250, 12000), sn2=smp("perc_snap2", 250, 12000),
           cr=smp("drum_splash_soft", 300, 12000, 1.2), CR=smp("drum_splash_hard", 300, 12000, 1.6), t1=smp("drum_tom_lo_hard", 50, 5000, .45), t2=smp("drum_tom_mid_hard", 60, 5000, .4), t3=smp("drum_tom_hi_hard", 70, 6000, .35))
kit = {k: v / np.abs(v).max() for k, v in kit.items()}
dr = np.zeros((N, 2))


def hit(k, at, g, p=0):
    at += rng.normal(0, .004) + (.03 if abs(at * 4 % 2 - 1) < .06 else 0)
    put(dr, kit[k], max(0, at * B), g * rng.uniform(.93, 1.05), p) if kit[k].ndim == 1 else put(dr, kit[k] * np.array([min(1, 1 - p), min(1, 1 + p)]), max(0, at * B), g * rng.uniform(.93, 1.05))


def snaps(a, z, g=.5):
    for q in np.arange(a, z):
        if int(q) % 2 == 1: hit("sn", q, g, -.25); hit("sn2", q + .008, g * .8, .3)


def groove(a, z, level=1.0, snare=True):
    for q in range(a, z):
        i = (q - a) % 4
        hit("k" if i in (0, 2) else "ks", q, (.8 if i in (0, 2) else .28) * level)
        if i == 2: hit("k", q + .5, .5 * level)
        if i in (1, 3) and snare: hit("s", q, .5 * level)
        if i == 1: hit("s", q + .75, .13 * level, .1)
        for e, g in ((0, .2), (.5, .3), (.75, .11)): hit("h", q + e, g * level, .35)


hit("k", 0, .7); snaps(0, 8, .62)
for q in (0, 1.5, 2, 4, 5.5, 6): hit("ks", q, .6)
for q in np.arange(2, 8, .5): hit("h", q, .16 + .1 * (q % 1 == .5), .35)
for q in (7, 7.25, 7.5, 7.75): hit("t2" if q < 7.5 else "t1", q, .3 + (q - 7) * .3, .2 - (q - 7) * .4)
for q in np.arange(8, 11.6, 1): hit("ks", q, .55); hit("sn", q + .5, .3, .3)
hit("CR", 14, .5); hit("k", 14, 1)
groove(14, 24); snaps(14, 24, .42)
hit("t1", 24, .7); hit("t1", 25, .8)
for i, q in enumerate(np.arange(25.5, 26, .125)): hit("s", q, .12 + i * .09)
groove(26, 38, .82); snaps(26, 38, .34); hit("cr", 26, .28)
for i, (q, d) in enumerate([(38, "k"), (38.5, "t3"), (38.75, "t3"), (39, "t2"), (39.25, "t2"), (39.5, "t1"), (39.75, "S")]): hit(d, q, .42 + i * .05, .3 - i * .1)
hit("CR", 40, .55); groove(40, 48, 1.08); snaps(40, 48, .45)
for q in np.arange(40, 48): hit("o", q + .5, .16, .35)
for i, q in enumerate(np.arange(48, 52, .5)): hit("k" if i % 2 == 0 else "ks", q, .6); hit(("t1", "t1", "t2", "t3")[i // 2], q + .25, .22 + i * .04, .3 - i * .08)
for i, q in enumerate(np.arange(51, 52, .125)): hit("s", q, .1 + i * .06)
hit("CR", 52, .55); groove(52, 56, 1.0); snaps(52, 56, .45)
hit("k", 56, 1); hit("S", 56, .6); hit("sn", 56, .5, -.2); hit("cr", 56, .3)

# ── mix ────────────────────────────────────────────────────────────────────
tt = np.arange(N) / SR
# the voice opens a small, slow window in the music; leads step further back than the rhythm
spans = json.load(open(os.path.join(HERE, "voice_spans.json"))); talk = np.zeros(N)
for a, z in spans: talk = np.maximum(talk, np.clip((tt - a + .16) / .16, 0, 1) * np.clip((z + .28 - tt) / .28, 0, 1))
talk = talk * talk * (3 - 2 * talk)
more = np.interp(tt, [0, 6.9, 7.0, 8.0, 8.3, 18.7, 18.9, 22.8, 23.6, 23.8, 25.6, 26], [0, 0, 3, 3, 0, 0, 2.5, 2, 2, 4, 4, 0])   # lean back further where the band is full
db = lambda x: 10 ** (x / 20)
backing = room(mixbus, .4, .16) + room(dr * .62, .3, .13, 9)
mids = filt(backing, 700, 4200, 1)                        # only the speech band dips, the low end keeps walking
y = backing * db((-1.5 - more) * talk)[:, None] - mids * (.3 * talk)[:, None] + room(lead, .7, .24, 3) * 1.0 * db((-6.5 - more) * talk)[:, None]
cut = lambda a, z, g: 1 - (1 - g) * np.clip((tt - a * B) / .05, 0, 1) * np.clip((z * B - tt) / .02, 0, 1)
y *= cut(11.75, 14, .12)[:, None]                         # hold your breath: only stones
ride = np.interp(tt / B, [0, 11.7, 13.9, 14, 25, 26, 38, 40, 48, 52, 57], [5, 5, 5, 0, 0, 2.5, 2.5, 0, 0, 0, 0])   # sparse bars sit as loud as busy ones
y = (y + .45 * filt(y, 900, None, 1)) * db(ride)[:, None]
y = filt(y, 32); y *= db(-3) / np.percentile(np.abs(y), 99.9)
y = np.tanh(y * 1.25) / 1.25 * .66
y[-int(.12 * SR):] *= np.linspace(1, 0, int(.12 * SR))[:, None]
write("music.wav", y); print("music peak", round(np.abs(y).max(), 2))
