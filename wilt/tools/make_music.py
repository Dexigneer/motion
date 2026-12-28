"""WILT theme: a sunny little bossa in G, 108 BPM. The clarinet is Gary's voice.
Sampled instruments: fluidsynth + musescore-general-soundfont (MIT); pip install mido numpy
python3 tools/make_music.py -> assets/audio/music.wav"""
import subprocess, tempfile
import mido
import numpy as np
from beatmap import *
SF = "/usr/share/sounds/sf3/MuseScore_General_Full.sf3"
rng = np.random.default_rng(4)
NOTE = {n: i for i, n in enumerate("C C# D D# E F F# G G# A A# B".split())}
P = lambda s: s if isinstance(s, int) else 12 * (int(s[-1]) + 1) + NOTE[s[:-1]]
db = lambda x: 10 ** (x / 20)


def play(prog, notes, bend=(), drums=False):
    ch = 9 if drums else 0; ev = [] if drums else [(0, 0, mido.Message("program_change", program=prog))]
    for at, p, d, v in notes:
        at = max(0, at + rng.normal(0, .008)); v = int(np.clip(v + rng.normal(0, 4), 8, 127))
        ev += [(at, 2, mido.Message("note_on", note=P(p), velocity=v, channel=ch)), (at + d, 1, mido.Message("note_off", note=P(p), channel=ch))]
    ev += [(at, 0, mido.Message("pitchwheel", pitch=int(np.clip(x, -8192, 8191)))) for at, x in bend]
    ev.sort(key=lambda e: e[:2]); m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage("set_tempo", tempo=int(6e7 / 108))); last = 0
    for at, _, msg in ev: k = int(round(at * 480)); tr.append(msg.copy(time=k - last)); last = k
    with tempfile.TemporaryDirectory() as d:
        m.save(d + "/a.mid"); subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", "0.8", "-r", str(SR), "-F", d + "/a.wav", SF, d + "/a.mid"], check=True, capture_output=True); x = read(d + "/a.wav")
    out = np.zeros((N, 2)); n = min(N, len(x)); out[:n] = x[:n]; return out


CH = {"G": ["G2", "D3", "B3", "D4", "F#4"], "Em": ["E2", "B3", "D4", "G4"], "Am": ["A2", "G3", "C4", "E4"], "D": ["D3", "F#3", "C4", "E4"], "C": ["C3", "E3", "B3", "D4"], "Cm": ["C3", "D#3", "A3", "D4"], "B": ["B2", "D#3", "A3", "D4"]}
gtr, bass, pizz, clar, bsn, flute, glock, kal, harp, vib, perc = ([] for _ in range(11)); bend = []


