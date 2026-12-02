import React from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {PASSION_SCENES, hammerTimes, lashTimes, lightningTimes, raiseAt} from './scenes';
import data from './data.json';

if (typeof document !== 'undefined') {
  const h = delayRender('rubik-b2');
  new FontFace('Rubik', `url(${staticFile('fonts/Rubik-Variable.woff2')}) format('woff2')`, {weight: '300 900'})
    .load()
    .then((f) => { document.fonts.add(f); continueRender(h); })
    .catch(() => continueRender(h));
}

type Line = {n: number; scene: string; speaker: string; text: string; start: number; end: number};
type Sc = {id: string; start: number; end: number; lines: number[]};
type Pg = {line: number; start: number; end: number; words: {text: string; start: number}[]};
type D = {duration: number; lines: Line[]; scenes: Sc[]; pages: Pg[]; keywords: string[]};
const D0 = data as unknown as D;
export const PASSION_DUR = D0.duration;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const KW = new Set(D0.keywords.map((k) => k.toLowerCase()));
const isKey = (w: string) => KW.has(w.toLowerCase().replace(/[^a-z0-9]/g, ''));
const lineAt = (n: number) => D0.lines.find((l) => l.n === n)!;
const S = (id: string) => D0.scenes.find((s) => s.id === id)!;
/** scene-local line starts/ends (what the scene components receive) */
const lnOf = (id: string) => S(id).lines.map((n) => lineAt(n).start - S(id).start);
const leOf = (id: string) => S(id).lines.map((n) => lineAt(n).end - S(id).start);
const abs = (id: string, xs: number[]) => xs.map((x) => x + S(id).start);

const LASH = abs('scourge', lashTimes(lnOf('scourge'), leOf('scourge')));
const HAMMER = abs('cross', hammerTimes(lnOf('cross')));
const RAISE = abs('cross', [raiseAt(lnOf('cross'), leOf('cross'))])[0];
const BOLT = abs('dark', lightningTimes(lnOf('dark')));
const QUAKE = lineAt(S('dark').lines[3]).start;

const SPK_COLOR: Record<string, string> = {NARRATOR: '#d8cfc0', JESUS: '#FFD23F', JUDAS: '#9fbf6a', PILATE: '#c9a3ff', CROWD: '#ff5a4a', SOLDIER: '#ff8a5a', CRIMINAL: '#8fd0ff', CENTURION: '#ffb070'};

