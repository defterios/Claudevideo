"""Score for Special 3 "Why Christmas?" (exec'd by build.py).
Joyful: our own arrangement of the traditional carol "We Wish You a Merry Christmas" (public-domain melody) —
glockenspiel melody, bass, plucked chords and sleigh bells — soft under the voice, swelling to full at the Christmas finale."""
def W_(sid, word, f=0.5):
    sc = S.get(sid)
    if sc is None: return None
    return sc["start"] + sc["w"][word] if word in sc["w"] else sc["start"] + f * (sc["end"] - sc["start"])
def glock(f, d=1.2):
    n = int(d * SR); x = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * x) + 0.35 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 5) + 0.18 * np.sin(2 * np.pi * f * 5.4 * x) * np.exp(-x * 9))
            * np.minimum(x / 0.003, 1) * np.exp(-x * 3.2)).astype(np.float32)
def pluck(f, d=0.5):
    n = int(d * SR); x = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * x) + 0.4 * np.sin(4 * np.pi * f * x)) * np.minimum(x / 0.004, 1) * np.exp(-x * 9)).astype(np.float32)
def bassn(f, d=0.6):
    n = int(d * SR); x = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * x) * np.minimum(x / 0.01, 1) * np.exp(-x * 4)).astype(np.float32)
def jingle():
    n = int(0.12 * SR); x = np.arange(n) / SR
    return (bp(rng.standard_normal(n).astype(np.float32), 5000, 11000) * np.exp(-x * 40)).astype(np.float32)
nt = {"D4": 293.66, "E4": 329.63, "Fs4": 369.99, "G4": 392.0, "A4": 440.0, "B4": 493.88, "C5": 523.25, "D5": 587.33, "C4": 261.63}
# "We wish you a merry Christmas" (3/4): (note, beats)
MEL = [("D4", 1), ("G4", 1), ("G4", .5), ("A4", .5), ("G4", .5), ("Fs4", .5), ("E4", 1), ("E4", 1), ("E4", 1),
       ("A4", 1), ("A4", .5), ("B4", .5), ("A4", .5), ("G4", .5), ("Fs4", 1), ("D4", 1), ("D4", 1),
       ("B4", 1), ("B4", .5), ("C5", .5), ("B4", .5), ("A4", .5), ("G4", 1), ("E4", 1), ("D4", .5), ("D4", .5),
       ("E4", 1), ("A4", 1), ("Fs4", 1), ("G4", 3)]
# chord roots per bar (after the 1-beat pickup): G C A D B(Em) G... simple I-IV-II-V
BARS = [("G", [196.0, 246.94, 293.66]), ("C", [130.81, 164.81, 196.0]), ("A", [220.0, 277.18, 329.63]), ("D", [146.83, 185.0, 220.0]),
        ("E", [164.81, 196.0, 246.94]), ("C", [130.81, 164.81, 196.0]), ("D", [146.83, 185.0, 220.0]), ("G", [196.0, 246.94, 293.66])]
BEAT = 60 / 152
loop = sum(b for _, b in MEL) * BEAT
# loudness curve: soft under the narration, swelling over the last third, full on the end card
ed = S["end"]["start"]
def lvl(t0):
    if t0 >= ed - 0.3: return 0.85
    f = t0 / max(1.0, ed)
    return 0.5 + 0.5 * max(0.0, (f - 0.6) / 0.4) ** 1.3
music = np.zeros(N, np.float32)
def put(x, at, g):
    i = int(at * SR)
    if i < 0 or i >= N: return
    x = x[: N - i]; music[i:i + len(x)] += x * g
t0 = 0.6
while t0 < DUR:
    tt0 = t0
    for nm, b in MEL:
        put(glock(nt[nm] * 2, 1.0), tt0, 0.55 * lvl(tt0))
        tt0 += b * BEAT
    for k, (_, ch) in enumerate(BARS):
        bt = t0 + BEAT + k * 3 * BEAT
        put(bassn(ch[0] * 0.5, 0.7), bt, 0.55 * lvl(bt))
        for j in (1, 2):
            for f in ch: put(pluck(f * 2, 0.4), bt + j * BEAT, 0.13 * lvl(bt))
        for j in range(3): put(jingle(), bt + j * BEAT, (0.35 if j == 0 else 0.22) * lvl(bt))
    t0 += loop
music *= np.clip((DUR - 0.15 - tt) / 3.0, 0, 1).astype(np.float32)
music *= np.float32(min(1.0, 2.2 / max(1e-6, float(np.abs(music).max()))))  # cap the carol's peaks so the mix never saturates  # gentle fade so the carol ends cleanly (no cut-off click)
add(music, 0.12)
# warm sparkle on key joyful words and a bright finale
for sid, w in (("became", "god"), ("angel", "joy"), ("emmanuel", "emmanuel"), ("light", "light"), ("gift", "gift")):
    t = W_(sid, w)
    if t is not None: place(swell(0.7, 500, 9000), t - 0.65, 0.025); add(shim * env(t, t + 2.5, 0.1, 1.5), 0.02)
add(shim * env(ed - 0.5, DUR - 0.2, 0.5, 2.5), 0.03)
