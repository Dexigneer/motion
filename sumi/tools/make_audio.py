"""Sumi soundtrack: score, sound design, voice placement, mix. Everything is placed on the film's own clock.

  SAMPLES=/path/with/vcsl+vsco-2-ce python3 tools/make_audio.py
Out: assets/audio/{music,sfx,voice}.flac, already balanced against each other (plain sum = the mix).
The melody: four notes for s-u-m-i. Bassoon = Leo, clarinet = Ava. They talk over each other, knot up,
and once Sumi has sorted the meeting they play the same tune together.
"""
import subprocess, numpy as np, pyloudnorm as pyln, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
from sampler import *
R = np.random.default_rng(8); B = 60/144; DUR = 42.0; NS = int(DUR*SR)
T = dict(ask=8*B, drop=16*B-.56, splat=16*B, word=16*B+.10, remix=28*B, bar=34*B, cut=51*B, plan=51*B+.25, miss=64*B, paste=30.6, tick=76*B, slogan=80*B, end=88*B)
flt = lambda x, f, k, o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
class Bus:
    def __init__(s): s.d = np.zeros((NS+SR*3, 2)); s.w = np.zeros((NS+SR*3, 2))
    def put(s, t, x, g=1.0, pan=0.0, wet=.15):
        i = int(round(t*SR)); 
        if i < 0: x = x[-i:]; i = 0
        a = (pan+1)*np.pi/4; y = np.outer(x, [np.cos(a), np.sin(a)])*g*1.414; n = min(len(y), len(s.d)-i)
        s.d[i:i+n] += y[:n]; s.w[i:i+n] += y[:n]*wet
    def out(s): 
        """a small wooden room, not a hall"""
        n = int(.75*SR); t = np.arange(n)/SR; o = s.d.copy()
        for c in (0, 1):
            ir = np.random.default_rng(90+c).standard_normal(n)*np.exp(-t/.16); ir = flt(flt(ir, 5200, "low"), 220, "high"); ir[:int(.011*SR)] = 0
            for d, g in ((.013, 7), (.021, -5), (.029+.004*c, 4), (.041, 3)): ir[int(d*SR)] += g
            o[:, c] += fftconvolve(s.w[:, c], ir/np.sqrt((ir**2).sum()))[:len(o)]*.9
        return o[:NS]
M, F = Bus(), Bus()

