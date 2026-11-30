import React from 'react';
import {AbsoluteFill, Audio, Easing, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import dataEn from './data.json';
import dataBdy from './data_bdy.json';

/** Special 3 — Christmas, in the soft pastel hand-drawn "Word of God" style (thin ink lines, peach/blue skies,
 * serif text at the top, title cards). Joyful; the finale turns to Christmas red & green with snow. */
if (typeof document !== 'undefined') {
  for (const [file, st, wt] of [['EBGaramond-400.woff2', 'normal', '400'], ['EBGaramond-500.woff2', 'normal', '500'], ['EBGaramond-400i.woff2', 'italic', '400']] as const) {
    const h = delayRender('font EBG ' + st + wt);
    new FontFace('EB Garamond', `url(${staticFile('fonts/' + file)}) format('woff2')`, {style: st, weight: wt}).load()
      .then((f) => { document.fonts.add(f); continueRender(h); }).catch(() => continueRender(h));
  }
}
type Wd = {text: string; start: number; key?: boolean};
type Pg = {start: number; end: number; words: Wd[]};
type Sc = {id: string; start: number; end: number; w: Record<string, number>};
type D = {duration: number; pages: Pg[]; scenes: Sc[]; lines: {start: number; end: number}[]};
type Lang = 'en' | 'bdy';
type P = {t: number; dur: number; w: (k: string, f: number) => number; X: (typeof TXT)['en']};
const TXT = {
  en: {kicker: 'SPECIAL 3', title: 'Christmas', sub: 'Why December 25?', endTitle: 'Merry Christmas', endSub: 'May God be with you', dec: 'December', mar: 'March', voice: 'v102/voice.mp3', bed: 'v102/bed.mp3'},
  bdy: {kicker: 'SPECIAL 3', title: 'Krismas', sub: 'Oni wat 25 onuburan 12?', endTitle: 'Merry Christmas', endSub: 'Sa Topa ogi duoh ingan', dec: 'Buran 12', mar: 'Buran 3', voice: 'v102/voice_bdy.mp3', bed: 'v102/bed_bdy.mp3'},
};
const INK = '#5E5752', CREAM = '#F5EFE6', TEAL = '#A7DCD3', RED = '#D8574A', GREEN = '#5FA87A', GOLD = '#E8B455';
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.inOut(Easing.cubic)});
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const lit = (t: number, a: number) => ease(t, a - 0.15, a + 0.45);

