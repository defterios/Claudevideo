"""Score for Word of God 1 — Joshua 1:9 (exec'd by build.py). Calm and hopeful: warm pad, soft piano, river, a few birds;
brightens when the sun rises on "with thee"."""
def W_(sid, word, f=0.5):
    sc = S.get(sid)
    if sc is None: return None
    return sc["start"] + sc["w"][word] if word in sc["w"] else sc["start"] + f * (sc["end"] - sc["start"])
def piano(f, d=2.6):
    n = int(d * SR); x = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * x) + 0.35 * np.sin(4 * np.pi * f * x) * np.exp(-x * 2) + 0.12 * np.sin(6 * np.pi * f * x) * np.exp(-x * 4))
            * np.minimum(x / 0.006, 1) * np.exp(-x * 1.3)).astype(np.float32)
def chirp(f0=2600):
    n = int(0.16 * SR); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * np.cumsum(f0 + 900 * x / 0.16 + 200 * np.sin(2 * np.pi * 30 * x)) / SR) * np.sin(np.pi * x / 0.16) ** 2).astype(np.float32)
river = bp(noise, 400, 3000) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.3 * tt))
sun = W_("lord", "with", 0.7) or DUR * 0.6
add(pad([D2, A2, D3, Fs4 * 0.5, A3]) * slow * env(0, DUR, 2.0, 3.0), 0.05)
add(pad([D3, Fs4 * 0.5 * 2, A3 * 2]) * env(sun, DUR, 1.0, 3.0), 0.035)
add(river * env(S["strong"]["start"], S["goest"]["end"] - 1.0, 2.0, 2.0), 0.012)
mel = [587.33, 739.99, 880.0, 739.99, 659.25, 587.33, 493.88, 587.33]
for k, fq in enumerate(mel): place(piano(fq), 0.6 + k * 2.6, 0.05, 0.1)
for k, fq in enumerate([587.33, 739.99, 880.0, 1174.66]): place(piano(fq, 3.0), sun + k * 0.35, 0.06, (k - 1.5) * 0.3)
add(shim * env(sun, DUR, 0.5, 2.0), 0.02)
for k in range(6): place(chirp(2400 + 300 * (k % 3)), sun + 0.8 + k * 0.7, 0.02, (k % 3 - 1) * 0.5)
