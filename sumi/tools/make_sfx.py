"""Temporary sound: paper, scissors, brush, wood. All synthesised, license-free, deterministic.
Writes assets/sfx/*.wav and places every cue in index.html between the AUDIO markers.
Usage: python3 tools/make_sfx.py
"""
import re, wave
import numpy as np
from scipy.signal import butter, sosfilt, sosfiltfilt
SR = 48000; R = np.random.default_rng(4); OUT = "assets/sfx/"; made = {}
T = lambda d: np.arange(int(SR*d))/SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, min(hi, 23000)], "band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def nz(d): return R.standard_normal(int(SR*d))
def env(d, a, dec): t = T(d); return np.clip(t/a, 0, 1)*np.exp(-np.clip(t-a, 0, None)/dec)
def hump(d, p=.5, k=2.0): t = T(d)/d; return np.where(t < p, (t/p)**k, ((1-t)/(1-p))**k)
def save(n, x, g):
    x = np.asarray(x, float); f = min(len(x)//4, 240); x[-f:] *= np.linspace(1, 0, f); x = x/np.abs(x).max()*g
    with wave.open(OUT+n+".wav", "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype("<i2").tobytes())
    made[n] = len(x)/SR
def place(d, parts):
    o = np.zeros(int(SR*d))
    for at, x in parts:
        i = int(at*SR); x = x[:max(0, len(o)-i)]; o[i:i+len(x)] += x
    return o
def wood(f, d=.5):
    t = T(d); return (np.sin(2*np.pi*f*t)*np.exp(-t/.13) + .35*np.sin(2*np.pi*f*3.93*t)*np.exp(-t/.035) + .12*np.sin(2*np.pi*f*9.2*t)*np.exp(-t/.012))*np.clip(t/.0015, 0, 1) + .05*lp(nz(d), 2500)*np.exp(-t/.006)
def swish(d, f0, f1, p=.5):
    n = int(SR*d); o = np.zeros(n); x = R.standard_normal(n); B = 14
    for i in range(B):
        c = f0*(f1/f0)**(i/(B-1)); u = np.linspace(0, B-1, n); o += bp(x, c*.75, c*1.35)*np.clip(1-abs(u-i), 0, 1)
    return o*hump(d, p)
def paper(d=.09, f=3200): return bp(nz(d), f*.6, f*2.2)*env(d, .002, d*.22)*(1+.8*np.sign(np.sin(T(d)*2*np.pi*170)))
def thud(f=110, d=.22): t = T(d); return np.sin(2*np.pi*(f*t+f*.05*(1-np.exp(-t/.02))))*np.exp(-t/.05)+.35*lp(nz(d), 1400)*np.exp(-t/.012)
def scratch(d, rate=11): t = T(d); return bp(nz(d), 1800, 6500)*(.35+.65*np.abs(np.sin(np.pi*rate*t+np.sin(t*9))))*np.clip(t/.03, 0, 1)*np.clip((d-t)/.06, 0, 1)
def snip(): return place(.2, [(0, bp(nz(.09), 3500, 9000)*env(.09, .03, .02)*.5), (.075, bp(nz(.1), 5000, 14000)*env(.1, .001, .012)), (.075, np.sin(2*np.pi*4300*T(.1))*env(.1, .001, .02)*.25)])
def mumble(d, f0, seed):
    r = np.random.default_rng(seed); t = T(d); n = max(3, int(d*5.4)); f = np.full(len(t), float(f0)); a = np.zeros(len(t)); wah = np.zeros(len(t))
    for i in range(n):
        c = (i+.5)*d/n; w = d/n*.52; e = np.exp(-((t-c)/w)**2*2.2); a = np.maximum(a, e); f += f0*r.uniform(-.13, .2)*e; wah += e
    ph = 2*np.pi*np.cumsum(f*(1+.012*np.sin(2*np.pi*5.5*t)))/SR; x = sum(np.sin(k*ph)/k for k in range(1, 22))
    lo = bp(x, 260, 620); hi = bp(x, 700, 1500); return (lo*(1.1-wah.clip(0, 1)*.4)+hi*wah.clip(0, 1)*.9)*a
P = dict(C4=261.6, D4=293.7, E4=329.6, G4=392, A4=440, C5=523.3, D5=587.3, E5=659.3, G5=784, A5=880, C6=1046.5)

save("mumble_leo", mumble(1.2, 118, 1), .30); save("mumble_ava", mumble(1.15, 205, 2), .24); save("mumble_both", place(.95, [(0, mumble(.75, 122, 5)), (.2, .8*mumble(.7, 212, 6))]), .30)
save("line_draw", scratch(2.4, 7), .10)
for n, k, st in [("letters_14", 14, .035), ("letters_7", 7, .03), ("letters_9", 9, .03), ("letters_23", 23, .018), ("letters_17", 17, .022), ("letters_4", 4, .06)]:
    save(n, place(k*st+.15, [(i*st, paper(.07, 2600+R.uniform(-500, 900))*R.uniform(.6, 1)) for i in range(k)]), .20)
save("iris", swish(.62, 240, 1500, .6), .30); save("knot", swish(.7, 1400, 300, .4), .16)
t = T(.3); save("dot_land", np.sin(2*np.pi*(150*t+9*(1-np.exp(-t/.03))))*np.exp(-t/.07), .55)
t = T(.36); save("slurp", bp(np.sin(2*np.pi*np.cumsum(180+900*(t/.36)**2)/SR)+.5*nz(.36), 200, 2600)*hump(.36, .8), .26)
save("splat", place(.6, [(0, thud(72, .4)*1.4), (0, lp(nz(.5), 900)*env(.5, .004, .09)), *[(.05+.035*i, np.sin(2*np.pi*(500+90*i)*T(.05))*env(.05, .002, .012)*.25) for i in range(7)]]), .62)
save("spin", sum(swish(1.3, 260+i*70, 900+i*100, .7)*(.55+.45*np.sin(2*np.pi*(1.5*T(1.3)+T(1.3)**2*1.3)+i*1.57)) for i in range(4)), .20)
for i, k in enumerate(["C4", "E4", "G4", "C5"]): save(f"wood_{i+1}", place(.5, [(0, wood(P[k])), (0, thud(95)*.5)]), .46)
for i, k in enumerate(["G4", "A4", "C5", "D5", "E5", "G5"]): save(f"stamp_{i+1}", place(.45, [(0, thud(120-6*i)*1.1), (0, wood(P[k], .45)*.55), (0, paper(.06)*.4)]), .55)
save("uncoil", swish(.55, 2200, 500, .3), .18); save("fold", place(.35, [(0, paper(.12, 1500)), (.16, paper(.12, 2200)), (.2, thud(140)*.4)]), .22)
for i in range(4): save(f"flick_{i+1}", place(.25, [(0, swish(.16, 900, 2600, .7)*.8), (.1, paper(.08, 2300+i*250))]), .24)
for i, k in enumerate(["E4", "G4", "A4", "C5"]): save(f"dock_{i+1}", place(.4, [(0, thud(150)), (0, wood(P[k], .4)*.35)]), .36)
save("typing", place(1.05, [(i*.92/24, bp(nz(.03), 1500, 5500)*env(.03, .001, .006)*R.uniform(.5, 1)+.5*np.sin(2*np.pi*R.uniform(280, 360)*T(.03))*env(.03, .001, .008)) for i in range(24) if i not in (4, 9, 14, 18)]), .20)
save("press", place(.3, [(0, thud(130)), (.09, wood(P["G4"], .2)*.4)]), .50)
save("scissors", place(.75, [(.02+i*.135, snip()) for i in range(5)]), .32); save("snip", snip(), .42)
save("tear_away", swish(.55, 500, 2600, .65), .28); save("sheet", place(.6, [(0, swish(.35, 300, 1100, .7)), (.3, paper(.2, 1300)*1.2)]), .24)
t = T(1.35); save("unspool", (np.sin(2*np.pi*np.cumsum(190+520*(t/1.35)**1.5+14*np.sin(2*np.pi*13*t))/SR)*.35+bp(nz(1.35), 1500, 5000)*.5*np.abs(np.sin(np.pi*14*t)))*hump(1.35, .75, 1.2), .13)
for i, k in enumerate(["C4", "E4", "G4"]): save(f"row_{i+1}", wood(P[k], .4), .26)
save("pan", swish(.6, 260, 900, .5), .30)
tt = np.cumsum(np.linspace(1, 3.4, 11)); tt = tt/tt[-1]*1.45; save("wheel", place(1.7, [(a, paper(.06, 2400)+.35*wood(700, .06)) for a in tt]), .22)
save("pull", scratch(.55, 24)*np.linspace(.4, 1, int(SR*.55)), .17); save("paste", place(.4, [(0, thud(105)), (0, paper(.1, 1600)), (0, wood(P["C5"], .4)*.4)]), .50)
for i, k in enumerate(["C5", "E5", "G5", "C6"]): save(f"tick_{i+1}", place(.5, [(0, scratch(.12, 20)*.12), (.06, wood(P[k], .44))]), .34)
save("flood", swish(.5, 200, 1300, .85), .34); save("slam_1", place(.5, [(0, thud(80, .4)*1.2), (0, wood(P["C4"])*.5)]), .60); save("slam_2", place(.6, [(0, thud(62, .5)*1.5), (0, wood(P["G4"])*.4), (0, paper(.12, 1200)*.4)]), .72)
save("squash", swish(.4, 1800, 260, .75), .26)
t = T(.9); f = 196*(1+.03*np.exp(-t/.05)); ph = 2*np.pi*np.cumsum(f)/SR; save("twang", sum(np.sin(k*ph)/k*np.exp(-t*(4+k*1.6)) for k in range(1, 12)), .34)
save("loop_draw", scratch(.7, 9), .11)
save("final", place(2.4, [(i*.055, wood(P[k], 1.2)) for i, k in enumerate(["C4", "G4", "C5", "E5", "G5"])]+[(0, thud(65, .4)*.8), (0, sum(np.sin(2*np.pi*P[k]*T(2.4)) for k in ["C4", "G4", "E5"])*env(2.4, .02, .7)*.18)]), .55)

A, D, W, M, B, C, L, X, S, E = 3.0, 5.55, 6.21, 9.35, 11.63, 16.35, 16.6, 21.05, 26.2, 28.05
cues = [(.1, "mumble_leo"), (.02, "line_draw"), (.12, "letters_14"), (1.0, "mumble_ava"), (2.05, "mumble_both"), (A-.12, "iris"), (A+.1, "knot"), (A+.42, "letters_7"), (A+.6, "letters_9"), (A+1.12, "dot_land"),
        (D-.1, "slurp"), (D+.56, "splat"), (W+.1, "spin"), *[(W+1.02+i*.085+.52, f"wood_{i+1}") for i in range(4)], (W+1.72, "letters_23"),
        *[(M+.38*i, f"stamp_{i+1}") for i in range(6)], (B, "uncoil"), (B+.72, "fold"), *[(B+1.0+i*.1, f"flick_{i+1}") for i in range(4)], *[(B+2.18+i*.12+.48, f"dock_{i+1}") for i in range(4)],
        (B+3.0, "typing"), (B+4.42, "press"), (C+.02, "scissors"), (C+.42, "tear_away"), (L+.5, "sheet"), (L+.62, "unspool"), (L+.85, "letters_9"), *[(L+1.45+i*.2, f"row_{i+1}") for i in range(3)],
        (20.75, "pan"), (X+.1, "wheel"), (X+.22, "letters_17"), (X+1.78, "pull"), (X+2.8, "snip"), (23.85, "pan"), (X+2.86+.74, "paste"),
        *[(23.8+1.18+i*.17, f"tick_{i+1}") for i in range(4)], (S-.46, "flood"), (S+.02, "slam_1"), (S+.78, "slam_2"), (S+1.5, "squash"), (E, "twang"), (E+.45, "loop_draw"), (E+1.08, "final"), (E+1.42, "letters_7")]
tags = "\n".join(f'      <audio id="a{i:02d}-{n}" src="{OUT}{n}.wav" data-start="{t:.3f}" data-duration="{made[n]:.3f}" data-track-index="{2+i%8}" data-volume="1"></audio>' for i, (t, n) in enumerate(sorted(cues)))
h = open("index.html").read()
h = h.replace("<!--AUDIO-->", "<!-- SFX:START -->\n      <!-- SFX:END -->")
h = re.sub(r"<!-- SFX:START -->.*?<!-- SFX:END -->", lambda m: "<!-- SFX:START -->\n"+tags+"\n      <!-- SFX:END -->", h, flags=re.S)
open("index.html", "w").write(h); print(len(made), "sounds,", len(cues), "cues")