/* ---------- pastel building blocks (screen coords 1080x1920; text lives in y 150-450) ---------- */
const Sky: React.FC<{mode?: 'day' | 'dusk' | 'night' | 'xmas'; k?: number}> = ({mode = 'day'}) => {
  const g = {day: ['#C9CDD6', '#E2D5CC', '#F2C9A8'], dusk: ['#B9B8CC', '#D9C4C4', '#F0BE9C'], night: ['#2F3654', '#4A4F72', '#7A6F86'], xmas: ['#CFD8DF', '#E7E1DA', '#F4D9C6']}[mode];
  return <g><defs><linearGradient id={`sky_${mode}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={g[0]} /><stop offset="0.45" stopColor={g[1]} /><stop offset="1" stopColor={g[2]} /></linearGradient></defs><rect width={1080} height={1920} fill={`url(#sky_${mode})`} /></g>;
};
const Stars: React.FC<{t: number; n?: number}> = ({t, n = 50}) => <g>{Array.from({length: n}).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={480 + rnd(i + 30) * 700} r={1.5 + rnd(i + 2) * 2.2} fill="#FFF6DA" opacity={0.4 + 0.5 * Math.sin(t * 2 + i * 1.7)} />)}</g>;
const Ground: React.FC<{y?: number; night?: boolean; snow?: boolean}> = ({y = 1380, night, snow}) => (
  <g>
    <path d={`M -20 ${y + 40} Q 280 ${y - 30} 540 ${y + 10} Q 820 ${y + 40} 1100 ${y - 20} L 1100 1940 L -20 1940 Z`} fill={snow ? '#FBFAF7' : night ? '#4A4A60' : CREAM} stroke={INK} strokeWidth={2.5} />
    {!snow ? Array.from({length: 12}).map((_, i) => <path key={i} d={`M ${60 + rnd(i) * 960 - 8} ${y + 120 + rnd(i + 5) * 380} q 4 -14 6 -18 M ${60 + rnd(i) * 960} ${y + 120 + rnd(i + 5) * 380} q 0 -16 2 -22 M ${60 + rnd(i) * 960 + 8} ${y + 120 + rnd(i + 5) * 380} q -2 -14 -6 -18`} fill="none" stroke={night ? '#9A9AB0' : INK} strokeWidth={2} strokeLinecap="round" />) : null}
  </g>
);
const Hills: React.FC<{y?: number; night?: boolean}> = ({y = 1280, night}) => (
  <path d={`M -20 ${y} L 120 ${y - 90} L 230 ${y - 40} L 380 ${y - 140} L 520 ${y - 60} L 660 ${y - 150} L 800 ${y - 70} L 940 ${y - 120} L 1100 ${y - 40} L 1100 ${y + 140} L -20 ${y + 140} Z`} fill={night ? '#3E4260' : '#EBDDD2'} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
);
const Town: React.FC<{y?: number; glow?: number; night?: boolean}> = ({y = 1370, glow = 0, night}) => (
  <g stroke={INK} strokeWidth={2.5} fill={night ? '#5A5A74' : CREAM}>
    {[[70, 130, 90], [210, 160, 120], [380, 120, 80], [690, 150, 110], [860, 140, 95], [990, 110, 70]].map(([x, w, h], i) => <g key={i}><rect x={x} y={y - h} width={w} height={h} /><rect x={x + w / 2 - 12} y={y - h + 26} width={24} height={30} fill={glow > 0 ? GOLD : night ? '#3A3A50' : CREAM} opacity={glow > 0 ? 0.5 + 0.5 * glow : 1} />{i % 2 ? <path d={`M ${x + 10} ${y - h} q ${w / 2 - 10} -40 ${w - 20} 0`} /> : null}</g>)}
  </g>
);
const Person: React.FC<{x: number; y: number; s?: number; robe: string; t?: number; walk?: number; head?: 'man' | 'woman' | 'child'; arms?: 'down' | 'up' | 'hold'; glow?: number}> = ({x, y, s = 1, robe, t = 0, walk = 0, head = 'man', arms = 'down', glow = 0}) => {
  const sw = Math.sin(t * 7) * 9 * walk;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
      {glow > 0 ? <circle cx={0} cy={-70} r={120} fill="url(#halo)" opacity={glow} /> : null}
      <ellipse cx={0} cy={2} rx={26} ry={5} fill="#000" opacity={0.08} />
      <line x1={-6} y1={-30} x2={-6 + sw} y2={0} stroke={INK} strokeWidth={3} /><line x1={6} y1={-30} x2={6 - sw} y2={0} stroke={INK} strokeWidth={3} />
      <path d="M -18 -32 L -13 -96 Q 0 -104 13 -96 L 18 -32 Z" fill={robe} stroke={INK} strokeWidth={2.5} />
      {arms === 'up' ? <path d="M -12 -90 L -30 -124 M 12 -90 L 30 -124" stroke={INK} strokeWidth={3} /> : arms === 'hold' ? <path d="M -12 -88 Q -4 -66 12 -70" stroke={INK} strokeWidth={3} fill="none" /> : <path d={`M -12 -88 L ${-20 - sw * 0.4} -58`} stroke={INK} strokeWidth={3} />}
      <circle cx={0} cy={-110} r={11} fill="#EAC9A6" stroke={INK} strokeWidth={2.5} />
      {head === 'woman' ? <path d="M -14 -104 Q -16 -126 0 -126 Q 16 -126 14 -104 L 16 -80 L 10 -100 Q 0 -112 -10 -100 L -16 -80 Z" fill="#6F8FB0" stroke={INK} strokeWidth={2.5} />
        : head === 'man' ? <g><path d="M -11 -114 Q 0 -128 11 -114" fill="#6B4A32" stroke={INK} strokeWidth={2.5} /><path d="M -6 -102 Q 0 -94 6 -102" fill="#6B4A32" stroke={INK} strokeWidth={2} /></g>
        : <path d="M -11 -114 Q 0 -126 11 -114" fill="#6B4A32" stroke={INK} strokeWidth={2.5} />}
    </g>
  );
};
const Angel: React.FC<{x: number; y: number; s?: number; o?: number; t: number}> = ({x, y, s = 1, o = 1, t}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 1.5) * 6}) scale(${s})`} opacity={o}>
    <circle cx={0} cy={-70} r={200} fill="url(#halo)" />
    <path d={`M -10 -90 Q -90 -${150 + Math.sin(t * 3) * 10} -110 -60 Q -60 -70 -14 -60 Z M 10 -90 Q 90 -${150 + Math.sin(t * 3) * 10} 110 -60 Q 60 -70 14 -60 Z`} fill="#FBF6EA" stroke={INK} strokeWidth={2.5} />
    <path d="M -20 -10 L -14 -96 Q 0 -104 14 -96 L 20 -10 Z" fill="#FBF6EA" stroke={INK} strokeWidth={2.5} />
    <circle cx={0} cy={-110} r={11} fill="#EAC9A6" stroke={INK} strokeWidth={2.5} />
    <ellipse cx={0} cy={-130} rx={14} ry={4} fill="none" stroke={GOLD} strokeWidth={3} />
  </g>
);
const Sheep: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={2.2}>
    <line x1={-14} y1={-6} x2={-14} y2={10} /><line x1={12} y1={-6} x2={12} y2={10} />
    <path d="M -30 -10 q -6 -20 10 -24 q 6 -14 22 -8 q 16 -6 20 10 q 14 8 0 22 q -20 10 -40 4 q -16 4 -12 -4 Z" fill="#FBFAF7" />
    <ellipse cx={30} cy={-16} rx={9} ry={7} fill="#7A706A" />
  </g>
);
const Stable: React.FC<{x: number; y: number; s?: number; glow?: number; t: number}> = ({x, y, s = 1, glow = 0, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-90} r={260} fill="url(#halo)" opacity={0.3 + 0.7 * glow} />
    <path d="M -230 0 L -230 -170 L 0 -270 L 230 -170 L 230 0" fill="none" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M -260 -160 L 0 -290 L 260 -160" fill="none" stroke={INK} strokeWidth={3} />
    {[-150, -40, 70, 170].map((xx, i) => <path key={i} d={`M ${xx} -${200 - (i % 2) * 20} l 40 -18`} stroke={INK} strokeWidth={2} />)}
    <Person x={-120} y={0} s={1.0} robe="#7C9CC0" head="woman" t={t} />
    <Person x={130} y={0} s={1.05} robe="#B6744A" head="man" t={t} />
    <path d="M -50 -10 L 50 -10 L 40 -46 L -40 -46 Z M -44 -46 L -60 -60 M 44 -46 L 60 -60" fill="#D9B56A" stroke={INK} strokeWidth={2.5} />
    <ellipse cx={0} cy={-52} rx={26} ry={12} fill="#FBF6EA" stroke={INK} strokeWidth={2.5} /><circle cx={18} cy={-58} r={9} fill="#EAC9A6" stroke={INK} strokeWidth={2} />
    <circle cx={6} cy={-56} r={60} fill="url(#halo)" opacity={glow} />
  </g>
);
const Star: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={150 * s} fill="url(#halo)" stroke="none" />
    <path d={`M ${x} ${y - 46 * s} L ${x + 9 * s} ${y - 9 * s} L ${x + 46 * s} ${y} L ${x + 9 * s} ${y + 9 * s} L ${x} ${y + 46 * s} L ${x - 9 * s} ${y + 9 * s} L ${x - 46 * s} ${y} L ${x - 9 * s} ${y - 9 * s} Z`} fill="#FCE7AE" stroke={GOLD} strokeWidth={2.5} />
  </g>
);
const Page: React.FC<{x: number; y: number; day: string; mon: string; s?: number; o?: number; red?: boolean}> = ({x, y, day, mon, s = 1, o = 1, red}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-150} y={-180} width={300} height={340} rx={10} fill="#FBF8F2" stroke={INK} strokeWidth={3} />
    <rect x={-150} y={-180} width={300} height={70} rx={10} fill={red ? RED : '#C9B9A8'} stroke={INK} strokeWidth={3} />
    {[-90, 90].map((xx) => <circle key={xx} cx={xx} cy={-180} r={10} fill={CREAM} stroke={INK} strokeWidth={3} />)}
    <text x={0} y={-130} fontFamily="EB Garamond" fontSize={42} fill="#FFFFFF" textAnchor="middle">{mon}</text>
    <text x={0} y={90} fontFamily="EB Garamond" fontWeight={500} fontSize={170} fill="#2E2824" textAnchor="middle">{day}</text>
  </g>
);
const Book: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={3} fill="#FBF8F2">
    <path d="M 0 0 Q -130 -40 -260 0 L -260 -280 Q -130 -320 0 -280 Q 130 -320 260 -280 L 260 0 Q 130 -40 0 0 Z" /><path d="M 0 0 L 0 -280" />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M -220 ${-230 + i * 44} L -40 ${-224 + i * 44} M 40 ${-224 + i * 44} L 220 ${-230 + i * 44}`} strokeWidth={2} opacity={0.6} />)}
  </g>
);
const Sun: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 60, o = 1}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r * 4} fill="url(#sunGlow)" /><circle cx={x} cy={y} r={r} fill="#FCE7AE" stroke="#E8B86A" strokeWidth={3} />{Array.from({length: 14}).map((_, i) => { const a = (i / 14) * Math.PI * 2; return <line key={i} x1={x + Math.cos(a) * r * 1.3} y1={y + Math.sin(a) * r * 1.3} x2={x + Math.cos(a) * r * 1.7} y2={y + Math.sin(a) * r * 1.7} stroke="#E8B86A" strokeWidth={3} strokeLinecap="round" />; })}</g>
);
const Candle: React.FC<{x: number; y: number; t: number; s?: number; on?: number}> = ({x, y, t, s = 1, on = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-80} r={70} fill="url(#halo)" opacity={on} />
    <rect x={-12} y={-60} width={24} height={60} fill="#FBF8F2" stroke={INK} strokeWidth={2.5} />
    <path d={`M 0 -62 Q -9 -76 0 ${-96 - 4 * Math.sin(t * 9)} Q 9 -76 0 -62 Z`} fill={GOLD} opacity={on} />
  </g>
);
const Gift: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={3}>
    <circle cx={0} cy={-200} r={100 + open * 380} fill="url(#halo)" stroke="none" opacity={open} />
    <rect x={-150} y={-150} width={300} height={230} rx={10} fill={RED} /><rect x={-22} y={-150} width={44} height={230} fill={GREEN} />
    <g transform={`translate(0 ${-open * 120}) rotate(${-open * 16})`}>
      <rect x={-170} y={-206} width={340} height={60} rx={10} fill={RED} /><rect x={-22} y={-206} width={44} height={60} fill={GREEN} />
      <path d="M 0 -206 C -80 -290 -130 -220 0 -206 C 130 -220 80 -290 0 -206 Z" fill={GREEN} />
    </g>
  </g>
);
const XTree: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke={INK} strokeWidth={3} strokeLinejoin="round">
    <rect x={-22} y={-10} width={44} height={50} fill="#9A6A44" />
    <path d="M 0 -420 L -110 -280 L -60 -280 L -160 -150 L -90 -150 L -210 -10 L 210 -10 L 90 -150 L 160 -150 L 60 -280 L 110 -280 Z" fill={GREEN} />
    {Array.from({length: 18}).map((_, i) => { const yy = -60 - rnd(i) * 320; const half = (yy + 420) * 0.42; return <circle key={i} cx={(rnd(i + 3) - 0.5) * 2 * half * 0.8} cy={yy} r={9} fill={[RED, GOLD, '#FBF6EA'][i % 3]} opacity={0.6 + 0.4 * Math.sin(t * 4 + i)} />; })}
    <Star x={0} y={-430} s={0.8} />
  </g>
);
const Snow: React.FC<{t: number; o?: number}> = ({t, o = 1}) => <g>{Array.from({length: 46}).map((_, i) => <circle key={i} cx={rnd(i) * 1080 + Math.sin(t * 1.4 + i) * 16} cy={(rnd(i + 1) * 1920 + t * (50 + rnd(i) * 50)) % 1920} r={3 + rnd(i + 2) * 4} fill="#FFFFFF" stroke="#CFC8C0" strokeWidth={1} opacity={o * 0.9} />)}</g>;
const Glints: React.FC<{t: number; o?: number}> = ({t, o = 1}) => <g>{Array.from({length: 18}).map((_, i) => <path key={i} d={`M ${rnd(i) * 1080} ${520 + rnd(i + 9) * 800} m 0 -8 l 2 6 l 6 2 l -6 2 l -2 6 l -2 -6 l -6 -2 l 6 -2 Z`} fill={GOLD} opacity={o * (0.3 + 0.5 * Math.sin(t * 3 + i))} />)}</g>;

