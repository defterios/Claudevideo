import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import dataEn from './data.json';

/** "The Word of God" verse film — Joshua 1:9. Soft pastel hand-drawn landscape (thin ink lines, peach sky, teal river);
 * two travellers cross the Jordan on stepping stones toward Jericho as the sun rises; the verse appears word by word on top. */
if (typeof document !== 'undefined') {
  for (const [fam, file, st, wt] of [['EB Garamond', 'EBGaramond-400.woff2', 'normal', '400'], ['EB Garamond', 'EBGaramond-500.woff2', 'normal', '500'], ['EB Garamond', 'EBGaramond-400i.woff2', 'italic', '400']] as const) {
    const h = delayRender('font ' + fam + st + wt);
    new FontFace(fam, `url(${staticFile('fonts/' + file)}) format('woff2')`, {style: st, weight: wt}).load()
      .then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }
}
type W = {text: string; start: number; key?: boolean};
type Pg = {start: number; end: number; words: W[]};
type Line = {text: string; start: number; end: number};
type D = {duration: number; pages: Pg[]; lines: Line[]};
type Lang = 'en' | 'bdy';
const TXT: Record<Lang, {kicker: string; book: string; sub: string; ref: string; voice: string; bed: string}> = {
  en: {kicker: 'THE WORD OF GOD', book: 'Joshua 1', sub: 'Be strong and of a good courage', ref: 'JOSHUA 1:9 · KJV', voice: 'v103/voice.mp3', bed: 'v103/bed.mp3'},
  bdy: {kicker: 'KIASA TOPA', book: 'Joshua 1', sub: '', ref: 'JOSHUA 1:9', voice: 'v103/voice_bdy.mp3', bed: 'v103/bed_bdy.mp3'},
};
const INK = '#5E5752', TEAL = '#A7DCD3', TEAL2 = '#7FC3B8';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Traveller: React.FC<{x: number; y: number; t: number; walk: number; robe: string; woman?: boolean; s?: number}> = ({x, y, t, walk, robe, woman, s = 1}) => {
  const sw = Math.sin(t * 7) * 9 * walk, bob = Math.abs(Math.sin(t * 7)) * 3 * walk;
  return (
    <g transform={`translate(${x} ${y - bob}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      <ellipse cx={0} cy={2} rx={26} ry={5} fill="#000" opacity={0.08} />
      <line x1={-6} y1={-30} x2={-6 + sw} y2={0} stroke={INK} strokeWidth={3} /><line x1={6} y1={-30} x2={6 - sw} y2={0} stroke={INK} strokeWidth={3} />
      <path d="M -18 -32 L -13 -96 Q 0 -104 13 -96 L 18 -32 Z" fill={robe} stroke={INK} strokeWidth={2.5} />
      <path d={`M -12 -88 L ${-22 - sw * 0.4} -58`} stroke={INK} strokeWidth={3} />
      {woman
        ? <g><circle cx={0} cy={-110} r={11} fill="#EAC9A6" stroke={INK} strokeWidth={2.5} /><path d="M -14 -104 Q -16 -126 0 -126 Q 16 -126 14 -104 L 16 -80 L 10 -100 Q 0 -112 -10 -100 L -16 -80 Z" fill="#7C808C" stroke={INK} strokeWidth={2.5} /><circle cx={16} cy={-62} r={10} fill="#D9B56A" stroke={INK} strokeWidth={2.5} /></g>
        : <g><circle cx={0} cy={-110} r={11} fill="#EAC9A6" stroke={INK} strokeWidth={2.5} /><path d="M -11 -114 Q 0 -128 11 -114" fill="#6B4A32" stroke={INK} strokeWidth={2.5} /><path d="M -6 -102 Q 0 -94 6 -102" fill="#6B4A32" stroke={INK} strokeWidth={2} /><line x1={20} y1={-120} x2={26} y2={4} stroke="#8A6A44" strokeWidth={3.5} /><line x1={13} y1={-80} x2={21} y2={-82} stroke={INK} strokeWidth={3} /></g>}
    </g>
  );
};
const Tree: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke={INK} strokeWidth={2.5} strokeLinecap="round">
    <path d="M 0 0 L 0 -70 M 0 -50 L -14 -64 M 0 -58 L 12 -72" />
    <path d="M -34 -78 Q -44 -112 -16 -122 Q -4 -146 18 -130 Q 42 -128 38 -100 Q 46 -76 20 -72 Q 0 -62 -18 -70 Q -38 -66 -34 -78 Z" fill="#F7F2EA" />
    <path d="M -10 -110 q 6 4 0 10 M 12 -104 q 6 4 0 10 M 0 -90 q 6 4 0 10" />
  </g>
);
const Tuft: React.FC<{x: number; y: number}> = ({x, y}) => <path d={`M ${x - 10} ${y} q 4 -14 6 -18 M ${x} ${y} q 0 -16 2 -22 M ${x + 10} ${y} q -2 -14 -6 -18`} fill="none" stroke={INK} strokeWidth={2} strokeLinecap="round" />;

const Land: React.FC<{t: number; sun: number}> = ({t, sun}) => {
  const mts = 'M -1500 -40 L -1300 -170 L -1180 -110 L -1020 -250 L -900 -150 L -760 -230 L -600 -120 L -420 -270 L -260 -170 L -120 -240 L 40 -140 L 220 -290 L 380 -190 L 520 -250 L 700 -140 L 880 -230 L 1040 -150 L 1220 -260 L 1400 -120 L 1600 -200 L 1800 -60';
  const sunY = -170 - sun * 170;
  return (
    <g>
      <g opacity={sun}><circle cx={300} cy={sunY} r={230} fill="url(#sunGlow)" /><circle cx={300} cy={sunY} r={46} fill="#FCE7AE" stroke="#E8B86A" strokeWidth={3} />{Array.from({length: 14}).map((_, i) => { const a = (i / 14) * Math.PI * 2; return <line key={i} x1={300 + Math.cos(a) * 60} y1={sunY + Math.sin(a) * 60} x2={300 + Math.cos(a) * 80} y2={sunY + Math.sin(a) * 80} stroke="#E8B86A" strokeWidth={3} strokeLinecap="round" />; })}</g>
      <path d={`${mts} L 1800 40 L -1500 40 Z`} fill="#EBDDD2" opacity={0.85} />
      <path d={mts} fill="none" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      {[[-1400, -320], [-700, -360], [900, -330]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} l 60 0 M ${x + 20} ${y + 12} l 60 0`} stroke={INK} strokeWidth={2} strokeLinecap="round" opacity={0.6} />)}
      <rect x={-1600} y={40} width={3500} height={1600} fill="#F4EEE5" />
      <path d="M -1600 40 Q -800 28 0 40 Q 800 52 1900 34" fill="none" stroke={INK} strokeWidth={2.5} />
      {/* Jericho's walls */}
      <g transform="translate(560 40)" fill="#F4EEE5" stroke={INK} strokeWidth={2.5}>
        <path d="M 0 0 L 0 -42 L 300 -42 L 300 0" />
        {[0, 90, 200, 280].map((x) => <path key={x} d={`M ${x - 18} 0 L ${x - 18} -78 L ${x + 18} -78 L ${x + 18} 0 M ${x - 18} -78 l 0 -8 l 8 0 l 0 8 m 6 0 l 0 -8 l 8 0 l 0 8 m 6 0 l 0 -8 l 8 0 l 0 8`} />)}
      </g>
      {/* path */}
      <path d="M -1600 74 L -170 70 M -1600 100 L -190 96 M 250 70 L 1900 66 M 250 96 L 1900 92" stroke={INK} strokeWidth={2.5} fill="none" />
      {Array.from({length: 26}).map((_, i) => <path key={i} d={`M ${-1500 + i * 52} 86 l 14 0`} stroke={INK} strokeWidth={1.6} opacity={0.5} />)}
      {/* river (Jordan): from the crossing toward the viewer */}
      <path d="M -170 64 L 260 60 Q 500 400 1300 1600 L -900 1600 Q -500 600 -170 64 Z" fill={TEAL} stroke={INK} strokeWidth={2.5} />
      <path d="M -170 64 L 260 60 L 230 110 L -190 116 Z" fill={TEAL2} opacity={0.5} />
      {Array.from({length: 60}).map((_, i) => { const yy = 140 + rnd(i) * 1300; const half = (yy - 60) * 0.55 + 220; const cx = 45 + (yy - 60) * 0.12 + (rnd(i + 9) - 0.5) * 2 * half * 0.8; const ph = (t * 0.6 + i) % 1; return <path key={i} d={`M ${cx - 16} ${yy} q 8 -6 16 0 q 8 6 16 0`} fill="none" stroke="#5E9E95" strokeWidth={2} opacity={0.6 - 0.3 * ph} />; })}
      {/* stepping stones */}
      {Array.from({length: 8}).map((_, i) => <ellipse key={i} cx={-150 + i * 56} cy={74} rx={24} ry={9} fill="#E6E1D8" stroke={INK} strokeWidth={2.5} />)}
      {/* reeds & grass */}
      {[-260, -320, -380, -480, -620].map((x, i) => <path key={i} d={`M ${x} ${180 + i * 90} l -6 -60 M ${x + 10} ${180 + i * 90} l 4 -70 M ${x + 20} ${180 + i * 90} l 10 -54`} stroke={INK} strokeWidth={2} strokeLinecap="round" />)}
      {Array.from({length: 22}).map((_, i) => <Tuft key={i} x={-1500 + rnd(i) * 1100} y={160 + rnd(i + 4) * 900} />)}
      {Array.from({length: 18}).map((_, i) => <Tuft key={i + 40} x={500 + rnd(i + 20) * 1300} y={150 + rnd(i + 24) * 700} />)}
      <Tree x={-1150} y={60} s={1.1} /><Tree x={-760} y={52} s={0.8} /><Tree x={470} y={50} s={0.9} /><Tree x={980} y={52} s={1.0} /><Tree x={1300} y={58} s={1.2} />
      {Array.from({length: 5}).map((_, i) => { const bx = -400 + i * 140 + t * 30, by = -380 - (i % 2) * 40; return <path key={i} d={`M ${bx - 12} ${by} q 6 -${6 + 3 * Math.sin(t * 8 + i)} 12 0 q 6 -${6 + 3 * Math.sin(t * 8 + i)} 12 0`} fill="none" stroke={INK} strokeWidth={2} opacity={sun * 0.8} />; })}
    </g>
  );
};

