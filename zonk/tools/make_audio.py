"""Zonk soundtrack: a waltz that falls asleep. Reads the cue sheet straight from assets/film/scenes.js.
  SAMPLES=/path/with/vcsl+vsco-2-ce python3 tools/make_audio.py  ->  assets/audio/{music,sfx}.flac + tags in index.html
Temporary sound: recorded CC0 instruments plus synthesis, no paid service.
"""
import re, numpy as np, pyloudnorm as pyln, soundfile as sf
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve, resample_poly
from scipy.ndimage import minimum_filter1d, uniform_filter1d
from sampler import *
T = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", re.search(r"const T = \{(.*?)\}", open("assets/film/scenes.js").read())[1])}
R = np.random.default_rng(5); DUR = T["dur"]; NS = int(DUR*SR)
flt = lambda x, f, k, o=2: sosfilt(butter(o, f, k, fs=SR, output="sos"), x)
class Bus:
    def __init__(s): s.d = np.zeros((NS+SR*4, 2)); s.w = np.zeros((NS+SR*4, 2))
    def put(s, t, x, g=1.0, pan=0.0, wet=.2):
        i = int(round(t*SR)); x = x[-i:] if i < 0 else x; i = max(i, 0); a = (pan+1)*np.pi/4; y = np.outer(x, [np.cos(a), np.sin(a)])*g*1.414; n = min(len(y), len(s.d)-i)
        if n > 0: s.d[i:i+n] += y[:n]; s.w[i:i+n] += y[:n]*wet
    def out(s):
        """a bedroom with the door open: soft, a bit longer than it should be"""
        n = int(1.6*SR); t = np.arange(n)/SR; o = s.d.copy()
        for c in (0, 1):
            ir = np.random.default_rng(40+c).standard_normal(n)*np.exp(-t/.34); ir = flt(flt(ir, 3600, "low"), 200, "high"); ir[:int(.016*SR)] = 0; o[:, c] += fftconvolve(s.w[:, c], ir/np.sqrt((ir**2).sum()))[:len(o)]
        return o[:NS]
