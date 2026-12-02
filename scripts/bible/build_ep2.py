"""Build the dialog track + timeline for Bible Ep2 (The Cross).
Usage: build_ep2.py <kokoro dir (model.onnx, voices.bin)> <out_dir_public> <out_json>
Every line is synthesised with Kokoro-82M (one voice per character), coloured per speaker, loudness-matched,
then laid out with storytelling pauses. Word timings are spread over each line's voiced frames by word length."""
import json, os, re, subprocess, sys, wave
import numpy as np
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import ep2 as EP

kdir, pub, out_json = sys.argv[1:4]
tmp = os.path.join(pub, "_tmp"); os.makedirs(tmp, exist_ok=True)
K = Kokoro(os.path.join(kdir, "model.onnx"), os.path.join(kdir, "voices.bin"))
SR = 48000
CHAIN = ("highpass=f=70,equalizer=f=140:t=q:w=1:g=2,equalizer=f=330:t=q:w=1.2:g=-2,equalizer=f=3500:t=q:w=1.5:g=2,"
         "acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=3,alimiter=limit=0.9,loudnorm=I=-15:TP=-1.5:LRA=7")


def tts(text, voice, speed):
    s, sr = K.create(text, voice=voice, speed=speed, lang="en-us")
    s = s.astype(np.float32)
    nz = np.where(np.abs(s) > 0.01)[0]
    if len(nz): s = s[max(0, nz[0] - int(0.03 * sr)): nz[-1] + int(0.1 * sr)]
    return s, sr


def wav_write(p, a, sr, ch=1):
    w = wave.open(p, "w"); w.setnchannels(ch); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()


def wav_read(p):
    w = wave.open(p); return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def render_line(n, scene, spk, text):
    voice, speed, colour = EP.VOICES[spk]
    raw = os.path.join(tmp, f"l{n:02d}_raw.wav"); out = os.path.join(tmp, f"l{n:02d}.wav")
    if spk == "CROWD":
        # a mob: the same shout from 7 voices, slightly staggered, pitch-varied, spread wide in a big room
        parts = []
        for i, v in enumerate([voice] + EP.CROWD_EXTRA):
            s, sr = tts(text, v, speed * (0.97 + 0.03 * (i % 3)))
            parts.append(np.concatenate([np.zeros(int(sr * 0.045 * i), np.float32), s * (1 - 0.06 * i)]))
        L = max(len(p) for p in parts); a = sum(np.pad(p, (0, L - len(p))) for p in parts) / 3.2
        wav_write(raw, a, sr)
        colour = "aecho=0.8:0.7:90|160:0.3|0.2,lowpass=f=6500"
    else:
        s, sr = tts(text, voice, speed)
        wav_write(raw, s, sr)
    f = CHAIN if not colour else colour + "," + CHAIN
    if spk == "JESUS" and scene in ("cross", "dark"):   # on the cross: weaker, breathier, more distant
        f = "lowpass=f=7000,aecho=0.8:0.6:70|130:0.2|0.12," + CHAIN.replace("I=-15", "I=-17")
    if text == "It is finished.":
        f = "atempo=0.9,lowpass=f=6000,aecho=0.8:0.7:110|210:0.3|0.2," + CHAIN.replace("I=-15", "I=-18")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f, "-ar", str(SR), "-ac", "1", out], check=True)
    a = wav_read(out)
    nz = np.where(np.abs(a) > 0.012)[0]
    if len(nz): a = a[max(0, nz[0] - int(0.03 * SR)): nz[-1] + int(0.12 * SR)]
    return a


lines, words, chunks = [], [], []
t, prev = 0.35, None
for n, (scene, spk, text, pause) in enumerate(EP.LINES, 1):
    if prev is not None and scene != prev: t += 0.45            # breathe at scene changes
    prev = scene
    a = render_line(n, scene, spk, text)
    f = int(0.012 * SR); r = np.linspace(0, 1, f); a[:f] *= r; a[-f:] *= r[::-1]
    chunks.append((t, a))
    # word timings over voiced 10 ms frames
    hop = int(0.01 * SR); fr = a[: len(a) // hop * hop].reshape(-1, hop)
    env = 20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-9)
    voiced = [t + k * 0.01 for k in np.where(env > env.max() - 30)[0]] or [t, t + len(a) / SR]
    toks = text.split()
    wl = np.array([max(2, len(re.sub(r"[^\w]", "", x))) + 1.5 + (2.5 if re.search(r"[.,?!]$", x) else 0) for x in toks], float)
    cs = np.concatenate([[0], np.cumsum(wl)]) / wl.sum()
    for k, tok in enumerate(toks):
        i0 = int(cs[k] * (len(voiced) - 1))
        words.append({"line": n, "text": tok, "start": round(voiced[i0], 3)})
    lines.append({"n": n, "scene": scene, "speaker": spk, "text": text, "start": round(t, 3), "end": round(t + len(a) / SR, 3)})
    t += len(a) / SR + pause
total = t + 3.0
out = np.zeros(int(total * SR) + SR, np.float32)
for st, a in chunks:
    i = int(st * SR); out[i: i + len(a)] += a
out = out[: int(total * SR)]
out *= min(1.0, 0.95 / max(1e-6, np.abs(out).max()))
wav_write(os.path.join(pub, "voice.wav"), np.repeat(out[:, None], 2, 1).reshape(-1), SR, ch=2)

scenes = []
for L in lines:
    if scenes and scenes[-1]["id"] == L["scene"]: scenes[-1]["lines"].append(L["n"])
    else: scenes.append({"id": L["scene"], "start": 0 if not scenes else round(L["start"] - 0.4, 3), "lines": [L["n"]]})
for i, sc in enumerate(scenes):
    sc["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else round(total, 3)
pages = []
for L in lines:
    ws = [w for w in words if w["line"] == L["n"]]
    cur = []
    for i, w in enumerate(ws):
        cur.append(w)
        if len(cur) >= 4 or re.search(r"[.,?!]$", w["text"]) or i == len(ws) - 1:
            pages.append({"line": L["n"], "start": cur[0]["start"], "words": [dict(text=x["text"], start=x["start"]) for x in cur]}); cur = []
for i, p in enumerate(pages):
    L = lines[p["line"] - 1]
    nxt = pages[i + 1]["start"] if i + 1 < len(pages) else total
    p["end"] = round(min(nxt, L["end"] + 0.35) if (i + 1 < len(pages) and pages[i + 1]["line"] != p["line"]) else nxt, 3)
json.dump({"duration": round(total, 3), "lines": lines, "scenes": scenes, "pages": pages, "keywords": sorted(EP.KEYWORDS)}, open(out_json, "w"), indent=1)
print(f"{total:.1f}s  {len(lines)} lines  {len(scenes)} scenes  {len(pages)} caption pages")
for sc in scenes: print(f"  {sc['id']:8s} {sc['start']:6.2f}-{sc['end']:6.2f} lines {sc['lines']}")
