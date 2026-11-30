"""Snap caption word times to the real speech.  Usage: align_words.py <build dir> [lang]
Reads <build dir>/timing.json + voice.wav, runs faster-whisper with word timestamps on the voice, and aligns the script's
words to whisper's words letter by letter (difflib), so captions follow the voice even when whisper misspells Bidayuh.
Rewrites timing.json in place (keeps a .bak). Words with no match are interpolated between their neighbours."""
import sys, os, json, re, wave, shutil, difflib
import numpy as np

bd = sys.argv[1]
lang = sys.argv[2] if len(sys.argv) > 2 else "ms"
tj = os.path.join(bd, "timing.json")
if not os.path.exists(tj + ".bak"):
    shutil.copy(tj, tj + ".bak")
T = json.load(open(tj + ".bak"))

with wave.open(os.path.join(bd, "voice.wav")) as w:
    sr = w.getframerate()
    x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
if sr != 16000:  # simple polyphase-free resample (linear) is fine for ASR
    n = int(len(x) * 16000 / sr)
    x = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)

from faster_whisper import WhisperModel
m = WhisperModel("small", compute_type="int8")
segs, _ = m.transcribe(x, language=lang, word_timestamps=True, vad_filter=False)
ww = [(wd.word, wd.start, wd.end) for s in segs for wd in s.words]

norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
moved = []
for seg in T["segments"]:
    words = seg.get("words") or []
    if not words:
        continue
    s0, s1 = seg["start"], seg["end"]
    cand = [(t, a, b) for (t, a, b) in ww if a >= s0 - 0.3 and a <= s1 + 0.2]
    if not cand:
        continue
    wc, wt = [], []
    for t, a, b in cand:
        L = norm(t)
        for k, ch in enumerate(L):
            wc.append(ch); wt.append(a + (b - a) * k / max(1, len(L)))
    sc, own = [], []
    for i, wd in enumerate(words):
        for ch in norm(wd["text"]):
            sc.append(ch); own.append(i)
    if not sc:
        continue
    sm = difflib.SequenceMatcher(None, sc, wc, autojunk=False)
    first = {}
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            si = blk.a + k; i = own[si]
            pos_in_word = si - own.index(i)
            if i not in first:
                first[i] = wt[blk.b + k] - 0.055 * pos_in_word
    new = [first.get(i) for i in range(len(words))]
    # interpolate gaps, keep monotonic and inside the segment
    known = [i for i, v in enumerate(new) if v is not None]
    if not known:
        continue
    old = [wd["start"] for wd in words]
    for i in range(len(words)):
        if new[i] is None:
            lo = max([k for k in known if k < i], default=None); hi = min([k for k in known if k > i], default=None)
            if lo is not None and hi is not None:
                new[i] = new[lo] + (new[hi] - new[lo]) * (old[i] - old[lo]) / max(1e-6, old[hi] - old[lo])
            elif lo is not None:
                new[i] = new[lo] + (old[i] - old[lo])
            else:
                new[i] = new[hi] - (old[hi] - old[i])
    new[0] = min(new[0], words[0]["start"] + 0.15) if words[0]["start"] >= s0 else new[0]
    prev = s0 - 0.05
    for i, wd in enumerate(words):
        v = min(max(new[i], prev + 0.04), s1 - 0.05)
        moved.append(v - wd["start"]); wd["start"] = round(v, 3); prev = v
json.dump(T, open(tj, "w"), indent=1, ensure_ascii=False)
mv = np.abs(np.array(moved)) if moved else np.zeros(1)
print(f"aligned {len(moved)} words; median shift {np.median(mv):.2f}s, 90th pct {np.percentile(mv, 90):.2f}s, max {mv.max():.2f}s")