/* ---------- scenes ---------- */
const S: Record<string, React.FC<P>> = {
  hook: ({t, w}) => <g><Sky mode="dusk" /><Star x={700} y={720} s={0.9} o={ease(t, 0.5, 2.5)} /><Hills /><Town /><Ground /><Glints t={t} o={lit(t, w('december', 6))} /></g>,
  first: ({t}) => <g><Sky mode="dusk" /><Star x={700} y={720} s={0.9} /><Hills /><Town /><Ground /><Person x={300 + t * 25} y={1520} s={1.5} robe="#B6744A" t={t} walk={1} /><Person x={380 + t * 25} y={1525} s={1.4} robe="#7C9CC0" head="woman" t={t + 0.4} walk={1} /></g>,
  became: ({t, w}) => { const g = lit(t, w('god', 1.5)); return <g><Sky mode="night" /><Stars t={t} /><Star x={540} y={640} s={1.1} /><polygon points={`530,660 550,660 ${540 + 180},1400 ${540 - 180},1400`} fill="#FFF1C8" opacity={0.18 * g} /><Hills night /><Ground night /><Stable x={540} y={1560} s={1.05} glow={g} t={t} /></g>; },
  word: ({t, w}) => { const f = lit(t, w('flesh', 1.5)); return <g><Sky mode="night" /><Stars t={t} /><Book x={540} y={1150} s={1.0} /><g opacity={f} transform={`translate(0 ${-f * 40})`}><circle cx={540} cy={900} r={230} fill="url(#halo)" /><ellipse cx={540} cy={920} rx={60} ry={26} fill="#FBF6EA" stroke={INK} strokeWidth={2.5} /><circle cx={580} cy={908} r={18} fill="#EAC9A6" stroke={INK} strokeWidth={2} /></g><Ground y={1500} night /></g>; },
  angel: ({t, w}) => { const j = lit(t, w('joy', 2)); return <g><Sky mode="night" /><Stars t={t} /><Hills night /><Ground night /><Angel x={540} y={980} s={1.6} o={ease(t, 0.2, 1.2)} t={t} /><circle cx={540} cy={900} r={200 + 500 * j} fill="url(#halo)" opacity={0.6 * j} />{[[170, 1560], [330, 1600], [800, 1580]].map(([x, y], i) => <Person key={i} x={x} y={y} s={1.3} robe={['#A88A5A', '#8A7A5A', '#9A6A4A'][i]} t={t + i} arms={j > 0.5 ? 'up' : 'down'} />)}{[[460, 1650], [600, 1680], [930, 1700]].map(([x, y], i) => <Sheep key={i} x={x} y={y} s={1.3} />)}<Glints t={t} o={j} /></g>; },
  emmanuel: ({t, w}) => { const e = lit(t, w('emmanuel', 0.8)); return <g><Sky mode="night" /><Stars t={t} /><Star x={540} y={620} s={1.0} /><Hills night /><Ground night /><Stable x={540} y={1560} s={1.25} glow={0.5 + 0.5 * e} t={t} /></g>; },
  close: ({t, dur, w}) => { const k = ease(t, 0.4, w('close', dur * 0.85)); return <g><Sky mode="night" /><Stars t={t} /><Hills night /><Ground night />{[180, 330, 750, 900].map((x, i) => <Person key={i} x={x} y={1560} s={1.3} robe={['#A88A5A', '#7C9CC0', '#9A6A4A', '#8A8F99'][i]} t={t + i} head={i % 2 ? 'woman' : 'man'} glow={k * 0.7} />)}<Star x={540} y={interpolate(k, [0, 1], [560, 1300])} s={interpolate(k, [0, 1], [0.6, 1.4])} /></g>; },
  date: ({t, X}) => { const f = ease(t, 0.2, 1.2); return <g><Sky /><Ground y={1500} /><g transform={`translate(0 ${(1 - f) * -60})`} opacity={f}><Page x={540} y={1050} day="25" mon={X.dec} s={1.3} red /></g><text x={820} y={780} fontFamily="EB Garamond" fontSize={200} fill={INK} opacity={ease(t, 1.5, 2.2)}>?</text></g>; },
  never: ({t, w}) => <g><Sky /><Ground y={1500} /><Book x={540} y={1300} s={1.2} /><text x={540} y={860} fontFamily="EB Garamond" fontSize={90} fill={INK} textAnchor="middle" opacity={lit(t, w('never', 1.5))}>__ · __</text></g>,
  rome: ({t, w}) => { const r = lit(t, w('rome', 2)); return <g><Sky /><Ground /><g stroke={INK} strokeWidth={3} fill={CREAM}>{[200, 340, 480, 620, 760, 900].map((x) => <rect key={x} x={x - 24} y={1050} width={48} height={330} />)}<path d="M 140 1050 L 960 1050 L 960 1010 L 140 1010 Z" /><path d="M 120 1010 L 540 880 L 980 1010 Z" /></g><g opacity={r} transform="translate(540 1600)"><rect x={-230} y={-80} width={460} height={140} rx={8} fill="#FBF6EA" stroke={INK} strokeWidth={3} /><text x={0} y={10} fontFamily="EB Garamond" fontWeight={500} fontSize={60} fill="#2E2824" textAnchor="middle">ROMA · 336</text></g></g>; },
  two: ({t}) => <g><Sky /><Ground /><Hills />{[0, 1].map((i) => <g key={i} opacity={ease(t, 0.3 + i * 0.6, 1.0 + i * 0.6)}><circle cx={340 + i * 400} cy={1000} r={150} fill="url(#halo)" /><text x={340 + i * 400} y={1060} fontFamily="EB Garamond" fontWeight={500} fontSize={180} fill="#2E2824" textAnchor="middle">{i ? 'II' : 'I'}</text></g>)}</g>,
  sun: ({t, w}) => { const l = lit(t, w('light', 6)); return <g><Sky mode="dusk" /><Sun x={540} y={1100} r={90} o={1 - l} /><Star x={540} y={1020} s={1.6} o={l} /><Hills /><Ground /><g stroke={INK} strokeWidth={3} fill={CREAM}>{[160, 260, 360].map((x) => <rect key={x} x={x - 16} y={1250} width={32} height={150} />)}<path d="M 120 1250 L 400 1250 L 260 1180 Z" /></g></g>; },
  march: ({t, w, X}) => { const m = lit(t, w('march', 3)); const n = ease(t, w('nine', 6) - 0.2, w('december', 8)); const d = lit(t, w('december', 8)); return <g><Sky /><Ground y={1600} /><Page x={260} y={900} day="25" mon={X.mar} s={0.8} o={0.4 + 0.6 * m} /><Page x={820} y={900} day="25" mon={X.dec} s={0.8} o={0.4 + 0.6 * d} red={d > 0.5} />{Array.from({length: 9}).map((_, i) => { const on = n * 9 > i; return <g key={i}><circle cx={180 + i * 90} cy={1300} r={28} fill={on ? '#FCE7AE' : CREAM} stroke={INK} strokeWidth={2.5} /><circle cx={190 + i * 90} cy={1296} r={22} fill={on ? CREAM : CREAM} opacity={on ? 0 : 1} /></g>; })}<text x={540} y={1420} fontFamily="EB Garamond" fontStyle="italic" fontSize={60} fill={INK} textAnchor="middle" opacity={n}>9</text></g>; },
  annunc: ({t, w}) => { const a = lit(t, w('annunciation', 2)); return <g><Sky /><Hills /><Ground /><Person x={680} y={1560} s={1.6} robe="#7C9CC0" head="woman" t={t} arms="hold" /><Angel x={360} y={1500} s={1.4} o={0.4 + 0.6 * a} t={t} /><path d="M 760 1560 l 0 -80 m 0 30 q 20 -20 30 -40 m -30 20 q -20 -16 -28 -36" stroke={INK} strokeWidth={2.5} fill="none" /></g>; },
  both: ({t}) => { const k = ease(t, 0.3, 2.5); return <g><Sky /><Ground /><path d={`M 120 1900 Q 300 1500 540 ${1500 - 0 * k}`} stroke={INK} strokeWidth={3} fill="none" /><path d="M 960 1900 Q 780 1500 540 1500" stroke={INK} strokeWidth={3} fill="none" /><path d="M 540 1500 L 540 1100" stroke={INK} strokeWidth={3} fill="none" opacity={k} /><Star x={540} y={1040} s={0.9} o={k} /></g>; },
  false: ({t, w, X}) => { const g = lit(t, w('together', 6)); return <g><Sky mode="dusk" /><Hills /><Ground /><g stroke={INK} strokeWidth={3} fill={CREAM}><rect x={420} y={1180} width={240} height={220} /><path d="M 400 1180 L 540 1060 L 680 1180 Z" /><path d="M 540 1060 L 540 980 M 515 1005 L 565 1005" /><rect x={515} y={1300} width={50} height={100} fill={g > 0 ? GOLD : CREAM} opacity={0.6 + 0.4 * g} /></g>{Array.from({length: 7}).map((_, i) => <g key={i}><Person x={110 + i * 145} y={1620 + (i % 2) * 30} s={1.1} robe={['#B6744A', '#7C9CC0', '#8A8F99', '#A88A5A', '#9A6A4A', '#6F8FB0', '#B07A5A'][i]} head={i % 2 ? 'woman' : 'man'} t={t + i} /><Candle x={140 + i * 145} y={1560 + (i % 2) * 30} t={t + i} s={0.7} on={g} /></g>)}<Page x={890} y={850} day="25" mon={X.dec} s={0.5} red o={g} /></g>; },
  born: ({t, w}) => { const b = lit(t, w('born', 4)); return <g><Sky mode="night" /><Stars t={t} /><Star x={540} y={640} s={1.1} /><Hills night /><Ground night /><Stable x={540} y={1600} s={1.4} glow={0.4 + 0.6 * b} t={t} /><Glints t={t} o={b} /></g>; },
  dark: ({t}) => <g><Sky mode="night" /><Stars t={t} n={70} /><circle cx={300} cy={700} r={60} fill="#F6EED8" /><circle cx={326} cy={684} r={54} fill="#2F3654" /><Hills night /><Town night glow={ease(t, 2, 5) * 0.6} /><Ground night /></g>,
  light: ({t, w}) => { const l = lit(t, w('light', 1.2)); return <g><Sky mode="night" /><Stars t={t} /><rect width={1080} height={1920} fill="#FFF3D6" opacity={0.55 * l} /><circle cx={540} cy={1150} r={200 + 700 * l} fill="url(#halo)" opacity={0.4 + 0.6 * l} /><Hills night={l < 0.5} /><Ground night={l < 0.5} /><Person x={540} y={1580} s={2.0} robe="#F6F1E6" t={t} glow={1} /></g>; },
  gift: ({t, dur, w}) => { const o = ease(t, w('gift', dur * 0.8) - 0.2, w('gift', dur * 0.8) + 0.8); const xm = ease(t, dur * 0.35, dur); return <g><Sky mode="xmas" /><rect width={1080} height={1920} fill={GREEN} opacity={0.07 * xm} /><Ground snow /><Snow t={t} o={xm} /><Gift x={540} y={1420} s={1.4} open={o} />{o > 0.3 ? <g opacity={o}><ellipse cx={540} cy={1180} rx={60} ry={26} fill="#FBF6EA" stroke={INK} strokeWidth={2.5} /><circle cx={580} cy={1168} r={18} fill="#EAC9A6" stroke={INK} strokeWidth={2} /></g> : null}</g>; },
  end: ({t}) => <g><Sky mode="xmas" /><rect width={1080} height={1920} fill={RED} opacity={0.06} /><Hills /><Town glow={1} /><Ground snow /><XTree x={540} y={1720} t={t} s={1.15} /><Gift x={330} y={1820} s={0.55} open={0} /><g transform="translate(780 1830) scale(0.5)"><Gift x={0} y={0} open={0} /></g><Snow t={t} /></g>,
};