def bossa(at, n, c, v=66, pc=True):
    root, *up = CH[c]; r = P(root); r2 = r + 7 if c != "D" else r - 5
    for o in np.arange(0, n, 2):
        bass.extend([(at + o, r - (12 if r > 45 else 0), .7, 88), (at + o + .75, (r2 if (o // 2) % 2 == 0 else r) - (12 if r2 > 45 else 0), .22, 66), (at + o + 1, r2 - (12 if r2 > 45 else 0), .8, 82)])
        for k, a in ((0, 0), (.75, 6), (1.5, 2)) if (o // 2) % 2 == 0 else ((.25, 3), (1, 6), (1.5, 0)):
            for j, u in enumerate(up): gtr.append((at + o + k + j * .012, u, .32, v + a - j * 2))
        if pc:
            for q in np.arange(0, 2, .25): perc.append((at + o + q, 70, .1, 38 + (22 if q % .5 == .25 else 0) + (8 if q % 1 == 0 else 0)))
            for q in ((0, .75, 1.5) if (o // 2) % 2 == 0 else (.5, 1.25)): perc.append((at + o + q, 37, .1, 54))
            perc.extend([(at + o + 1, 64, .2, 44), (at + o + 1.5, 63, .2, 52), (at + o + 1.75, 63, .2, 40)])


MOTIF = [(0, "D5", .3, 84), (.5, "G5", .3, 88), (1, "B5", .55, 96), (1.75, "A5", .2, 78), (2, "G5", .3, 84), (2.5, "E5", .3, 80), (3, "D5", .8, 90)]
tune = lambda dst, at, tr=0, dv=0, z=9: dst.extend((at + o, P(n) + tr, d, v + dv) for o, n, d, v in MOTIF if o < z)
# 0 · hello Gary
bossa(0, 4, "G", 60); tune(clar, .25, -12); 
for o, n in ((0, "G4"), (1, "B4"), (2, "D5"), (3, "B4")): pizz.append((o, n, .2, 70))
# 4 · he gives up: the tune slumps
clar += [(4.1, "B4", 1.5, 88), (5.75, "F4", 1.5, 74)]
bend += [(4.1, 0), (4.6, 0)] + [(4.6 + i * .1, -820 * i) for i in range(11)] + [(5.72, 0), (6.1, 0)] + [(6.1 + i * .11, -500 * i) for i in range(11)] + [(7.45, 0)]
for j, n in enumerate(CH["Cm"][1:]): gtr.append((4 + j * .05, n, 1.6, 56)); gtr.append((5.7 + j * .07, P(n) - 1, 1.4, 48))
for i, n in enumerate(("C3", "B2", "A#2", "A2")): bass.append((4 + i * .75, P(n) - 12, .6, 70))
bsn.append((6.9, "G2", .4, 72)); pizz.append((7.0, "D4", .2, 50))
# 8 · texting: tiptoe strings, clarinet speaks the messages
for i, o in enumerate(np.arange(8, 14, .5)): pizz.append((o, ["G3", "D4", "B3", "D4", "E3", "B3", "G3", "B3", "A3", "E4", "D3", "C4"][i], .15, 58 if i % 2 else 70)); bass.append((o, ["G2", "E2", "A2"][i // 4], .3, 62)) if i % 2 == 0 else None
clar += [(8.75, "D5", .35, 86)]
clar += [(10.05 + o, n, .16, 80 - i * 2) for i, (o, n) in enumerate(((0, "E5"), (.2, "E5"), (.5, "D5"), (.68, "D5"), (.86, "B4"), (1.1, "G4")))]
clar += [(11.65, "C5", .16, 76), (11.85, "B4", .16, 74), (12.1, "A4", .4, 80), (12.55, "F#4", .7, 76)]; bsn += [(12.55, "D3", .6, 66)]
for i, n in enumerate(("F#5", "A5", "D6")): flute.append((13.1 + i * .17, n, .16 if i < 2 else .45, 84))
# 14 · water: everything runs upwards
for i in range(28): harp.append((14.6 + i * .105, 43 + [0, 2, 4, 7, 9][i % 5] + 12 * (i // 5) - (0 if i < 25 else 0), .5, 50 + i))
for o, c in ((14, "D"), (15, "D"), (16, "D"), (17, "D")): bass.append((o, "D2", .8, 74)); [gtr.append((o + .5 + j * .015, n, .3, 58 + (o - 14) * 5)) for j, n in enumerate(CH[c][1:])]
for q in np.arange(15, 17.6, .25): perc.append((q, 70, .1, 30 + (q - 15) * 18))
# 18 · under the ground: kalimba and slow bass
for b0, seq, r in ((18, ["E4", "B4", "G4", "D5", "B4", "F#5", "D5", "G4"], "E2"), (20, ["C4", "G4", "E4", "B4", "G4", "D5", "B4", "E4"], "C2"), (22, ["D4", "A4", "F#4", "C5", "A4", "E5", "F#5", "A5"], "D2")):
    for i, n in enumerate(seq): kal.append((b0 + i * .25, n, .5, 74 + (10 if i % 3 == 0 else 0)))
    bass.append((b0, r, 1.6, 86)); vib += [(b0, n, 1.8, 40) for n in (seq[1], seq[3])]
for i, o in enumerate((19.4, 20, 20.6)): glock.append((o, ["B5", "D6", "G6"][i], .5, 72))
# 24 · up, up, up
bossa(24, 2, "G"); bossa(26, 2, "Em"); bossa(28, 2, "Am"); bossa(30, 2, "D"); bossa(32, 2, "C"); bossa(34, 2, "D")
FL = [(24, "D5", .5), (24.5, "G5", .5), (25, "B5", 1.05), (26.25, "B5", .3), (26.5, "A5", .3), (27, "G5", .4), (27.5, "E5", .9), (28.5, "E5", .4), (29, "A5", .4), (29.5, "C6", .9), (30.5, "B5", .4), (31, "A5", .4), (31.5, "F#5", .45),
      (32, "G5", .5), (32.5, "E5", .5), (33, "G5", .5), (33.5, "C6", .5), (34, "B5", .3), (34.5, "A5", .3), (34.75, "B5", .3), (35, "D6", 1)]
flute += [(o, n, d, 88) for o, n, d in FL]; clar += [(o, P(n) - 12, d, 62) for o, n, d in FL if o >= 32]
for o, ns in ((25.1, ("D6", "G6")), (26.3, ("E6", "G6")), (27.5, ("G6", "B6"))): glock += [(o + i * .12, n, .4, 76) for i, n in enumerate(ns)]
for o in np.arange(28.5, 35, 1): pizz += [(o, "C5" if o < 30 else "A4" if o < 32 else "G4" if o < 34 else "A4", .15, 66), (o + .25, "E5" if o < 30 else "F#5" if o < 32 else "E5" if o < 34 else "D5", .15, 60)]
for i in range(16): harp.append((36.1 + i * .075, 55 + [0, 2, 4, 7, 9][i % 5] + 12 * (i // 5), .5, 52 + i * 2))
bass.append((36, "D2", 1.1, 80))
# 37.4 · one drop short
for i, o in enumerate((37.5, 38, 38.5)): pizz.append((o, ("D4", "C#4", "C4")[i], .15, 62))
clar += [(37.6, "A4", 1.2, 66)]; bend += [(37.6, 0), (37.9, 0)] + [(37.9 + i * .08, -520 * i) for i in range(11)] + [(38.9, 0)]
for i, n in enumerate(("G4", "B4", "D5", "F#5", "A5", "D6", "G6")): harp.append((39.05 + i * .06, n, 1.2, 82))
bossa(39, 2, "G", 64); bossa(41, 2, "C", 64); bossa(43, 1, "D", 60)
tune(clar, 39.75, -12, 6); tune(glock, 39.75, 12, -16); flute += [(43, "F#5", .4, 80), (43.5, "A5", .4, 84)]
for n in CH["G"]: gtr.append((44, n, .9, 84))
bass.append((44, "G1", .8, 100)); flute.append((44, "G5", .35, 88)); clar.append((44, "B4", .35, 84)); glock.append((44, "G6", .8, 84)); pizz += [(44, "G4", .2, 90), (44, "D5", .2, 84)]; perc += [(44, 37, .1, 70), (44, 81, 1, 50)]

pan = lambda x, p: x * np.array([min(1, 1 - p), min(1, 1 + p)])
mix = pan(filt(play(24, gtr), 120, 9000), -.18) * 1.5 + filt(play(32, bass), 40, 3200) * 1.0 + pan(filt(play(45, pizz), 150, 9000), .35) * 1.3 + pan(play(0, perc, drums=True), .22) * .75
wind = play(71, clar, bend) * 1.15 + pan(play(70, bsn), -.2) * .9 + pan(filt(play(73, flute), 300, 9000), .15) * .95
bells = pan(play(9, glock), .3) * .6 + pan(play(108, kal), -.15) * .95 + pan(play(46, harp), -.25) * 1.1 + pan(play(11, vib), .2) * .7
tt = np.arange(N) / SR
y = room(mix, .45, .14) + room(wind, .8, .22, 3) + room(bells, 1.1, .26, 8)
sub = np.clip((tt - b(17.3)) / .3, 0, 1) * np.clip((b(24) - tt) / .5, 0, 1)      # with the camera under water and soil
y = y * (1 - sub)[:, None] + (filt(y, None, 1500, 1) * 1.35) * sub[:, None]
ride = np.interp(tt / B, [0, 7.5, 8, 14, 15, 18, 18.5, 23.5, 24, 45], [1.5, 1.5, 4, 4, 1, 1, 3.5, 3.5, 0, 0]); y *= db(ride)[:, None]
y = filt(y, 38); y *= db(-3) / np.percentile(np.abs(y), 99.9); y = np.tanh(y * 1.1) / 1.1 * .92
y[-int(.25 * SR):] *= np.linspace(1, 0, int(.25 * SR))[:, None] ** 1.5
write("music.wav", y); print("music", round(np.abs(y).max(), 2))
