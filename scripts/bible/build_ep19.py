"""Build the voice track + timeline for Bible Ep19 finale (Bidayuh, creator voice).
Usage: build_ep19.py <raw48k.wav> <out_dir_public> <out_json>
Recording is denoised + run through the studio chain; each line window (ep19.py, refined on the envelope) is split at
internal pauses > 0.4 s and laid out with storytelling gaps. The angel and Jesus get a soft room (reverb), nothing pitched.
Bidayuh isn't a Whisper language, so word timings inside a line are spread over the voiced frames by word length."""
import json, os, re, subprocess, sys, wave
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ep19 as EP

raw, pub, out_json = sys.argv[1:4]
tmp = os.path.join(pub, "_tmp"); os.makedirs(tmp, exist_ok=True)
CH = ("highpass=f=75,afftdn=nr=14:nf=-42:tn=1,agate=threshold=0.02:ratio=2:attack=4:release=180:range=0.35:knee=3,"
      "equalizer=f=120:t=q:w=1:g=2.5,equalizer=f=320:t=q:w=1.2:g=-3,equalizer=f=3800:t=q:w=1.5:g=3,equalizer=f=11000:t=h:w=0.7:g=1.5,"
      "deesser=i=0.35,acompressor=threshold=-26dB:ratio=4:attack=4:release=90:makeup=4:knee=4,"
      "acompressor=threshold=-14dB:ratio=2.5:attack=2:release=50,alimiter=limit=0.89:attack=2:release=40,loudnorm=I=-12:TP=-1.5:LRA=7")
ROOM = {"ANGEL": "aecho=0.8:0.55:60|120|190:0.22|0.14|0.08,equalizer=f=6000:t=h:w=0.7:g=2",
        "JESUS": "aecho=0.8:0.5:50|110:0.16|0.09",
        "WOMEN": "aecho=0.8:0.4:35:0.08"}
studio = os.path.join(tmp, "studio.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", CH, "-ar", "48000", "-ac", "1", studio], check=True)
fx = {}
for spk, f in ROOM.items():
    p = os.path.join(tmp, f"{spk.lower()}.wav")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", studio, "-af", f + ",volume=0.95", "-ar", "48000", "-ac", "1", p], check=True)
    fx[spk] = p


def load(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32)
SR = 48000
A = load(studio); SRC = {k: load(v) for k, v in fx.items()}
hop = int(0.01 * SR)
env = 20 * np.log10(np.sqrt(((A / 32768)[: len(A) // hop * hop].reshape(-1, hop) ** 2).mean(1)) + 1e-9)
SIL = -40


def refine(s, e):
    """grow/shrink the whisper window to where the voice really starts/ends"""
    i, j = int(s / 0.01), int(e / 0.01)
    while i > 0 and env[i - 1] > SIL and s - i * 0.01 < 0.5: i -= 1
    while j < len(env) - 1 and env[j] > SIL and j * 0.01 - e < 0.6: j += 1
    return i * 0.01, j * 0.01


def voiced_parts(s, e):
    i0, i1 = int(s / 0.01), int(e / 0.01)
    q = env[i0:i1] < SIL
    loud = np.where(~q)[0]
    if len(loud) == 0: return [(s, e)]
    a, b = s + loud[0] * 0.01 - 0.08, s + loud[-1] * 0.01 + 0.18
    parts, start, k = [], a, int((a - s) / 0.01)
    end_k = min(len(q), int((b - s) / 0.01))
    while k < end_k:
        if q[k]:
            j = k
            while j < end_k and q[j]: j += 1
            if (j - k) * 0.01 > 0.4:
                parts.append((start, s + k * 0.01 + 0.15)); start = s + j * 0.01 - 0.15
            k = j
        else: k += 1
    parts.append((start, b))
    return parts


out = np.zeros(int(160 * SR), np.float32); xf = int(0.015 * SR)
t, lines, words, prev = 0.6, [], [], None
for n, (scene, spk, bid, en, (ws, we)) in enumerate(EP.LINES, 1):
    if n > 1:
        t += 0.75 if scene != prev else (0.55 if spk != "NARRATOR" or lines[-1]["speaker"] != "NARRATOR" else 0.4)
    prev = scene
    src = SRC.get(spk, A)
    s, e = refine(ws, we)
    parts = voiced_parts(s, e)
    l_start, spans = t, []
    for k, (ps, pe) in enumerate(parts):
        seg = src[int(ps * SR): int(pe * SR)].copy()
        r = np.linspace(0, 1, xf); seg[:xf] *= r; seg[-xf:] *= r[::-1]
        out[int(t * SR): int(t * SR) + len(seg)] += seg
        spans.append((t, t + (pe - ps), ps)); t += pe - ps
        if k < len(parts) - 1: t += 0.3
    toks = bid.replace(":", ": ").split()
    voiced = []
    for os_, oe, ps in spans:
        f0, f1 = int(ps / 0.01), int((ps + oe - os_) / 0.01)
        for k in range(f0, min(f1, len(env))):
            if env[k] > SIL + 6: voiced.append(os_ + (k - f0) * 0.01)
    if not voiced: voiced = [l_start, t]
    wl = np.array([max(2, len(re.sub(r"[^\w]", "", x))) + 1.5 for x in toks], float)
    cs = np.concatenate([[0], np.cumsum(wl)]) / wl.sum()
    for k, tok in enumerate(toks):
        i0 = int(cs[k] * (len(voiced) - 1))
        words.append({"line": n, "text": tok, "start": round(voiced[i0], 3)})
    lines.append({"n": n, "scene": scene, "speaker": spk, "bid": bid, "en": en, "start": round(l_start, 3), "end": round(t, 3)})
total = t + 3.2
out = out[: int(total * SR)]
ow = wave.open(os.path.join(pub, "voice.wav"), "w"); ow.setnchannels(1); ow.setsampwidth(2); ow.setframerate(SR)
ow.writeframes(np.clip(out, -32768, 32767).astype(np.int16).tobytes()); ow.close()

scenes = []
for L in lines:
    if scenes and scenes[-1]["id"] == L["scene"]: scenes[-1]["lines"].append(L["n"])
    else: scenes.append({"id": L["scene"], "start": 0 if not scenes else round(L["start"] - 0.35, 3), "lines": [L["n"]]})
for i, sc in enumerate(scenes):
    sc["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else round(total, 3)
# caption pages: <= 3 words, break at punctuation, never across lines
pages = []
for L in lines:
    ws_ = [w for w in words if w["line"] == L["n"]]
    cur = []
    for i, w in enumerate(ws_):
        cur.append(w)
        if len(cur) >= 3 or re.search(r"[.,?!:]$", w["text"]) or i == len(ws_) - 1:
            pages.append({"line": L["n"], "start": cur[0]["start"], "words": [dict(text=x["text"], start=x["start"]) for x in cur]}); cur = []
for i, p in enumerate(pages):
    nxt = pages[i + 1]["start"] if i + 1 < len(pages) else total
    same = i + 1 < len(pages) and pages[i + 1]["line"] == p["line"]
    p["end"] = round(nxt if same else min(nxt, lines[p["line"] - 1]["end"] + 0.4), 3)
json.dump({"duration": round(total, 3), "lines": lines, "scenes": scenes, "pages": pages, "keywords": sorted(EP.KEYWORDS)}, open(out_json, "w"), indent=1)
print(f"{total:.1f}s  {len(lines)} lines  {len(scenes)} scenes  {len(pages)} caption pages")
for sc in scenes: print(f"  {sc['id']:8s} {sc['start']:6.2f}-{sc['end']:6.2f} lines {sc['lines']}")