const NIGHT = new Set(['became', 'word', 'angel', 'emmanuel', 'close', 'born', 'dark']);
const Caption: React.FC<{pages: Pg[]; t: number; night?: boolean}> = ({pages, t, night}) => {
  // the newest phrase wins as soon as it starts (no hold-over of the previous one), shown a touch early
  let k = -1;
  for (let i = 0; i < pages.length; i++) if (t >= pages[i].start - 0.15) k = i;
  const p = k >= 0 ? pages[k] : null;
  if (!p) return null;
  const nextStart = k + 1 < pages.length ? pages[k + 1].start - 0.15 : Infinity;
  if (t >= Math.min(p.end + 0.6, nextStart)) return null;
  const o = interpolate(t, [p.start - 0.15, p.start - 0.03, p.end + 0.4, p.end + 0.6], [0, 1, 1, 0], cl);
  return (
    <div style={{opacity: o, fontFamily: 'EB Garamond', fontSize: 72, lineHeight: 1.18, textAlign: 'center', color: night ? '#F5EFE6' : '#2E2824', maxWidth: 900}}>
      {p.words.map((w, i) => { const on = t >= w.start - 0.08; return <span key={i} style={{opacity: on ? 1 : 0.28, color: w.key ? (night ? '#F2C46A' : '#B9862A') : night ? '#F5EFE6' : '#2E2824', fontWeight: w.key ? 500 : 400, fontStyle: w.key ? 'italic' : 'normal'}}>{w.text}{i < p.words.length - 1 ? ' ' : ''}</span>; })}
    </div>
  );
};
const Card: React.FC<{o: number; kicker: string; title: string; sub: string; xmas?: boolean}> = ({o, kicker, title, sub, xmas}) => (
  <AbsoluteFill style={{alignItems: 'center', paddingTop: 300, flexDirection: 'column', opacity: o}}>
    <div style={{fontFamily: 'EB Garamond', fontSize: 34, letterSpacing: 10, color: xmas ? RED : '#4A433E'}}>{kicker}</div>
    <div style={{fontFamily: 'EB Garamond', fontWeight: 500, fontSize: xmas ? 128 : 150, color: xmas ? '#2F6B47' : '#2E2824', marginTop: 8}}>{title}</div>
    <div style={{fontFamily: 'EB Garamond', fontStyle: 'italic', fontSize: 48, color: xmas ? RED : '#4A433E', marginTop: 4}}>{sub}</div>
  </AbsoluteFill>
);

