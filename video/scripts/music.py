"""Background music made from scratch with numpy, so the video carries no third-party audio rights."""
import os, wave
import numpy as np

SR = 44100
BPM = 100
SECONDS = 96
BEAT = 60 / BPM
BAR = BEAT * 4
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "public", "music.wav")
rng = np.random.default_rng(7)
n = int(SR * SECONDS)
t = np.arange(n) / SR


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def lowpass(x, cutoff):
    # One-pole low-pass run as a recursive filter through cumulative sums is not exact; a short FIR is enough here.
    k = int(SR / cutoff)
    k = max(1, k)
    return np.convolve(x, np.ones(k) / k, mode="same")


def saw(f, tt):
    return 2 * ((tt * f) % 1.0) - 1


# A minor: Am, F, C, G, two bars each.
CHORDS = [[57, 60, 64], [53, 57, 60], [48, 55, 60, 64], [55, 59, 62]]
mix_l = np.zeros(n)
mix_r = np.zeros(n)

# Pad: detuned saws per chord, long crossfades, low-passed.
chord_len = BAR * 2
for i in range(int(SECONDS / chord_len) + 1):
    start = i * chord_len
    s0, s1 = int(start * SR), min(n, int((start + chord_len + 0.6) * SR))
    if s0 >= n:
        break
    tt = t[s0:s1] - start
    env = np.minimum(1, tt / 0.8) * np.clip((chord_len + 0.6 - tt) / 0.8, 0, 1)
    seg_l = np.zeros(s1 - s0)
    seg_r = np.zeros(s1 - s0)
    for note in CHORDS[i % 4]:
        f = hz(note)
        seg_l += saw(f * 0.997, tt) + 0.5 * np.sin(2 * np.pi * f / 2 * tt)
        seg_r += saw(f * 1.003, tt) + 0.5 * np.sin(2 * np.pi * f / 2 * tt)
    mix_l[s0:s1] += lowpass(seg_l, 900) * env * 0.05
    mix_r[s0:s1] += lowpass(seg_r, 900) * env * 0.05

# Arpeggio: sixteenth plucks over the chord, entering after the hook.
step = BEAT / 2
for k in range(int(SECONDS / step)):
    start = k * step
    if start < BAR * 2:
        continue
    chord = CHORDS[int(start // chord_len) % 4]
    pattern = [0, 1, 2, 1, 2, len(chord) - 1, 1, 2]
    note = chord[pattern[k % 8] % len(chord)] + 12
    s0, s1 = int(start * SR), min(n, int((start + 0.5) * SR))
    tt = t[s0:s1] - start
    env = np.exp(-tt * 9)
    tone = np.sin(2 * np.pi * hz(note) * tt) + 0.3 * np.sin(2 * np.pi * hz(note) * 2 * tt)
    pan = 0.5 + 0.3 * np.sin(k * 0.7)
    mix_l[s0:s1] += tone * env * 0.045 * (1 - pan)
    mix_r[s0:s1] += tone * env * 0.045 * pan

# Bass and kick on the beat from bar 4, hats on the off-beat; a sidechain dip makes the pad breathe.
duck = np.ones(n)
for k in range(int(SECONDS / BEAT)):
    start = k * BEAT
    if start < BAR * 4 or start > SECONDS - BAR * 2:
        continue
    s0 = int(start * SR)
    s1 = min(n, s0 + int(0.35 * SR))
    tt = t[s0:s1] - start
    kick = np.sin(2 * np.pi * (45 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9)
    mix_l[s0:s1] += kick * 0.22
    mix_r[s0:s1] += kick * 0.22
    duck[s0:s1] = np.minimum(duck[s0:s1], 0.55 + 0.45 * (1 - np.exp(-tt * 12)))
    chord = CHORDS[int(start // chord_len) % 4]
    b1 = min(n, s0 + int(BEAT * SR))
    bt = t[s0:b1] - start
    bass = np.sin(2 * np.pi * hz(chord[0] - 12) * bt) * np.exp(-bt * 2.5)
    mix_l[s0:b1] += bass * 0.08
    mix_r[s0:b1] += bass * 0.08
    h0 = int((start + BEAT / 2) * SR)
    h1 = min(n, h0 + int(0.06 * SR))
    if h0 < n:
        noise = rng.standard_normal(h1 - h0)
        hat = np.diff(noise, prepend=0) * np.exp(-np.arange(h1 - h0) / SR * 70)
        mix_l[h0:h1] += hat * 0.018
        mix_r[h0:h1] += hat * 0.022

mix_l *= duck
mix_r *= duck
fade = np.minimum(1, t / 2.0) * np.clip((SECONDS - t) / 4.0, 0, 1)
stereo = np.stack([mix_l * fade, mix_r * fade], axis=1)
stereo /= np.max(np.abs(stereo)) / 0.85
pcm = (stereo * 32767).astype(np.int16)
with wave.open(OUT, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print("wrote", OUT, f"{SECONDS}s")
