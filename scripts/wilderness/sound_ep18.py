"""Score + sound cues for Episode 18 "Son of God" (Mark 15). Reverent, restrained.
Big moment: the last cry and the temple curtain tearing top to bottom (deep rumble, a rip, then silence and light).
Darkness at noon gets a slow low drone. Ends in stillness at the tomb."""
def W_(sid, word, f=0.5):
    sc = S[sid]
    return sc["start"] + sc["w"][word] if word in sc["w"] else sc["start"] + f * (sc["end"] - sc["start"])
D2, A2, D3, F3, A3, G2, C3, E3, G3, Bb2, Fs3 = 73.42, 110.0, 146.83, 174.61, 220.0, 98.0, 130.81, 164.81, 196.0, 116.54, 185.0
crowd = bp(noise, 250, 1400) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 1.7 * tt + np.sin(2 * np.pi * 0.43 * tt) * 3)))
shout = bp(noise, 500, 2600) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 3.1 * tt)))
wind = bp(noise, 200, 1400) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.08 * tt + np.sin(2 * np.pi * 0.21 * tt)))
def rip(d=1.4):
    n = int(d * SR); x = np.arange(n) / SR
    return (bp(rng.standard_normal(n).astype(np.float32), 800, 7000) * (0.4 + 0.6 * (np.sin(2 * np.pi * 37 * x) > 0)) * np.minimum(x / 0.02, 1) * np.exp(-x * 1.6)).astype(np.float32)
# trial before Pilate: tense, a murmuring crowd
add(pad([D2, A2, D3, F3]) * slow * env(0, S["handed"]["start"] + 0.3, 1.0, 0.6), 0.055)
add(crowd * env(S["custom"]["start"], S["handed"]["end"], 0.8, 0.8), 0.02)
for sid in ("barabbas", "crucify"):
    a = S[sid]["start"]; add(shout * env(a - 0.1, S[sid]["end"] + 0.2, 0.05, 0.4), 0.05); place(hit(50, 0.8, 0.2), a + 0.05, 0.05)
place(hit(42, 1.6, 0.25), W_("handed", "flogged", 0.6) + 0.05, 0.05)
# mockery, the road, the cross
add(pad([G2, D3, Bb2 * 2, F3]) * env(S["thorns"]["start"], S["dark"]["start"] + 0.3, 0.8, 0.6), 0.055)
for k in np.arange(S["simon"]["start"] + 0.4, S["simon"]["end"], 0.9): place(knock(150 + 20 * (int(k) % 3)) * 0.6, k, 0.025, 0.2)
place(knock(260), W_("cross", "crucified", 0.4) + 0.05, 0.06); place(knock(240), W_("cross", "crucified", 0.4) + 0.5, 0.05)
# darkness at noon
add(wind * env(S["dark"]["start"], S["son"]["end"], 1.5, 1.0), 0.025)
add(pad([D2 * 0.5, A2 * 0.5, D2]) * env(S["dark"]["start"], W_("torn", "torn", 0.7), 2.0, 0.2), 0.07)
add(pad([D3, F3, A3]) * env(S["eloi"]["start"], S["eloi"]["end"], 1.0, 1.0), 0.035)
# the last breath and the torn curtain (BIG MOMENT)
ls = W_("torn", "last", 0.3); tn = W_("torn", "torn", 0.7)
place(hit(36, 2.4, 0.2), ls + 0.1, 0.06)
place(swell(1.0, 100, 3000), tn - 0.95, 0.05); place(rip(1.6), tn + 0.02, 0.08); place(hit(30, 3.4, 0.3), tn + 0.05, 0.12)
add(lp(noise, 140) * env(tn, tn + 3.0, 0.05, 2.5), 0.06)
add(pad([D2, A2, D3, Fs3, A3, D3 * 2]) * env(S["son"]["start"], S["tomb"]["start"] + 1.0, 1.0, 1.5), 0.06)
add(shim * env(S["son"]["start"], S["tomb"]["start"], 0.8, 1.2), 0.02)
# the tomb: stillness; the stone rolls
add(pad([D2, A2, D3, F3]) * slow * env(S["tomb"]["start"], DUR, 1.5, 2.5), 0.05)
st = W_("tomb", "stone", 0.85)
place(lp(rng.standard_normal(int(1.6 * SR)).astype(np.float32), 180) * np.linspace(1, 0, int(1.6 * SR)).astype(np.float32), st + 0.05, 0.12)
place(hit(34, 1.8, 0.2), st + 1.6, 0.07)
ed = S["end"]["start"]
for k, fq in enumerate([293.66, 349.23, 440.0, 587.33]):
    place(note(fq, 2.6), ed + 0.2 + k * 0.6, 0.06, 0.15)