# ------------------------------------------------------------------ instruments
mar = Inst(SI+"Marimba/*_med_*.wav"); marL = Inst(SI+"Marimba/*_loud_*.wav"); tra = Inst(ROOT+"/vcsl/Chordophones/Zithers/Dan Tranh/Normal/*_f_*.wav", r"^([A-G]#?\d)_")
kal = Inst(ROOT+"/vcsl/Idiophones/Plucked Idiophones/Kalimba, Kenya/*.wav"); glo = Inst(SI+"Glockenspiel/*soft*.wav")
bsS = Inst(V2+"Woodwinds/Bassoon/stac/*_v2_*.wav"); bsL = Inst(V2+"Woodwinds/Bassoon/vib/*_v1_*.wav"); clS = Inst(V2+"Woodwinds/Clarinet/stac/*_v2_*.wav"); clL = Inst(V2+"Woodwinds/Clarinet/susLong/*_v2_*.wav")
bas = Inst(V2+"Strings/Solo Contrabass/Pizz/*_v3_*.wav"); piz = Inst(V2+"Strings/Violin Section/Pizz/*_v2_*.wav"); cel = Inst(V2+"Strings/Cello Section/pizzT/*_v2_*.wav"); fall = Inst(V2+"Brass/OldTrombone/Fall/*.wav")
one = lambda p, d=9: raw(p)[:int(d*SR)]
def rr(pat):
    fs = sorted(glob.glob(pat)); assert fs, pat; st = [0]
    def g(d=3): st[0] += 1; x = one(fs[st[0] % len(fs)], d).copy(); f = min(600, len(x)//4); x[-f:] *= np.linspace(1, 0, f); return x
    return g
kick, slap, tap, ghost = (rr(SI+"Cajon/"+p) for p in ("Cajon_hit1_mp*", "Cajon_hit2_mp*", "Cajon_hit3_mp*", "Cajon_hit3_p_*"))
clap, shD, shU = rr(SI+"Claps/Clap_rr*"), rr(SI+"Shaker, Small/Mid_ShakerHighFaster_Down*"), rr(SI+"Shaker, Small/Mid_ShakerHighFaster_Up*")
giant = rr(V2+"VSCO 1 Percussion/drums/other/ethnic/giant/hand/*hit_f_*"); stroke = rr(V2+"VSCO 1 Percussion/drums/other/ethnic/giant/hand/*brush*"); click = rr(V2+"VSCO 1 Percussion/drums/snare/drum1/snare1_click*"); wclick = rr(V2+"VSCO 1 Percussion/varWood/wood_click*")
logH, logL = rr(SI+"Slit Drum/LogDrumHi*v2*"), rr(SI+"Slit Drum/LogDrumLo*v2*")
hum = lambda s=.005: R.normal(0, s)

# ------------------------------------------------------------------ score
def at(b):
    """beat -> seconds, off-beats lean back (light swing)"""
    f = b % 1; f = .5+.09 if abs(f-.5) < .01 else f; return (np.floor(b)+f)*B
def n(b, inst, note, d=.5, g=1, pan=0, wet=.2, rel=.08): M.put(at(b)+hum(.004), inst(midi(note) if isinstance(note, str) else note, d*B, rel), g*R.uniform(.9, 1.05), pan, wet)
SUMI = ["A4", "B4", "D5", "F#5"]
HOOK = [(0, "A4", .5), (.5, "B4", .5), (1, "D5", .5), (1.5, "F#5", 1), (2.5, "E5", .5), (3, "D5", 1), (4, "B4", .5), (4.5, "D5", .5), (5, "B4", .5), (5.5, "A4", 1), (6.5, "F#4", .5), (7, "A4", 1),
        (8, "A4", .5), (8.5, "B4", .5), (9, "D5", .5), (9.5, "F#5", 1), (10.5, "A5", .5), (11, "F#5", 1), (12, "E5", .5), (12.5, "D5", .5), (13, "E5", 1), (14, "D5", 1.5)]
CH = [("D2", ["F#3", "A3", "D4"]), ("B1", ["F#3", "A3", "D4"]), ("E2", ["G3", "B3", "D4"]), ("A1", ["G3", "B3", "E4"])]
def groove(b0, b1, g=1, claps=True, comp=True, bass=True, shake=True, skip=()):
    for k in range(int(b0*2), int(b1*2)):
        b = k/2; q = b % 4; bar = int(b//4) % 4; r, c = CH[bar]
        if any(a <= b < z for a, z in skip): continue
        if shake: M.put(at(b)+hum(.003), (shD if k % 2 == 0 else shU)(.3), g*(.115 if k % 2 == 0 else .07)*R.uniform(.8, 1.1), .35, .1)
        if q in (0, 2.5): M.put(at(b), kick(.8), g*(.42 if q == 0 else .30), 0, .08)
        if q in (1, 3): M.put(at(b)+.004, tap(.5), g*.22, -.1, .15)
        if q in (1.5, 3.5): M.put(at(b), ghost(.3), g*.10, .1, .1)
        if claps and q in (1, 3): M.put(at(b)+hum(.004), clap(.5), g*.17, .15, .35)
        if bass:
            m = midi(r); w = {0: m, 1.5: m+7, 2: m, 3: m+7 if m+7 < 48 else m-5, 3.5: m+9}.get(q)
            if w: n(b, bas, w, 1.0 if q != 3.5 else .5, g*.50, 0, .05, .06)
        if comp and q in (.5, 1.5, 2.5, 3.5) or comp and q == 2:
            if q != 2: [n(b, piz, x, .4, g*.10, -.35+.1*i, .3) for i, x in enumerate(c)]
def tune(b0, inst, g, pan=0, tr=0, upto=99, frm=0, wet=.25, leg=1.0, rel=.08):
    for b, x, d in HOOK:
        if frm <= b < upto: n(b0+b-frm, inst, midi(x)+tr, d*leg, g, pan, wet, rel)

# bars 1-2: two people, one meeting. Leo grumbles in thirds, Ava answers, then both at once
def say(t0, notes, inst, g, pan):
    t = t0
    for x, d in notes: M.put(t+hum(.006), inst(midi(x), d*.8, .05), g*R.uniform(.85, 1.05), pan, .22); t += d
say(.10, [("D3", .14), ("F#3", .14), ("E3", .21), ("D3", .14), ("A2", .24), ("B2", .14), ("D3", .22)], bsS, .34, -.55)
say(1.02, [("A4", .12), ("B4", .12), ("D5", .2), ("B4", .12), ("C#5", .12), ("A4", .24), ("F#4", .2)], clS, .22, .55)
say(2.05, [("E3", .13), ("G3", .13), ("F#3", .13), ("D3", .13), ("F3", .12), ("E3", .14)], bsS, .32, -.55)
say(2.30, [("D5", .11), ("C#5", .11), ("D#5", .11), ("B4", .11), ("C5", .11), ("A4", .16)], clS, .21, .55)
for b in range(0, 8): n(b, cel, ["D2", "A2", "D2", "A2", "D2", "A2", "D2", "G#2"][b], .5, .20, 0, .2); 
for b in (1, 3, 5, 7): M.put(at(b), wclick(.3), .07, .3, .3)
# bars 3-4: the question. Everything tiptoes and never lands
for b, x in ((8, "E2"), (10, "B2"), (12, "E2"), (13, "F2"), (14, "F#2")): n(b, cel, x, .8, .24, 0, .2)
for b, x in ((8.5, "B3"), (9.5, "D4"), (10.5, "B3"), (11.5, "D4"), (12.5, "E4"), (13.5, "G4")): n(b, piz, x, .4, .17, .3, .3)
M.put(at(13.5), clS(midi("E4"), .18, .06), .15, .5, .3); M.put(at(14), clL(midi("A#4"), .52, .12), .10, .5, .35)
# bar 5: ink. A hit, a circling harp of ink, then s-u-m-i lands note by note
M.put(16*B, giant(3), .62, 0, .5); n(16, bas, "D1", 3, .5)
for i, x in enumerate(["D4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "B5", "A5", "F#5", "E5", "D5", "B4"]): M.put(16.6*B+i*.098+.004*i, tra(midi(x), .7, .3), .10+.008*i, np.sin(i*.9)*.6, .4)
for i, x in enumerate(SUMI):
    t = 20*B+i*B/4
    M.put(t, marL(midi(x), 1.2, .4), .34, -.3+.2*i, .3); M.put(t, tra(midi(x), 1.6, .5), .13, .3-.2*i, .3); M.put(t, bas(midi(["D2", "B1", "A1", "D2"][i]), .5, .1), .30, 0, .05)
n(21, bas, "D2", 2, .40)
# bars 6-7: under the introduction, only the pulse
groove(22, 28, .72, claps=False); 
for b, x in ((22.5, "A4"), (23, "F#4"), (24.5, "B4"), (25, "G4"), (26.5, "B4"), (27, "E5")): n(b, mar, x, .6, .13, -.3)
# six posters, six stop-time hits: each one the next note of the tune, each in its own material
for i, x in enumerate(["A4", "B4", "D5", "F#5", "E5", "D5"]):
    b = 28+i; n(b, mar, x, .9, .26, -.2); n(b, bas, ["D2", "B1", "G1", "E2", "A1", "D2"][i], .7, .46); M.put(at(b), kick(.6), .34, 0, .1); n(b+.5, piz, midi(x)-5, .3, .11, .4, .3)
# bars 9.. the tune, small, while the voice lists; full when it is quiet
groove(34, 51, .82, claps=False, skip=((49.5, 51),))
for b, x in ((34.5, "D5"), (35.5, "F#5"), (37, "A4"), (38.5, "B4"), (40, "D5"), (41.5, "B4")): n(b, kal, midi(x), .8, .11, .3)
tune(42, mar, .30, -.25, upto=7.6, frm=0); tune(42, tra, .075, .4, upto=7.6, rel=.25)
for b in (43, 45, 47, 49): M.put(at(b), clap(.5), .14, .15, .35)
# bar 13.. the cut: air. Then the two voices unknot
for i in range(6): 
    M.put(T["plan"]+.55+i*.21, bsS(midi(["F3", "D3", "G#3", "E3", "A3", "D3"][i]), .14, .05), .16-.004*i, -.5, .25); M.put(T["plan"]+.65+i*.21, clS(midi(["C5", "G#4", "D#5", "B4", "D5", "A4"][i]), .12, .05), .11, .5, .25)
groove(55, 64, .80, claps=False)
M.put(at(56), kick(.8), .3, 0, .1)
for b, x, d in ((56, "D4", 1.4), (57.5, "F#4", .5), (58, "A4", 1.8)): n(b, clL, midi(x), d, .085, .4, .3, .12); n(b, bsL, midi(x)-12, d, .14, -.4, .3, .12)
for k in range(3): n(58+k*.6, glo, ["A5", "D6", "F#6"][k], 1, .05, .2, .4)
tune(62.5-0, mar, .2, -.2, upto=1.6)
# bars 17-19: something slipped through. Tiptoe
for b, x in ((65, "D2"), (66, "F2"), (67, "E2"), (68, "G#1"), (69, "A1"), (70, "A#1"), (71, "B1"), (72, "C2")): n(b, bas, x, .5, .40, 0, .05)
for b, x in ((65.5, "A3"), (66.5, "C4"), (67.5, "B3"), (68.5, "D4"), (69.5, "E4"), (70.5, "G4"), (71.5, "F#4")): n(b, piz, x, .3, .13, .3, .3)
for b in range(65, 73): M.put(at(b+.5), wclick(.2), .05, -.4, .3)
n(75, bas, "A1", .9, .5); n(75, mar, "E5", .8, .28, -.2); M.put(at(75), kick(.8), .34, 0, .1)
# four ticks = the four notes. Groove answers
for i, x in enumerate(SUMI): n(76+i/2, mar, x, .5, .32, -.2); n(76+i/2, glo, midi(x)+12, 1.2, .075, .3, .35)
n(76, bas, "D2", .9, .42); n(77, bas, "A1", .9, .38); n(78, bas, "B1", .9, .42); n(79, bas, "A1", .9, .38); 
for b in (76, 78, 78.5): M.put(at(b), kick(.6), .26, 0, .1)
for b in (77, 79): M.put(at(b), clap(.5), .14, .15, .35)
for b in np.arange(78, 80, .25): M.put(b*B, tap(.3), .07+.07*(b-78), -.1, .15)
# bars 21-22: the whole band, both voices in unison and octave
M.put(80*B, giant(2), .46, 0, .4); M.put(84*B, giant(3), .62, 0, .45)
groove(80, 87, 1.0); tune(80, marL, .30, -.25, upto=6.6); tune(80, clL, .10, .45, upto=6.6, leg=.9, rel=.05); tune(80, bsL, .15, -.45, tr=-12, upto=6.6, leg=.9, rel=.05); tune(80, piz, .13, .2, upto=6.6)
n(87, bas, "D2", .4, .5); M.put(at(87), clap(.5), .22, 0, .3)
# bar 23: one string, one line, two people breathing together
M.put(88*B, tra(midi("D3"), 1.6, .6), .30, 0, .4)
for b, x, d in ((89, "D4", .9), (90, "F#4", .9), (91, "E4", .9)): n(b, clL, x, d, .075, .4, .35, .12); n(b, bsL, midi(x)-9 if x != "E4" else midi("C#3"), d, .13, -.4, .35, .12)
# the mark: s-u-m-i again, and home
for i, x in enumerate(SUMI):
    t = 92*B+i*.075; M.put(t, marL(midi(x), 2.4, .8), .32, -.3+.2*i, .4); M.put(t, tra(midi(x), 3, 1), .13, .3-.2*i, .45)
t = 92*B+.32
for x, i, g, p in (("D6", glo, .07, .3), ("D5", marL, .30, 0), ("A3", mar, .22, -.3), ("F#4", mar, .2, .3), ("D2", bas, .6, 0)): M.put(t, i(midi(x), 3.2, 1), g, p, .4)
M.put(t, giant(3), .30, 0, .5); M.put(t, clL(midi("A4"), 1.5, .5), .07, .4, .4); M.put(t, bsL(midi("D3"), 1.5, .5), .12, -.4, .4)
n(97.5, piz, "A3", .3, .2, .2, .4); n(98, piz, "D4", .3, .24, -.1, .5); n(98, bas, "D2", .5, .45)   # a small bow

# ------------------------------------------------------------------ sound design: paper, blades, ink, wood
tm = lambda d: np.arange(int(d*SR))/SR
nz = lambda d: R.standard_normal(int(d*SR))
def band(x, lo, hi, o=2): return flt(x, [lo, min(hi, 22000)], "band", o)
def fold(d, dens=900, lo=900, hi=7500):
    """paper: a storm of tiny creases, denser when it bends"""
    x = np.zeros(int(d*SR)); k = R.integers(0, len(x), int(dens*d)); e = np.sin(np.pi*np.linspace(0, 1, len(x)))**.8; np.add.at(x, k, R.standard_normal(len(k))*R.pareto(2.6, len(k))*e[k])
    y = band(x, lo, hi)+.10*band(R.standard_normal(len(x)), 500, 3500)*e*np.std(x)*6; return y/np.abs(y).max()
def sheet(d, up=1):
    """a sheet moving air"""
    t = tm(d); x = np.zeros(len(t)); w = nz(d); 
    for i in range(12):
        u = i/11; f = 180*(9**(u if up > 0 else 1-u)); x += band(w, f*.7, f*1.5)*np.exp(-((t/d-u*.9-.05)/.16)**2)
    x += .12*fold(d, 500)*np.abs(x).max(); return x/np.abs(x).max()
def snip(g=1):
    a = band(nz(.10), 2800, 9500)*np.linspace(0, 1, int(.10*SR))**2*.35; m = tm(.16); ring = sum(np.sin(2*np.pi*f*m)*np.exp(-m/d)*w for f, d, w in ((3170, .030, .5), (5230, .022, .4), (7910, .012, .3)))
    b = np.zeros(int(.16*SR)); b[:len(b)] = ring*.35; c = band(nz(.02), 1500, 12000)*np.exp(-tm(.02)/.004); b[:len(c)] += c; return np.concatenate([a, b])*g
def drop(f0, f1, d=.09): t = tm(d); f = f0+(f1-f0)*(t/d)**.6; return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t/(d*.35))*np.clip(t/.002, 0, 1)
def bristle(d, rate=9):
    t = tm(d); s = np.abs(np.sin(np.pi*rate*t+.8*np.sin(5*t)))**.6; x = band(nz(d), 700, 5200)*s+.4*fold(d, 700, 2000, 9000)*s; return x*np.clip(t/.03, 0, 1)*np.clip((d-t)/.08, 0, 1)/np.abs(x).max()
def flutter(t0, k, st, g=.05, pan0=-.5, pan1=.5):
    for i in range(k): F.put(t0+i*st+hum(.003), fold(.06, 1600, 1400+R.uniform(-300, 900), 8000)*np.exp(-tm(.06)/.018), g*R.uniform(.6, 1.1), pan0+(pan1-pan0)*i/max(1, k-1), .15)
f = F.put
flutter(.12, 14, .035); f(.05, bristle(2.7, 4.2), .035, 0, .1)                                       # type stands up, brush draws the talk
f(T["ask"]-.12, sheet(.65), .20, 0, .2); f(T["ask"]+.15, bristle(.75, 12), .07, .4, .15); flutter(T["ask"]+.42, 7, .03); flutter(T["ask"]+.6, 9, .03)
f(T["ask"]+1.12, logL(1), .40, .45, .25); f(T["ask"]+1.12, drop(300, 150, .12), .10, .45, .1); f(T["ask"]+1.38, logL(.6), .10, .45, .25)   # the dot
t = tm(.34); f(T["drop"]-.1, (np.sin(2*np.pi*np.cumsum(170+1050*(t/.34)**2.4)/SR)*.6+band(nz(.34), 500, 2600)*.25)*np.sin(np.pi*(t/.34)**1.6), .15, .4, .15)
f(T["drop"]+.2, sheet(.3), .07, .2, .1); f(T["splat"], band(nz(.35), 90, 900)*np.exp(-tm(.35)/.06), .28, 0, .3)
for i in range(11): f(T["splat"]+.06+i*.038+abs(hum(.02)), drop(R.uniform(500, 1100), R.uniform(1200, 2400), .06), .055*R.uniform(.5, 1), R.uniform(-.8, .8), .35)
for i in range(4): f(20*B+i*B/4, fold(.09, 1500), .07, -.3+.2*i, .2)                                 # letters touch down
flutter(T["word"]+3.15, 20, .018, .035)
r = T["remix"]                                                                                           # each poster sounds like what it is made of
f(r-.02, stroke(1), .55, 0, .3); f(r, bristle(.36, 5), .13, 0, .2)                                     # brush
for i in range(4): f(r+B+i*.035, glo(midi(["D5", "A5", "D6", "F#6"][i]), .8, .3), .06, -.4+.27*i, .4)    # rings
for i in range(12): f(r+2*B+i*.027, (logH if i % 3 else logL)(.25), .10*R.uniform(.6, 1), -.6+.1*i, .2) # beads
for i in range(9): f(r+3*B+i*.04, kal(midi(["A5", "B5", "D6", "F#6"][i % 4])-12, .3, .1), .07, .6-.14*i, .25)   # letters
f(r+4*B, one(glob.glob(SI+"Guiro/**/guiro_short3.wav", recursive=True)[0], .5), .16, -.2, .2)           # stripes
f(r+5*B, slap(1), .34, 0, .3); f(r+5*B, stroke(1), .3, .1, .3)                                          # ink again
f(T["bar"], bristle(.5, 6), .08, 0, .15); f(T["bar"]+.45, fold(.45, 800), .10, 0, .2); f(T["bar"]+.93, tap(.4), .12, 0, .2)
for i, d in enumerate([.98, 1.7, 2.45, 3.5]): f(T["bar"]+d, sheet(.26, -1), .10, -.5+.33*i, .15); f(T["bar"]+d+.27, fold(.12, 1500)*np.exp(-tm(.12)/.04), .14, -.5+.33*i, .15)
for i in range(4): f(45*B+i*B/2-.42, sheet(.38), .07, -.4+.1*i, .1); f(45*B+i*B/2, tap(.4), .24, -.45+.12*i, .15); f(45*B+i*B/2, piz(midi(SUMI[i])-12, .3, .1), .11, -.45+.12*i, .25)
for i, ch in enumerate("Turn this into one plan."):                                                      # a wooden typewriter
    if ch != " ": f(T["bar"]+5.2+(i+1)*.92/24, click(.2), .085*R.uniform(.6, 1.1), -.35+.02*i, .15)
f(50*B, slap(.5), .34, .45, .15); f(50*B, logH(.5), .14, .45, .2)                                       # the finger
for i in range(5): f(T["cut"]+.05+i*.118, snip(), .24-.01*i, -.8+.4*i, .15)
t = .62; f(T["cut"]+.36, fold(t, 5200, 700, 9000), .20, 0, .2); f(T["cut"]+.42, sheet(.55), .16, 0, .2)  # page comes apart
f(T["plan"]+.42, sheet(.4), .12, 0, .15); f(T["plan"]+.86, fold(.12, 1500), .10, 0, .15)
gl = one(ROOT+"/vcsl/Chordophones/Zithers/Dan Tranh/Gliss/Gliss_Dwn_Slw_mf_2.wav", 2.2); f(T["plan"]+.66, gl[:int(1.5*SR)]*np.clip((1.5-tm(1.5))/.5, 0, 1), .10, .1, .3)     # the knot runs out
f(T["plan"]+.62, bristle(1.35, 7), .06, 0, .1); flutter(T["plan"]+.85, 9, .03, .04)
for i in range(3): f(T["plan"]+2.75+i*.25, tap(.3), .13, -.5, .2); flutter(T["plan"]+2.8+i*.25, 14, .012, .022)
f(T["miss"]+.02, sheet(.62), .17, 0, .15)
u = np.linspace(0, 1, 12); 
for i, q in enumerate(T["miss"]+.38+1.72*(.5-np.sin(np.arcsin(1-2*u)/3))): f(q, wclick(.2), .09, .5-.08*i, .2); f(q, fold(.05, 1800)*np.exp(-tm(.05)/.015), .06, .5-.08*i, .1)   # the wheel slows
flutter(T["miss"]+.52, 17, .022, .035); s0 = T["miss"]+.3
f(s0+2.05, fold(.5, 2600, 1200, 8000), .12, .1, .15); f(s0+2.05, one(glob.glob(SI+"Guiro/**/guiro_short.wav", recursive=True)[0], .5), .05, .2, .15)
f(s0+3.44, snip(), .36, -.3, .15); f(T["paste"]+.05, sheet(.55), .15, 0, .15)
f(75*B, slap(.6), .34, 0, .2); f(75*B, fold(.10, 1800), .12, 0, .15)
for i in range(4): f(T["tick"]+i*B/2, bristle(.17, 4), .075, .4, .15)
x = one(SI+"Suspended Cymbal 1/susCymb1_cresc_1.5s.wav", 3); k = int(np.argmax(np.abs(x))); f(T["slogan"]-k/SR, x[:k+int(.5*SR)]*np.r_[np.ones(k), np.linspace(1, 0, int(.5*SR))], .10, 0, .3)
f(T["slogan"]-.46, sheet(.48), .15, 0, .15); f(T["slogan"], slap(.6), .26, 0, .3); f(84*B, one(SI+"Slapstick/slapstick_quiet_rr1.wav", .5), .18, 0, .35); f(84*B-.28, sheet(.3), .13, 0, .1)
f(T["end"]-.42, fold(.38, 2200, 600, 6000), .12, 0, .15); f(T["end"]-.40, fall(midi("A3"), .5, .1), .07, 0, .3)
f(T["end"]+.55, bristle(1.0, 5), .055, 0, .1); flutter(92*B-.02, 4, .08, .05); flutter(T["end"]+2.05, 8, .025, .035)

# ------------------------------------------------------------------ the voice: one take, only the silences are longer
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "assets/audio/voiceover_take.mp3", "-ac", "1", "-ar", str(SR), "/tmp/_vo.wav"], check=True)
vo, _ = sf.read("/tmp/_vo.wav"); V = np.zeros(NS); act = np.zeros(NS)
#        take in, take out, film time of the first sound
LINES = [(.05, 1.84, .90), (2.28, 4.01, 4.00), (4.64, 5.61, 8.80), (6.10, 9.22, 10.42), (9.60, 12.98, 15.12), (13.36, 15.75, 21.95), (16.21, 17.50, 25.08), (17.95, 20.22, 27.55), (20.69, 21.51, 33.55), (21.78, 22.53, 35.12), (22.96, 23.66, 39.05)]
for i, (a, z, t0) in enumerate(LINES):
    pa = min(.16, (a-(LINES[i-1][1] if i else 0))/2); pz = min(.24, ((LINES[i+1][0] if i+1 < len(LINES) else len(vo)/SR)-z)/2)
    x = vo[int((a-pa)*SR):int((z+pz)*SR)].copy(); e = int(.012*SR); x[:e] *= np.linspace(0, 1, e); x[-e:] *= np.linspace(1, 0, e); j = int((t0-pa)*SR); V[j:j+len(x)] += x; act[int((t0-.02)*SR):int((t0+z-a)*SR)] = 1
V = sosfiltfilt(butter(2, 70, "high", fs=SR, output="sos"), V)        # rumble only: no compressor, no reverb, no colour

# ------------------------------------------------------------------ mix
mu, fx = M.out(), F.out(); meter = pyln.Meter(SR); lk = meter.integrated_loudness
mu += .45*sosfiltfilt(butter(1, 2200, "high", fs=SR, output="sos"), mu, axis=0)     # a little air
mu *= 10**((-17.5-lk(mu))/20); fx = np.tanh(fx/np.abs(fx).max()*2.6)/2.6; fx *= 10**((-20.5-lk(fx))/20)   # small paper sounds come up, hits stay put
k = np.r_[act[int(.12*SR):], np.zeros(int(.12*SR))]; a_, r_ = np.exp(-1/(.07*SR)), np.exp(-1/(.32*SR)); e = np.zeros(NS); q = 0.0
for i in range(NS): q = k[i]+(q-k[i])*(a_ if k[i] > q else r_); e[i] = q
bed = mu+fx; vv = np.stack([V, V], 1); vv *= 10**((-16.0-lk(vv[act > 0]))/20)
bed_p = [mu, fx]; pres = sosfiltfilt(butter(1, [1200, 4200], "band", fs=SR, output="sos"), mu, axis=0); mu = mu-pres*(.30*e)[:, None]
# the band leans back when someone speaks: just enough that every line sits 11 dB above it
db = lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9); depth = np.zeros(NS)
for i, (a, z, t0) in enumerate(LINES):
    u, w = int(t0*SR), int((t0+z-a)*SR); need = 11-(db(vv[u:w])-db((mu+fx)[u:w])); lo = int(((LINES[i-1][2]+LINES[i-1][1]-LINES[i-1][0]+t0)/2)*SR) if i else 0; hi = int(((t0+z-a+LINES[i+1][2])/2)*SR) if i+1 < len(LINES) else NS
    depth[lo:hi] = np.clip(need, 3.5, 13)