const VerseText: React.FC<{pages: Pg[]; t: number}> = ({pages, t}) => {
  // the newest phrase wins as soon as it starts (no hold-over of the previous one), shown a touch early
  let k = -1;
  for (let i = 0; i < pages.length; i++) if (t >= pages[i].start - 0.15) k = i;
  const p = k >= 0 ? pages[k] : null;
  if (!p) return null;
  const nextStart = k + 1 < pages.length ? pages[k + 1].start - 0.15 : Infinity;
  if (t >= Math.min(p.end + 0.6, nextStart)) return null;
  const o = interpolate(t, [p.start - 0.15, p.start - 0.03, p.end + 0.4, p.end + 0.6], [0, 1, 1, 0], cl);
  return (
    <div style={{opacity: o, fontFamily: 'EB Garamond', fontSize: 74, lineHeight: 1.18, textAlign: 'center', color: '#2E2824', maxWidth: 860}}>
      {p.words.map((w, i) => { const on = t >= w.start - 0.08; return <span key={i} style={{opacity: on ? 1 : 0.28, transition: 'none', letterSpacing: w.text === 'LORD' ? 4 : 0, fontSize: w.text === 'LORD' ? 60 : 74}}>{w.text}{i < p.words.length - 1 ? ' ' : ''}</span>; })}
    </div>
  );
};
const TitleCard: React.FC<{o: number; X: (typeof TXT)['en']}> = ({o, X}) => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: 300, flexDirection: 'column', opacity: o}}>
    <div style={{fontFamily: 'EB Garamond', fontSize: 34, letterSpacing: 10, color: '#4A433E'}}>{X.kicker}</div>
    <div style={{fontFamily: 'EB Garamond', fontWeight: 500, fontSize: 150, color: '#2E2824', marginTop: 8}}>{X.book}</div>
    {X.sub ? <div style={{fontFamily: 'EB Garamond', fontStyle: 'italic', fontSize: 48, color: '#4A433E', marginTop: 4}}>{X.sub}</div> : null}
  </AbsoluteFill>
);