const World: React.FC<{w: number; h: number}> = ({w, h}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const i = Math.max(0, D0.scenes.findIndex((s) => t >= s.start && t < s.end));
  const sc = D0.scenes[i];
  const local = t - sc.start;
  const C = PASSION_SCENES[sc.id];
  const wide = w > h;
  const dip = i > 0 ? 1 - interpolate(local, [0, 0.45], [0, 1], cl) : 0;
  const fadeIn = interpolate(t, [0, 0.8], [1, 0], cl);
  // flashes: whip (red), hammer (white), lightning (blue-white)
  const near = (xs: number[], a: number, b: number) => Math.max(0, ...xs.map((x) => interpolate(t - x, [0, a, b], [0, 1, 0], cl)));
  const lash = near(LASH, 0.04, 0.32);
  const ham = near(HAMMER, 0.03, 0.2);
  const bolt = near(BOLT, 0.03, 0.4) * (0.6 + 0.4 * Math.sin(t * 90));
  return (
    <AbsoluteFill>
      <ThreeCanvas key={sc.id} width={w} height={h} shadows camera={{fov: wide ? 30 : 34, position: [0, 2, 8]}} gl={{antialias: true, preserveDrawingBuffer: true}}>
        <C t={local} dur={sc.end - sc.start} ln={lnOf(sc.id)} le={leOf(sc.id)} wide={wide} />
      </ThreeCanvas>
      {/* cinematic grade: warm-dark vignette, heavier in the night / dark scenes */}
      <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 70% at 50% 45%, rgba(0,0,0,0) 50%, rgba(10,4,8,${['garden', 'arrest', 'scourge', 'thorns', 'dark'].includes(sc.id) ? 0.72 : 0.5}) 100%)`}} />
      {lash > 0 ? <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(255,230,220,0.6), rgba(150,0,0,0.75))', opacity: lash * 0.55}} /> : null}
      {ham > 0 ? <AbsoluteFill style={{background: '#fff', opacity: ham * 0.35}} /> : null}
      {bolt > 0 ? <AbsoluteFill style={{background: '#dfe6ff', opacity: bolt * 0.55}} /> : null}
      {dip > 0 ? <AbsoluteFill style={{background: sc.id === 'title' ? '#fff4e2' : '#000', opacity: dip * 0.9}} /> : null}
      {fadeIn > 0 ? <AbsoluteFill style={{background: '#000', opacity: fadeIn}} /> : null}
    </AbsoluteFill>
  );
};

/** speaker tag + word-by-word caption (keywords gold caps) */
const Captions: React.FC<{size: number; maxW: number}> = ({size, maxW}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const p = D0.pages.find((x) => t >= x.start && t < x.end);
  if (!p || t >= S('title').start) return null; // the title card carries its own text
  const ln = lineAt(p.line);
  const col = SPK_COLOR[ln.speaker] ?? '#fff';
  const dialog = ln.speaker !== 'NARRATOR';
  const popIn = interpolate(t - p.start, [0, 0.12], [0.92, 1], cl);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: size * 0.18, maxWidth: maxW}}>
      {dialog ? <div style={{fontFamily: 'Rubik', fontWeight: 800, fontSize: size * 0.42, letterSpacing: size * 0.04, color: '#120c10', background: col, borderRadius: size * 0.12, padding: `${size * 0.04}px ${size * 0.22}px`}}>{ln.speaker}</div> : null}
      <div style={{transform: `scale(${popIn})`, background: dialog ? 'rgba(14,8,12,0.62)' : 'rgba(14,8,12,0.4)', borderRadius: size * 0.28, padding: `${size * 0.12}px ${size * 0.38}px`, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: size * 0.24, fontFamily: 'Rubik', fontWeight: 800, fontSize: size, color: '#fff', textShadow: '0 3px 10px rgba(0,0,0,0.6)', fontStyle: dialog ? 'italic' : 'normal'}}>
        {p.words.map((w, i) => {
          const k = isKey(w.text);
          const on = t >= w.start - 0.03;
          return <span key={i} style={{color: k ? '#FFD23F' : '#fff', opacity: on ? 1 : 0.4}}>{k ? w.text.toUpperCase() : w.text}</span>;
        })}
      </div>
    </div>
  );
};

const speaking = (t: number) => {
  let v = 0;
  for (const l of D0.lines) {
    const a = l.start - 0.2, b = l.end + 0.2;
    if (t >= a - 0.5 && t <= b + 0.5) v = Math.max(v, interpolate(t, [a - 0.5, a, b, b + 0.5], [0, 1, 1, 0], cl));
  }
  return v;
};

type Fx = {t: number; src: string; volume: number; dur?: number};
const L = (n: number) => lineAt(n).start;
const span = (a: string, b: string) => S(b).end - S(a).start;
const SFX: Fx[] = [
  ...D0.scenes.slice(1).map((s) => ({t: s.start - 0.25, src: 'whoosh_organic', volume: 0.2})),
  {t: S('garden').start + 0.4, src: 'wind_loop', volume: 0.18, dur: span('garden', 'arrest')},
  {t: S('arrest').start + 0.3, src: 'ghost_whoosh', volume: 0.25},
  {t: L(S('arrest').lines[3]) + 0.2, src: 'whoosh_fast', volume: 0.3},
  {t: L(S('trial').lines[3]) - 0.3, src: 'crowd_cheer', volume: 0.16},
  ...LASH.flatMap((x) => [{t: x - 0.12, src: 'whoosh_short_a', volume: 0.35}, {t: x, src: 'snap_perc', volume: 0.5}, {t: x + 0.01, src: 'body_hit', volume: 0.22}]),
  {t: L(S('thorns').lines[2]) + 1.2, src: 'hit_organic', volume: 0.35},
  {t: S('road').start, src: 'wind_loop', volume: 0.15, dur: S('road').end - S('road').start},
  {t: L(S('road').lines[1]) + 0.3, src: 'thud', volume: 0.5},
  ...HAMMER.map((x) => ({t: x, src: 'clank', volume: 0.45})),
  {t: RAISE + 1.75, src: 'thud', volume: 0.55},
  {t: S('cross').start, src: 'wind_loop', volume: 0.22, dur: span('cross', 'why')},
  ...BOLT.map((x) => ({t: x, src: 'thunder', volume: 0.42})),
  {t: QUAKE - 0.1, src: 'boom', volume: 0.6},
  {t: QUAKE + 0.2, src: 'thunder', volume: 0.5},
  {t: QUAKE + 2.4, src: 'riser', volume: 0.25},
  {t: L(S('why').lines[0]) - 0.4, src: 'bowl_atmos', volume: 0.3},
  {t: S('title').start + 0.2, src: 'heaven_bells', volume: 0.32},
  {t: S('title').start + 0.3, src: 'boom', volume: 0.22},
];

const Sound: React.FC<{music: number}> = ({music}) => {
  const {fps, durationInFrames} = useVideoConfig();
  return (
    <>
      <Audio src={staticFile('b2/voice.wav')} />
      <Audio src={staticFile('music/ancient_rite.mp3')} loop volume={(f) => music * (1.6 - 0.75 * speaking(f / fps)) * interpolate(f, [0, fps * 1.5, durationInFrames - fps * 2.5, durationInFrames], [0.2, 1, 1, 0], cl)} />
      {SFX.map((s, i) => (
        <Sequence key={i} from={Math.max(0, Math.round(s.t * fps))} durationInFrames={s.dur ? Math.round(s.dur * fps) : undefined} layout="none">
          <Audio src={staticFile(`sfx/${s.src}.mp3`)} loop={!!s.dur} volume={(f) => s.volume * (s.dur ? interpolate(f, [0, fps, s.dur * fps - fps, s.dur * fps], [0, 1, 1, 0], cl) : 1)} />
        </Sequence>
      ))}
    </>
  );
};

type Props = {music: number};
/** TikTok / Reels 9:16 — captions inside the safe zone, above the app UI */
export const PassionTall: React.FC<Props> = ({music}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <World w={1080} h={1920} />
    <div style={{position: 'absolute', left: 90, right: 150, top: 1220, display: 'flex', justifyContent: 'center'}}><Captions size={60} maxW={840} /></div>
    <Sound music={music} />
  </AbsoluteFill>
);
/** YouTube 16:9 */
export const PassionLong: React.FC<Props> = ({music}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <World w={1920} h={1080} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 820, display: 'flex', justifyContent: 'center'}}><Captions size={54} maxW={1500} /></div>
    <Sound music={music} />
  </AbsoluteFill>
);
