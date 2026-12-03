"""Score + sound cues for Episode 19 (FINALE) "He Is Risen!" (Mark 16).
Hushed pre-dawn minor pad -> the stone rolled away (one swell + bright D-major bloom, the episode's single big accent)
-> angel shimmer -> running feet -> warm major for the appearances -> rising arpeggios at the ascension -> bells at the end."""
def W_(sid, word, f=0.5):
    sc = S[sid]
    return sc["start"] + sc["w"][word] if word in sc["w"] else sc["start"] + f * (sc["end"] - sc["start"])
D2, A2, D3, F3, A3, G2, Fs3, E3, B2, Cs4, E4 = 73.42, 110.0, 146.83, 174.61, 220.0, 98.0, 185.0, 164.81, 123.47, 277.18, 329.63
birds = np.zeros(N, np.float32)
for i in range(int(DUR * 1.3)):
    at = rng.uniform(S["sunrise"]["start"], S["fled"]["end"]); n = int(0.09 * SR); x = np.arange(n) / SR
    f0 = rng.uniform(2600, 4200)
    j = int(at * SR)
    if j + n < N: birds[j:j + n] += (np.sin(2 * np.pi * (f0 + 900 * np.sin(2 * np.pi * 14 * x)) * x) * np.sin(np.pi * x / 0.09)).astype(np.float32)
def step(g=1.0):
    n = int(0.08 * SR); x = np.arange(n) / SR
    return (lp(rng.standard_normal(n).astype(np.float32), 500) * np.exp(-x * 50) * g).astype(np.float32)
def bell(f, d=3.0):
    n = int(d * SR); x = np.arange(n) / SR
    return (sum(a * np.sin(2 * np.pi * f * m * x) * np.exp(-x * (1.2 + m)) for m, a in [(1, 1), (2.76, 0.4), (5.4, 0.2)]) * np.minimum(x / 0.005, 1)).astype(np.float32)
# 1-3: before dawn, hushed minor; dawn brings birds
add(pad([D2, A2, D3, F3]) * slow * env(0, S["rolled"]["start"] + 1.5, 1.0, 1.5), 0.06)
add(birds * env(S["sunrise"]["start"], S["white"]["start"] + 0.3, 2.0, 0.4), 0.012, 0.3)
for k_ in np.arange(S["sunrise"]["start"] + 0.3, S["who"]["end"], 0.55): place(step(0.6), k_, 0.03, -0.2)
# 4: BIG MOMENT — they look up; the stone is rolled away
rv = W_("rolled", "rolled", 0.8)
place(swell(1.8, 150, 4000), rv - 1.75, 0.05)
place(hit(38, 2.6, 0.2), rv + 0.02, 0.07)
add(pad([D2, A2, D3, Fs3, A3, D3 * 2]) * env(rv, S["fled"]["end"], 0.4, 1.0), 0.08)
add(shim * env(rv, S["white"]["end"], 0.3, 1.0), 0.03)
for k_, fq in enumerate([293.66, 369.99, 440.0, 587.33]): place(note(fq, 2.2), rv + 0.05 + k_ * 0.14, 0.05, 0.1)
# 5-7: the angel
al = W_("white", "alarmed", 0.85); place(hit(60, 0.6, 0.3), al + 0.02, 0.04)
add(shim * env(S["risen"]["start"], S["go"]["end"], 0.6, 1.0), 0.03)
rs = W_("risen", "risen", 0.7)
place(swell(0.9, 300, 6000), rs - 0.85, 0.035); place(hit(44, 1.8, 0.2), rs + 0.02, 0.05)
for k_, fq in enumerate([587.33, 739.99, 880.0]): place(bell(fq, 2.5), rs + 0.05 + k_ * 0.18, 0.035, 0.2 * (k_ - 1))
# 8: running, trembling
for k_ in np.arange(S["fled"]["start"] + 0.2, S["fled"]["end"], 0.22): place(step(1.0), k_, 0.05, 0.2 * np.sin(k_ * 7))
# 9-12: the appearances — warm major
add(pad([G2, D3, B2 * 2, D3 * 2]) * slow * env(S["mary"]["start"], S["eleven"]["end"], 1.0, 1.0), 0.06)
add(pad([D2, A2, D3, Fs3, A3]) * slow * env(S["world"]["start"], S["saved"]["end"], 0.8, 1.0), 0.065)
sv = W_("saved", "saved", 0.6); place(lp(rng.standard_normal(int(1.2 * SR)).astype(np.float32), 1800) * np.exp(-np.arange(int(1.2 * SR)) / SR * 3).astype(np.float32), S["saved"]["start"] + 0.25 * (S["saved"]["end"] - S["saved"]["start"]), 0.05)
# 13: the ascension — rising arpeggio
add(pad([D3, Fs3, A3, D3 * 2, Fs3 * 2]) * env(S["heaven"]["start"], S["story"]["end"], 1.0, 1.5), 0.06)
add(shim * env(S["heaven"]["start"], S["preached"]["end"], 1.0, 1.0), 0.03)
h0 = S["heaven"]["start"] + 0.3
for k_, fq in enumerate([293.66, 369.99, 440.0, 587.33, 739.99, 880.0]): place(note(fq, 2.0), h0 + k_ * 0.45, 0.04, 0.15 * (k_ % 3 - 1))
# 14: the lights spread over the world — soft plucks
pr = S["preached"]
for k_ in range(10): place(note([587.33, 659.25, 739.99, 880.0][k_ % 4], 1.2), pr["start"] + 0.4 + k_ * (pr["end"] - pr["start"] - 0.8) / 10, 0.025, 0.4 * np.sin(k_))
# 15-17: the whole story; with you; bells
add(pad([D2, A2, D3, Fs3, A3, E3 * 2]) * slow * env(S["story"]["start"], DUR, 1.0, 2.5), 0.065)
ed = S["end"]["start"]
for k_, fq in enumerate([587.33, 739.99, 880.0, 1174.66]): place(bell(fq, 3.4), ed + 0.25 + k_ * 0.5, 0.045, 0.2 * (k_ % 2 * 2 - 1))