export const VerseTall: React.FC<{lang?: Lang; data?: D; sub?: string}> = ({lang = 'en', data, sub}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const Dd = (data ?? (dataEn as unknown as D));
  const X = {...TXT[lang], ...(sub !== undefined ? {sub} : {})};
  const L = Dd.lines;
  const first = L[0].start, cross0 = L[2].start - 0.4, cross1 = L[3].start + 0.6, last = L[L.length - 1].end;
  const endCard = Dd.duration - 2.6;
  // traveller path: walk to the bank → stepping stones → toward Jericho
  const px = t < cross0 ? interpolate(t, [0, cross0], [-1000, -200], cl) : t < cross1 ? interpolate(t, [cross0, cross1], [-200, 270], cl) : interpolate(t, [cross1, Dd.duration], [270, 760], cl);
  const onStones = t >= cross0 && t < cross1;
  const hop = onStones ? Math.abs(Math.sin((t - cross0) * Math.PI * 1.8)) * 10 : 0;
  const sun = ease(t, L[3].start + 0.8, L[3].start + 3.0);
  const z = interpolate(t, [0, first, cross0 - 0.5, cross0 + 0.6, cross1 - 0.4, cross1 + 1.2, endCard], [0.85, 0.95, 1.05, 1.45, 1.45, 1.0, 0.9], {...cl, easing: Easing.inOut(Easing.cubic)});
  const camX = interpolate(t, [0, first, cross0, cross1, endCard], [-500, -700, -150, 230, 380], {...cl, easing: Easing.inOut(Easing.cubic)});
  const camY = interpolate(t, [0, cross0, cross0 + 0.6, cross1, cross1 + 1.2, endCard], [-60, -40, 10, 10, -80, -120], {...cl, easing: Easing.inOut(Easing.cubic)});
  const landO = Math.min(ease(t, 0.8, 2.6), 1 - ease(t, endCard - 1.6, endCard - 0.2));
  const titleO = Math.max(1 - ease(t, first - 0.9, first - 0.1), ease(t, endCard, endCard + 0.6));
  const tagO = Math.min(ease(t, first - 0.2, first + 0.4), 1 - ease(t, last + 0.6, last + 1.2));
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #C9CDD6 0%, #E2D5CC 40%, #F2C9A8 100%)'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', opacity: landO}}>
        <defs><radialGradient id="sunGlow"><stop offset="0" stopColor="#FFE7A8" stopOpacity="0.9" /><stop offset="1" stopColor="#FFE7A8" stopOpacity="0" /></radialGradient></defs>
        <g transform={`translate(540 1180) scale(${z}) translate(${-camX} ${-camY})`}>
          <Land t={t} sun={sun} />
          <Traveller x={px - 60} y={78 - hop} t={t} walk={t > 1 && t < Dd.duration - 1 ? 1 : 0} robe="#B65A32" />
          <Traveller x={px + 4} y={80 - (onStones ? Math.abs(Math.sin((t - cross0) * Math.PI * 1.8 + 1)) * 10 : 0)} t={t + 0.4} walk={t > 1 && t < Dd.duration - 1 ? 1 : 0} robe="#8A8F99" woman />
        </g>
      </svg>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(232,226,220,0.55) 0%, rgba(232,226,220,0) 30%)'}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 210, flexDirection: 'column'}}>
        <div style={{opacity: tagO, fontFamily: 'EB Garamond', fontSize: 30, letterSpacing: 8, color: '#5A524C', marginBottom: 26}}>{X.ref}</div>
        <VerseText pages={Dd.pages} t={t} />
      </AbsoluteFill>
      <TitleCard o={titleO} X={X} />
      <Audio src={staticFile(X.voice)} />
      <Audio src={staticFile(X.bed)} volume={0.95} />
    </AbsoluteFill>
  );
};
export const VERSE_DUR = (dataEn as unknown as D).duration;
