"""Voice-over: one continuous take (assets/audio/voice_take.mp3), only spaced out.
The take is cut solely inside its own silences; no speed, pitch or tone processing."""
import json
import numpy as np
from beatmap import *
# (start, end) of each phrase in the take -> where it starts in the film (s)
LINES = [
    (0.04, 1.62, .25, "You've got four hundred clips."), (1.62, 2.98, 2.02, "And zero reels."),
    (2.98, 4.90, 4.02, "Still cutting them by hand?"), (4.90, 6.02, 7.10, "Meet Flint."),
    (6.02, 8.75, 9.36, "Drop in your raw footage, and let it work."), (8.75, 10.15, 12.06, "It finds the hook."),
    (10.15, 11.62, 13.55, "Cuts the dead air."), (11.62, 12.92, 15.55, "Adds the captions."),
    (12.92, 15.05, 16.98, "And reframes every shot."), (15.05, 17.30, 18.98, "What comes out is fire."),
    (17.30, 19.80, 20.95, "Twelve reels, before lunch."), (19.80, 20.80, 23.88, "Flint."), (20.80, 22.30, 24.72, "Try it free."),
]
if __name__ == "__main__":
    x = read(os.path.join(AUDIO, "voice_take.mp3")).mean(1)
    out = np.zeros(N); spans = []; env = np.sqrt(np.convolve(x ** 2, np.ones(480) / 480, "same"))
    for a, z, at, txt in LINES:
        i, j = int(a * SR), min(len(x), int(z * SR)); s = x[i:j].copy()
        on = np.flatnonzero(env[i:j] > .004); lead, tail = max(0, on[0] - int(.03 * SR)), min(len(s), on[-1] + int(.09 * SR))
        print(f"{txt:46s} cut levels {20*np.log10(env[i]+1e-6):6.1f} {20*np.log10(env[j-1]+1e-6):6.1f} dB", end="  ")
        s = s[lead:tail]; f = int(.012 * SR); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
        s *= 10 ** ({"Meet Flint.": 1.5, "Flint.": 2.5, "Try it free.": .8}.get(txt, 0) / 20)   # the brand name is spoken softly: lift its level, nothing else
        k = int(at * SR); assert k + len(s) <= N and not out[k:k + len(s)].any(); out[k:k + len(s)] = s
        spans.append((at, at + len(s) / SR)); print(f"{at:.2f}-{spans[-1][1]:.2f}  pause before {at - (spans[-2][1] if len(spans) > 1 else 0):.2f}")
    out *= 10 ** (float(os.environ.get("VO_GAIN", "5.8")) / 20)
    write("voice.wav", np.stack([out, out], 1)); json.dump(spans, open(os.path.join(HERE, "voice_spans.json"), "w"))
    print("peak", abs(out).max())
