"""Shared clock + helpers for the FLINT sound. b(n) mirrors b(n) in assets/js/film.js."""
import os, subprocess, wave
import numpy as np
SR, B = 48000, 60 / 128
HOLDS = [(26.8, 1), (30.1, 1), (36.3, 1), (44.1, 2)]
b = lambda n: (n + sum(d for x, d in HOLDS if n > x)) * B   # film beat -> seconds
DUR = 57 * B
N = int(round(DUR * SR))
HERE = os.path.dirname(os.path.abspath(__file__))
AUDIO = os.path.join(HERE, "..", "assets", "audio")


def read(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ar", str(SR), "-ac", "2", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(r, np.float32).reshape(-1, 2).astype(float)


def write(name, x):
    x = np.clip(x, -1, 1)
    with wave.open(os.path.join(AUDIO, name), "wb") as w:
        w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(np.round(x * 32767).astype("<i2").tobytes())


def put(bus, sig, t, g=1.0, pan=0.0):
    """mono or stereo sig into a stereo bus at t seconds, constant-power pan"""
    if sig.ndim == 1:
        sig = sig[:, None] * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)]) * 1.414
    i = int(round(t * SR)); s = max(0, -i); i = max(0, i); e = min(len(bus), i + len(sig) - s)
    if e > i:
        bus[i:e] += sig[s:s + e - i] * g


def filt(x, lo=None, hi=None, order=2):
    """zero-phase Butterworth-shaped band filter"""
    n = len(x) + 4096; F = np.fft.rfft(x, n, axis=0); f = np.fft.rfftfreq(n, 1 / SR) + 1e-9
    H = np.ones_like(f)
    if lo: H /= np.sqrt(1 + (lo / f) ** (2 * order))
    if hi: H /= np.sqrt(1 + (f / hi) ** (2 * order))
    return np.fft.irfft(F * (H if x.ndim == 1 else H[:, None]), n, axis=0)[:len(x)]


def room(x, t60=.35, wet=.12, seed=5, pre=.008):
    """a small wooden room"""
    r = np.random.default_rng(seed); n = int(t60 * 1.3 * SR); tt = np.arange(n) / SR
    ir = r.standard_normal((n, 2)) * np.exp(-6.9 * tt / t60)[:, None]
    ir = filt(ir, 250, 5200); ir /= np.sqrt((ir ** 2).sum(0)); m = len(x) + n
    y = np.fft.irfft(np.fft.rfft(x, m, axis=0) * np.fft.rfft(ir, m, axis=0), m, axis=0)
    d = int(pre * SR); out = x.copy(); out[d:] += wet * y[:len(x) - d]
    return out