depth = sosfiltfilt(butter(1, 2.0, "low", fs=SR, output="sos"), depth); g = 10**(-depth*e/20); mu *= g[:, None]; fx *= (g**.6)[:, None]
fade = np.ones(NS); fade[-int(.5*SR):] = np.linspace(1, 0, int(.5*SR))**1.5; mu *= fade[:, None]; fx *= fade[:, None]
from scipy.ndimage import minimum_filter1d, maximum_filter1d, uniform_filter1d
def ceiling(x, room):
    """slow look-ahead gain that keeps |x| under `room` (array)"""
    pk = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)[:NS*4].reshape(-1, 4).max(1); need = np.minimum(1, room/np.maximum(pk, 1e-9)); w = int(.005*SR)
    return uniform_filter1d(uniform_filter1d(minimum_filter1d(need, 4*w+1), 2*w+1), 2*w+1)
# loudness of the whole film; the voice gets ONE constant gain, the bed makes way for peaks
C = 10**(-1.3/20); mu0, fx0 = mu, fx
from scipy.ndimage import gaussian_filter1d
def ride(x, top):
    """a hand on the fader: the few syllables that jump out are eased down over ~60 ms, waveform untouched"""
    p = maximum_filter1d(np.abs(x).max(1), int(.030*SR)); r = np.minimum(1, top/np.maximum(p, 1e-9)); return gaussian_filter1d(minimum_filter1d(r, int(.030*SR)), .010*SR)