M, F = Bus(), Bus(); f = F.put
mar = Inst(SI+"Marimba/*_soft_*.wav"); kal = Inst(ROOT+"/vcsl/Idiophones/Plucked Idiophones/Kalimba, Kenya/*.wav"); glo = Inst(SI+"Glockenspiel/*soft*.wav")
bsS = Inst(V2+"Woodwinds/Bassoon/stac/*_v1_*.wav"); bsL = Inst(V2+"Woodwinds/Bassoon/vib/*_v1_*.wav"); clL = Inst(V2+"Woodwinds/Clarinet/susLong/*_v1_*.wav"); clS = Inst(V2+"Woodwinds/Clarinet/stac/*_v1_*.wav")
bas = Inst(V2+"Strings/Solo Contrabass/Pizz/*_v1_*.wav"); piz = Inst(V2+"Strings/Violin Section/Pizz/*_v1_*.wav"); tra = Inst(ROOT+"/vcsl/Chordophones/Zithers/Dan Tranh/Normal/*_mf_*.wav", r"^([A-Gb]#?\d)_")
def rr(p, d=3):
    fs = sorted(glob.glob(p)); assert fs, p; st = [0]
    def g(): st[0] += 1; x = raw(fs[st[0] % len(fs)])[:int(d*SR)].copy(); k = min(900, len(x)//4); x[-k:] *= np.linspace(1, 0, k); return x
    return g
G_ = V2+"VSCO 1 Percussion/"; giant = rr(G_+"drums/other/ethnic/giant/hand/*hit_mp*"); brush = rr(G_+"drums/other/ethnic/giant/hand/*brush*"); wclick = rr(G_+"varWood/wood_click*", .4); click = rr(G_+"drums/snare/drum1/snare1_click*", .3)
logL, logH = rr(SI+"Slit Drum/LogDrumLo*v1*", 1), rr(SI+"Slit Drum/LogDrumHi*v1*", 1); tap = rr(SI+"Cajon/Cajon_hit3_p_*", .6)

# ---------------------------------------------------------------- the waltz
def n(t, i, x, d, g, pan=0, wet=.3, rel=.1): M.put(t+R.normal(0, .005), i(midi(x), d, rel), g*R.uniform(.9, 1.06), pan, wet)
CH = {"G": ("G1", "B3", "D4"), "C": ("C2", "C4", "E4"), "D": ("D2", "A3", "C4"), "Em": ("E1", "B3", "E4"), "Am": ("A1", "C4", "E4")}
def bar(t, d, ch, mel=(), g=1, lead=kal, lg=.26, pah=True, dbl=None, hold=.9):
    """one bar of three beats: oom, pah, pah, and the tune on top (beat, note)"""
    b = d/3; r, a, c = CH[ch]; n(t, bas, r, b*1.6, .42*g, 0, .1)
    if pah:
        for k in (1, 2): n(t+k*b+.012*k, piz, a, b*.5, .12*g, -.3); n(t+k*b+.012*k, piz, c, b*.5, .10*g, -.2)
    for q, x in mel:
        n(t+q*b, lead, x, b*hold, lg*g, .22, .4, .4)
        if dbl: n(t+q*b, dbl, x, b*hold, lg*g*.35, .3, .5, .4)
# three sheep, three bars, wide awake: a skipping clarinet
bar(T["j1"]-.98, .98, "G", [(0, "D5"), (2, "G5")], .55, clS, .20)
bar(T["j1"], T["j2"]-T["j1"], "G", [(0, "B5"), (1, "A5"), (1.5, "G5"), (2, "D5")], .9, clS, .20)
bar(T["j2"], T["j3"]-T["j2"], "C", [(0, "C6"), (1, "B5"), (1.5, "A5"), (2, "E5")], .85, clS, .19)
bar(T["j3"], T["sit"]-T["j3"], "D", [(0, "A5"), (1, "G5"), (2, "F#5")], .8, clS, .18)   # and it never resolves
n(T["sit"], bsL, "D#3", .45, .20, 0, .3); n(T["sit"]+.02, bas, "D#2", .6, .4)
# still awake? the sheep speaks bassoon
def say(t, L, g=.24, p=.1):
    for x, d in L: M.put(t, bsS(midi(x), d*.85, .06), g*R.uniform(.9, 1.1), p, .25); t += d
say(T["ask"]+.12, [("G2", .26), ("A2", .2), ("E3", .38)]); say(T["book"]+.62, [("E3", .24), ("D3", .17), ("B2", .17), ("A2", .22), ("G2", .5)], .22)
for t, x in ((7.45, "C4"), (7.9, "C4")): n(t, piz, x, .3, .10)
# the lullaby. the same eight notes at every cover, each time slower
W1 = [(0, "D5"), (1, "B4"), (2, "G4")]; W2 = [(0, "E5"), (1.5, "D5"), (2, "C5")]; W3 = [(0, "B4"), (1, "A4"), (2, "F#4")]; W4 = [(0, "G4")]
bar(9.25, T["c1"]-9.25, "D", [(1, "A4"), (2, "C5")], .55)
bar(T["c1"], T["c2"]-T["c1"], "G", W1, 1, dbl=glo); bar(T["c2"], T["c3"]-T["c2"], "C", W2, .95, dbl=glo); bar(T["c3"], T["page"]-T["c3"], "Am", [(0, "C5"), (1, "B4"), (2, "A4")], .9, dbl=glo)
bar(T["page"], 1.95, "D", W3, .8, dbl=glo); bar(T["page"]+1.95, 2.2, "G", [(0, "G4"), (1.55, "D5")], .6)       # notes go missing
n(T["b2"]+.55, kal, "B4", .8, .13, .2, .5, .5); n(T["b2"]+.6, bas, "C2", 1, .25)
# falling: no floor, no bass. clarinet and bassoon breathe, the harp trickles down
g0 = T["fall"]
for i, x in enumerate(["B5", "A5", "G5", "E5", "D5", "B4", "A4", "G4", "E4", "D4", "B3", "A3", "G3"]): n(g0+.12+i*.10+i*i*.006, tra, x, 1.2, .14, .6-.1*i, .6, .8)
for t, d, a, b in ((g0+.7, 1.7, "E4", "G3"), (g0+2.1, 1.7, "D4", "F#3")): n(t, clL, a, d, .085, .4, .6, .7); n(t, bsL, b, d, .10, -.4, .6, .7)
for i, x in enumerate(["B4", "E5", "G5", "D5", "A4", "D5", "F#5"]): n(g0+1.45+i*.33, kal, x, 1, .13, .3*(-1)**i, .6, .7)
# zonk
L = T["land"]; [n(L+.02*i, *a) for i, a in enumerate(((bas, "G1", 1.6, .55), (mar, "G3", 1.6, .26), (mar, "B3", 1.6, .22), (mar, "D4", 1.6, .22)))]
for i, x in enumerate(["D5", "B4", "G4"]): n(T["tag"]+i*.5, kal, x, 1, .26, .2, .5, .6); n(T["tag"]+i*.5, glo, x.replace("4", "5") if "4" in x else x, 1, .05, .3, .6, .6)
n(T["tag"], bas, "C2", 1.2, .34); n(T["tag"]+.5, piz, "C4", .4, .1); n(T["tag"]+1, piz, "E4", .4, .09)
n(T["sheep"]+.25, bas, "D2", 1.4, .32); n(T["sheep"]+.35, kal, "A4", 1, .20, .2, .5, .6); n(T["sheep"]+.95, kal, "F#4", 1, .17, .2, .5, .6)
# lights out. one long pause, then the last note
n(T["click"]+1.15, kal, "G4", 2, .20, .1, .7, 1); n(T["click"]+1.16, bas, "G1", 1.6, .26); n(T["click"]+1.75, glo, "D6", 1.4, .035, .3, .8, 1)

# ---------------------------------------------------------------- sound design: wool, paper, springs, a clock
tm = lambda d: np.arange(int(d*SR))/SR
nz = lambda d: R.standard_normal(int(d*SR)); band = lambda x, a, b: flt(x, [a, b], "band")
def fold(d, dens=900, lo=700, hi=6000):
    x = np.zeros(int(d*SR)); k = R.integers(0, len(x), int(dens*d)); e = np.sin(np.pi*np.linspace(0, 1, len(x)))**.8; np.add.at(x, k, R.standard_normal(len(k))*R.pareto(2.6, len(k))*e[k]); y = band(x, lo, hi); return y/np.abs(y).max()
def air(d, a=200, b=900, p=.5):
    t = tm(d); w = nz(d); x = np.zeros(len(t))
    for i in range(10): u = i/9; fr = a*(b/a)**u; x += band(w, fr*.7, fr*1.5)*np.exp(-((t/d-u*.9-.05)/.18)**2)
    return x/np.abs(x).max()
def puff(d=.22): t = tm(d); x = band(nz(d), 150, 1300)*np.exp(-t/(d*.3)); return x/np.abs(x).max()          # wool landing
def boing(f0, f1, d, wob=9): t = tm(d); fr = f1+(f0-f1)*np.exp(-t*5)+f1*.10*np.sin(2*np.pi*wob*t)*np.exp(-t*2.6); ph = 2*np.pi*np.cumsum(fr)/SR; return (np.sin(ph)+.3*np.sin(2*ph))*np.exp(-t/(d*.3))*np.clip(t/.004, 0, 1)
def breath(d, up): t = tm(d)/d; x = band(nz(d), 240 if up else 160, 1100 if up else 620)*np.sin(np.pi*t)**1.4; r = 1+.75*np.sign(np.sin(2*np.pi*np.cumsum(np.full(len(t), 27 if up else 0))/SR)) if up else 1; return flt(x*r, 1400, "low")/np.abs(x).max()
# night outside: two crickets who disagree
for s0, fr, per, pan in ((.25, 4350, .92, -.75), (.6, 4720, 1.21, .8)):
    t = s0
    while t < DUR-.3:
        lev = 1 if t < T["ask"] else .5 if t < T["c1"] else 0 if t < T["click"]+.35 else 1.3
        if lev:
            for k in range(3): c = tm(.034); f(t+k*.052, np.sin(2*np.pi*fr*c)*np.sin(np.pi*c/.034)**2, .020*lev, pan, .5)
        t += per*R.uniform(.93, 1.08)
for i in range(4): f(.06+i*.46, wclick() if i % 2 else logH(), .16 if i % 2 else .09, .1, .35)                    # tick, tock
f(.03, boing(240, 520, .3, 14), .13, 0, .3); f(.05, fold(.12, 900, 1500, 7000), .05); f(1.10, puff(.1), .06)     # an eye pops open
f(T["back"]-.1, air(1.3, 900, 160), .16, 0, .3); f(T["back"]+.75, puff(.4), .10, 0, .3)
for i, j in enumerate(("j1", "j2", "j3")):
    t = T[j]; f(t-.56, air(.5, 220, 800), .07, -.6, .2); f(t-.05, logL(), .20, .1, .25); f(t-.05, fold(.10, 1300), .07, .2); f(t+.02, boing(300-40*i, 700-90*i, .32, 12), .06, .3, .3); f(t+.62, puff(.12), .09, .8, .3)
f(T["sit"]-.62, air(.6, 700, 180), .08, -.3); f(T["sit"], puff(.3), .34, 0, .25); f(T["sit"], giant(), .22, 0, .3); f(T["sit"]+.02, boing(260, 96, .9, 7), .20, 0, .25)
f(T["ask"]-.25, air(.4, 300, 1100), .09, 0, .2)
flutter = lambda t0, k, st, g=.05: [f(t0+i*st+R.normal(0, .004), fold(.05, 1500, 900, 5000)*np.exp(-tm(.05)/.016), g*R.uniform(.6, 1.1), -.4+.8*i/k, .2) for i in range(k)]
flutter(T["ask"]+.1, 11, .045); flutter(T["book"]+.55, 19, .035)
f(T["book"]+.05, fold(.4, 1500), .13, 0, .2); f(T["book"]+.12, puff(.2), .10); f(T["book"]+.72, glo(midi("E6"), .4, .3), .06, .15, .4); f(T["book"]+.80, click(), .08, .15)     # glasses
f(T["c1"]-.7, air(.72, 180, 700), .16, 0, .2)
f(T["c1"], giant(), .22, 0, .3); [f(T["c1"]+.02+i*.035+R.uniform(0, .02), logH() if i % 3 else tap(), .10*np.exp(-i*.12), R.uniform(-.7, .7), .2) for i in range(11)]; [f(T["c1"]+.3+i*.24, tap(), .05, .1+i*.1, .2) for i in range(4)]
for c, d, g in (("c2", .62, .36), ("c3", .8, .46)): f(T[c]-d, air(d, 500, 140), .13, 0, .2); f(T[c], giant(), g, 0, .35); f(T[c], puff(.35), .22, 0, .2); f(T[c]+.01, fold(.2, 1500), .10)
[f(T["c2"]+.1+i*.05, fold(.05, 1500), .05, .2) for i in range(6)]; f(T["c2"]+1.5, puff(.08), .03, .3)               # one feather lands on tax law
[f(T["c3"]-.02+i*.055, tap(), .055, -.4+.4*(i % 3), .2) for i in range(12)]
f(T["page"]-.15, fold(.9, 1300, 500, 5000), .18, 0, .25); f(T["page"]-.1, air(.7, 250, 800), .10); flutter(T["page"]+.2, 44, .033, .028)
for r in range(4):                                                                                                       # letters nod off, one soft knock each
    for i in range([9, 12, 11, 11][r]): f(T["doze"]+(3-r)*.30+((i*7) % 11)*.095+.46, logL() if i % 4 == 0 else tap(), .085*R.uniform(.5, 1.1), -.6+1.2*i/11, .3)
for t, g in ((T["b1"], .07), (T["b2"], .10)): f(t-.3, air(.34, 500, 160), g); f(t, puff(.2), g)
f(T["shut"]-.62, air(.62, 420, 110), .15, 0, .2); f(T["shut"], puff(.5), .26, 0, .4); f(T["shut"], giant(), .20, 0, .4)
f(T["fall"]-.05, air(1.9, 1100, 130), .22, 0, .4); f(T["fall"]+1.3, air(2.2, 260, 210), .05, 0, .5)
f(L-1.05, air(1.0, 150, 620), .16, 0, .3); f(L, giant(), .55, 0, .4); f(L, puff(.5), .36, 0, .3); f(L+.03, boing(150, 62, 1.3, 5.5), .34, 0, .2)
flutter(T["tag"], 30, .035, .028); f(T["tag"]+.25, fold(.3, 200, 300, 2500), .05, .4)
f(T["sheep"]-1.2, air(1.2, 500, 180), .06, .1, .4); f(T["sheep"], puff(.3), .26, 0, .3); f(T["sheep"]+.02, boing(230, 120, .6, 7), .13, 0, .25); M.put(T["sheep"]+.08, bsS(midi("G2"), .16, .06), .16, .1, .3)
f(T["click"]-.28, fold(.24, 300, 1200, 5000), .05, .4); f(T["click"]-.01, click(), .42, .35, .25); f(T["click"]-.01, wclick(), .30, .35, .25); f(T["click"]+.16, glo(midi("B5"), .2, .1), .02, .35, .3)
for i in range(3): t = T["land"]+.9+i*(2*np.pi/1.7); [f(t+a, breath(d, u), g*(1 if i == 0 else .9), -.35, .25) for a, d, u, g in ((0, 1.25, 1, .055), (1.6, 1.3, 0, .06))]       # he breathes with the picture

# ---------------------------------------------------------------- mix
mu, fx = M.out(), F.out(); lk = pyln.Meter(SR).integrated_loudness
mu *= 10**((-18-lk(mu))/20); fx = np.tanh(fx/np.abs(fx).max()*2.2)/2.2; fx *= 10**((-22.5-lk(fx))/20)
def duck(t0, t1, db, a=.04, r=.5): t = np.arange(NS)/SR; e = np.clip((t-t0+a)/a, 0, 1)*np.clip((t1+r-t)/r, 0, 1); return 10**(-db*e/20)
mu *= duck(T["click"], T["click"]+.9, 40, .02, .2)[:, None]                                                     # lamp off, band off
fade = np.ones(NS); k = int(.7*SR); fade[-k:] = np.linspace(1, 0, k)**1.5; mix = mu+fx
g = 10**((-16-lk(mix))/20); pk = np.abs(resample_poly(mix*g, 4, 1, axis=0)).max(1)[:NS*4].reshape(-1, 4).max(1); need = np.minimum(1, 10**(-1.4/20)/np.maximum(pk, 1e-9)); w = int(.005*SR)
lim = uniform_filter1d(uniform_filter1d(minimum_filter1d(need, 4*w+1), 2*w+1), 2*w+1)*fade
st = {"music": mu*g*lim[:, None], "sfx": fx*g*lim[:, None]}
for a, x in st.items(): sf.write(f"assets/audio/{a}.flac", x, SR, subtype="PCM_16")
m = sum(st.values()); db = lambda x: 20*np.log10(np.sqrt((x**2).mean())+1e-9)
print("LUFS %.1f peak %.2f limiter %.1f dB" % (lk(m), 20*np.log10(np.abs(m).max()), -20*np.log10(lim[:NS-k].min())))
print(" | ".join(f"{t}:{db(st['music'][t*SR:(t+1)*SR]):.0f}/{db(st['sfx'][t*SR:(t+1)*SR]):.0f}" for t in range(int(DUR))))
h = open("index.html").read(); h = re.sub(r"(<!-- SFX:START -->).*?(<!-- SFX:END -->)", lambda q: q[1]+"\n"+"".join(f'      <audio id="a-{a}" src="assets/audio/{a}.flac" data-start="0" data-duration="{DUR:g}" data-track-index="{10+i}" data-volume="1"></audio>\n' for i, a in enumerate(st))+"      "+q[2], h, flags=re.S); open("index.html", "w").write(h)
