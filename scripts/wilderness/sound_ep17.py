"""Score + sound cues for Episode 17 "Not My Will" (exec'd by build.py).
Big moment: Gethsemane — night, crickets, a lone prayer under the moon; "not what I will" gets a held, aching chord.
Then the kiss, the arrest (torches, footsteps), the fire, the rooster, Peter weeping."""
def W_(sid, word, f=0.5):
    sc = S[sid]
    return sc["start"] + sc["w"][word] if word in sc["w"] else sc["start"] + f * (sc["end"] - sc["start"])
D2, A2, D3, F3, A3, G2, C3, E3, G3, Bb2, Fs3 = 73.42, 110.0, 146.83, 174.61, 220.0, 98.0, 130.81, 164.81, 196.0, 116.54, 185.0
crowd = bp(noise, 250, 1400) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 1.7 * tt + np.sin(2 * np.pi * 0.43 * tt) * 3)))
crick = bp(noise, 4200, 5200) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * tt))) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * tt))
fire = bp(noise, 200, 2500) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 5.3 * tt + np.sin(2 * np.pi * 1.1 * tt) * 4)))
def rooster():
    n = int(1.3 * SR); x = np.arange(n) / SR
    f = 700 + 500 * np.sin(np.pi * np.clip(x / 1.2, 0, 1)) ** 0.6
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 40 * x)) * np.minimum(x / 0.05, 1) * np.clip((1.3 - x) / 0.3, 0, 1)).astype(np.float32)
# plotting priests, the perfume, Judas
add(pad([D2, A2, D3, F3]) * slow * env(0, S["perfume"]["start"] + 0.3, 1.0, 0.5), 0.05)
add(pad([D2, A2, D3, Fs3, A3]) * env(S["perfume"]["start"], S["judas"]["start"] + 0.3, 0.6, 0.5), 0.05)
add(shim * env(W_("perfume", "perfume", 0.6), S["judas"]["start"], 0.3, 0.8), 0.025)
add(pad([G2, D3, Bb2 * 2, F3]) * env(S["judas"]["start"], S["supper"]["start"] + 0.3, 0.6, 0.5), 0.055)
mo = W_("judas", "money", 0.85)
for k in range(5): place(knock(2400 + 200 * (k % 3)) * 0.5, mo + 0.1 + k * 0.07, 0.03)
# the Last Supper: warm and still
add(pad([D2, A2, D3, Fs3, A3, D3 * 2]) * slow * env(S["supper"]["start"], S["garden"]["start"] + 0.5, 1.0, 1.0), 0.06)
place(hit(40, 1.6, 0.25), W_("betray", "betray", 0.5) + 0.03, 0.06)
for sid, w in (("body", "body"), ("blood", "blood")):
    t0 = W_(sid, w, 0.6); place(note(587.33, 2.4), t0 + 0.05, 0.05); place(note(880.0, 2.4), t0 + 0.25, 0.04)
# Gethsemane (BIG MOMENT): night garden, the prayer
add(crick * env(S["garden"]["start"], S["kiss"]["start"], 1.0, 0.8), 0.006)
add(pad([D2 * 0.5, A2 * 0.5, D2, F3 * 0.5]) * env(S["garden"]["start"], S["abba"]["start"] + 0.3, 1.0, 0.6), 0.06)
wl = W_("abba", "will", 0.75)
add(pad([D2, A2, D3, F3, A3, D3 * 2]) * env(S["abba"]["start"], wl + 0.2, 1.5, 0.4), 0.06)
place(swell(1.0, 200, 6000), wl - 0.95, 0.04)
add(pad([D2, A2, D3, Fs3, A3, D3 * 2]) * env(wl, S["sleeping"]["end"], 0.3, 1.5), 0.065)
add(shim * env(wl, S["sleeping"]["start"] + 1.0, 0.3, 1.2), 0.02)
# the arrest: torches, footsteps, the kiss
add(fire * env(S["hour"]["start"], S["fled"]["end"], 0.5, 0.5), 0.02)
add(crowd * env(S["kiss"]["start"], S["fled"]["end"], 0.5, 0.6), 0.025)
for k in np.arange(S["hour"]["start"] + 0.3, S["kiss"]["end"], 0.45): place(knock(180 + 30 * (int(k * 10) % 3)) * 0.7, k, 0.03, 0.2)
place(hit(38, 2.0, 0.3), W_("kiss", "kissed", 0.85) + 0.05, 0.08)
add(pad([G2, D3, Bb2 * 2, F3]) * env(S["hour"]["start"], S["deny"]["start"] + 0.3, 0.6, 0.6), 0.06)
place(swell(0.6, 400, 6000), W_("fled", "fled", 0.8) - 0.5, 0.04)
# Peter by the fire, the rooster, weeping
add(fire * env(S["deny"]["start"], S["wept"]["start"], 0.6, 0.6), 0.02)
add(pad([D2 * 0.5, A2 * 0.5, D2]) * env(S["deny"]["start"], DUR, 0.8, 2.0), 0.05)
place(rooster(), W_("deny", "rooster", 0.85) + 0.1, 0.05, 0.3)
add(pad([D3, F3, A3]) * env(S["wept"]["start"], DUR, 1.0, 2.0), 0.04)
ed = S["end"]["start"]
for k, fq in enumerate([293.66, 349.23, 440.0, 587.33, 523.25, 440.0, 587.33]):
    place(note(fq, 2.0), ed + 0.1 + k * 0.42, 0.07, 0.15)