export const XmasPastel: React.FC<{lang?: Lang}> = ({lang = 'en'}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const Dd = (lang === 'bdy' ? dataBdy : dataEn) as unknown as D;
  const X = TXT[lang];
  const i = Math.max(0, Dd.scenes.findIndex((s) => t >= s.start && t < s.end));
  const sc = Dd.scenes[i];
  const mk = (s: Sc, local: number) => { const C = S[s.id]; return C ? <C t={local} dur={s.end - s.start} w={(k, f) => s.w[k] ?? f} X={X} /> : null; };
  const local = t - sc.start;
  const fade = i > 0 ? ease(local, 0, 0.6) : 1;
  const prev = i > 0 ? Dd.scenes[i - 1] : null;
  const first = Dd.lines[0].start;
  const end = Dd.scenes[Dd.scenes.length - 1];
  const zoom = 1 + 0.035 * Math.min(1, local / Math.max(1, sc.end - sc.start));
  return (
    <AbsoluteFill style={{background: '#E2D5CC'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <defs>
          <radialGradient id="halo"><stop offset="0" stopColor="#FFF1C8" stopOpacity="0.95" /><stop offset="0.5" stopColor="#FFE7A8" stopOpacity="0.35" /><stop offset="1" stopColor="#FFE7A8" stopOpacity="0" /></radialGradient>
          <radialGradient id="sunGlow"><stop offset="0" stopColor="#FFE7A8" stopOpacity="0.9" /><stop offset="1" stopColor="#FFE7A8" stopOpacity="0" /></radialGradient>
        </defs>
        {prev && fade < 1 ? <g>{mk(prev, prev.end - prev.start)}</g> : null}
        <g opacity={fade} transform={`translate(540 1300) scale(${zoom}) translate(-540 -1300)`}>{mk(sc, local)}</g>
      </svg>
      <AbsoluteFill style={{background: NIGHT.has(sc.id) ? 'linear-gradient(180deg, rgba(26,30,50,0.6) 0%, rgba(26,30,50,0.25) 18%, rgba(26,30,50,0) 28%)' : 'linear-gradient(180deg, rgba(236,230,224,0.75) 0%, rgba(236,230,224,0.35) 18%, rgba(236,230,224,0) 28%)'}} />
      <AbsoluteFill style={{alignItems: 'center', paddingTop: 220, flexDirection: 'column'}}>
        {t >= first - 0.3 && t < end.start ? <Caption pages={Dd.pages} t={t} night={NIGHT.has(sc.id)} /> : null}
      </AbsoluteFill>
      <Card o={1 - ease(t, first - 0.8, first - 0.1)} kicker={X.kicker} title={X.title} sub={X.sub} />
      <Card o={ease(t, end.start + 0.3, end.start + 1.0)} kicker={X.kicker} title={X.endTitle} sub={X.endSub} xmas />
      <Audio src={staticFile(X.voice)} />
      <Audio src={staticFile(X.bed)} volume={0.95} />
    </AbsoluteFill>
  );
};
export const XMASP_DUR = (dataEn as unknown as D).duration;
export const XMASP_DUR_BDY = (dataBdy as unknown as D).duration;
