# GLP-1 talking-head edit (Remotion)

Vertical 1080x1920 edit for TikTok / IG Reels.

## Pipeline
1. **Transcribe** – faster-whisper `medium`, English, word timestamps.
2. **Plan** – `scripts/edit_plan.py`: cold-open hook, removed retake, caption fixes, every motion graphic + SFX (authored in *source* time).
3. **Build** – `python3 scripts/build_edit.py transcript.json` cuts pauses > 0.42 s, maps everything to the edited timeline and writes
   `src/data/edit.json` + `public/src/voice_edit.wav` (cleaned voice, crossfaded cuts).
4. **Render** – `npm run preview` (half-res, proxy) / final: 
   `npx remotion render Main out/final.mp4 --props='{"videoSrc":"src/original.mp4","musicVolume":0.085}'`

`public/src/` (source video, proxy, voice) is git-ignored — regenerate with ffmpeg (see build notes in the script).

## Style (v2 — cinematic, after reference edit)
- Cinematic grade (desaturated, contrast, teal shadows, vignette), blur-whip transitions on section changes.
- Kinetic typography (blur-reveal, word by word) in the negative space above the head.
- Motion-graphics scenes on a navy stage with the speaker in a PiP card (face stays visible):
  cards, receptor diagram, fat/muscle bar, 10 kg blocks, metabolism gears, gauges.
- Small clean captions, upcoming words dimmed, keywords in red.

## B-roll (v3)
- Photos (CC via Openverse/Flickr, see CREDITS.md) cover ~55 % of the runtime: topic moments + every span where
  gaze analysis (MediaPipe face landmarks: eye look-down/side, head yaw/pitch) shows reading off-camera.
- Portrait photos: full-bleed Ken Burns. Landscape: framed card over a blurred copy. During scenes: swapped into the PiP card.

## Layout rules
- Safe zone (TikTok + IG): x 60–930, y 210–1440 (`src/theme.ts`).
- Face box measured from footage: x 380–760, y 610–1110 — no graphic enters it.
- Titles/stats live above the head, chips left of the face, captions on the chest.

## Audio
- Voice (studio chain): high-pass 75 Hz, denoise, +2.5 dB warmth @120 Hz, −3.5 dB mud @320 Hz, +3.5 dB presence @3.8 kHz, air shelf, de-esser, 2-stage compression, limiter, −12 LUFS.
- Master: `scripts/master.sh in.mp4 out.mp4` (limiter + −12 LUFS / −1 dBTP).
- Music: "Chill Wave" – Kevin MacLeod (incompetech.com), CC BY 4.0 → **credit required in the post caption**.
- SFX: Sonniss GDC Game Audio Bundle (royalty-free, commercial use, no attribution).

---
# Video 2 — Ozempic vs Mounjaro (trainer POV)
Composition `OzVsMj` (`src/v2/`). Opening selfie clip + 3 voice-over recordings, editorial style after the reference
(forest green / cream, Bodoni Moda titles, serif captions in green boxes, UI-card animations, title behind the speaker).

1. Voice: studio chain per file (see above), −12 LUFS each.
2. `python3 scripts/segment_person.py public/v2/opening.mp4 public/v2/cut` → person cut-outs (MediaPipe selfie multiclass) for text-behind-subject.
3. `python3 scripts/build_v2.py <transcripts dir>` → cuts pauses > 0.26 s, writes `src/v2/data.json` + `public/v2/voice_edit.wav`.
   Creative plan lives in `scripts/plan_v2.py` (scenes anchored to spoken words).
4. `npx remotion render OzVsMj out/ozvsmj.mp4` then `scripts/master.sh`.

## Video 2 — v3 edit (slate / floating-cards reference)
Composition `OzVsMjV3` (`src/v3/`), same recordings + cuts as v2, plan in `scripts/plan_v3.py`:
split-screen opening (media cards on top, speaker below) → punch-in close-up; VO scenes as floating cards on a slate
background — code windows, UI chips (timer, progress, CALORIE DEFICIT ✓), big counters, red X, popping cards, comment bar.
Build: `PLAN=plan_v3 OUT=src/v3/data.json python3 scripts/build_v2.py <transcripts dir>`.

---
# Video 4 — Progressive Overload (cream / rust reference)
Composition `ProgressiveOverload` (`src/v5/PO.tsx`), plan in `scripts/plan_v5.py`.
Single selfie take → pauses cut, studio voice, eye-anchored punch-ins (MediaPipe face track → `src/v5/face.json`),
cream cut-aways (terminal, training log, stair chart, STOP cards, workout.log, last-week vs this-week), squared
Chakra Petch numbers/captions with rust keyword boxes, Sonniss SFX (plate clank, typing, ticks, thuds, paper).
Build: `PLAN=plan_v5 OUT=src/v5/data.json MEDIA=public/v5 python3 scripts/build_v2.py <transcripts dir>`.

---
# Bible series Ep2 — The Cross (the Passion)
Compositions `PassionTall` (TikTok 9:16) and `PassionLong` (YouTube 16:9), `src/b2/`. Same 3D world and characters as Ep1.
Ten scenes: Gethsemane → arrest (Judas' kiss) → Pilate / "Crucify him!" → flogging → crown of thorns → carrying the cross (Simon)
→ Golgotha ("Father, forgive them", the thief, paradise) → darkness, "It is finished", earthquake, temple curtain → Isaiah 53:5 / centurion → title.
Dialogue is spoken by separate voices (narrator, Jesus, Judas, Pilate, crowd, soldier, criminal, centurion). The script and the voice for each part are in `scripts/bible/ep2.py`.
The violence is stylised (whip swings shown as red flashes, a few lash marks, no gore).

1. Voice: `python3 scripts/bible/build_ep2.py <kokoro dir> public/b2 src/b2/data.json`.
   The Kokoro-82M ONNX files are `kokoro-v1.0.onnx` → `model.onnx` and `voices-v1.0.bin` → `voices.bin`, from the kokoro-onnx GitHub releases.
   The crowd is 7 voices layered. Jesus on the cross is weaker and further away, with more reverb on "It is finished".
2. Preview stills: `node scripts/bible/stills.mjs PassionTall <dir> 12 34.5 70 …` (seconds).
3. `npx remotion render PassionTall out/passion_tall_raw.mp4 --gl=swangle` then `scripts/master.sh out/passion_tall_raw.mp4 out/passion_tall.mp4`.
   (Headless WebGL in the cloud container needs `--gl=swangle`.)

Music: "Ancient Rite" by Kevin MacLeod (incompetech.com), CC BY 4.0. **Credit it in the post caption.** SFX: Sonniss GDC bundle.