g = 1.0
for _ in range(6):
    r = ride(vv*g, .70); g *= 10**((-16.0-lk((mu0+fx0)*g+vv*g*r[:, None]))/20)
r = ride(vv*g, .70); vv = vv*g*r[:, None]; mu = mu0*g; fx = fx0*g
print("voice ride: max -%.1f dB, active %.1f%% of speech, peak %.2f" % (-20*np.log10(r.min()), 100*(r[act > 0] < .97).mean(), np.abs(vv).max())); room = np.maximum(C-uniform_filter1d(minimum_filter1d(-np.abs(vv).max(1), 481), 241)*-1, .1); lim = ceiling(mu+fx, room)
print("bed limiter max %.1f dB" % (-20*np.log10(lim.min())))
stems = {"music": mu*lim[:, None], "sfx": fx*lim[:, None], "voice": vv}
for n_, x in stems.items(): sf.write(f"assets/audio/{n_}.flac", x, SR, subtype="PCM_16")
mix = sum(stems.values()); sf.write("/tmp/_mix.wav", mix, SR, subtype="PCM_24")
sil = stems["music"]+stems["sfx"]; d = [20*np.log10(np.sqrt((stems["voice"][int(t0*SR):int((t0+z-a)*SR)]**2).mean())/np.sqrt((sil[int(t0*SR):int((t0+z-a)*SR)]**2).mean())) for a, z, t0 in LINES]
print("LUFS mix %.1f music %.1f sfx %.1f voice(active) %.1f  peak %.2f dBFS" % (lk(mix), lk(stems["music"]), lk(stems["sfx"]), lk(stems["voice"][act > 0]), 20*np.log10(np.abs(mix).max())))
print("voice over bed, dB per line:", np.round(d, 1)); print("gaps between lines, s:", [round(LINES[i+1][2]-(LINES[i][2]+LINES[i][1]-LINES[i][0]), 2) for i in range(len(LINES)-1)])
