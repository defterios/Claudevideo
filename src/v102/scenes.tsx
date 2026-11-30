import React from 'react';
import {SP, ko, lerp, lin, rnd} from '../v8/scenes';
import {Back, CX, Defs3, Dot, Fig, GD, Ln, Mono, Tag, WH, cross, lit} from '../v100/scenes';

/** Special 3 — "Why Christmas? Why December 25?" Joyful gold line art; the finale turns to Christmas red & green. */
export type Lang = 'en' | 'bdy';
const RED = '#E8483C', GREEN = '#3FAE5E';
const L: Record<Lang, Record<string, string>> = {
  en: {dec: 'DEC', mar: 'MAR', emm: 'GOD WITH US', two1: 'SUN FESTIVAL', two2: '9 MONTHS', rome: 'ROME · AD 336', merry: 'MERRY CHRISTMAS'},
  bdy: {dec: 'BURAN 12', mar: 'BURAN 3', emm: 'TOPA OGI DUOH INGAN', two1: 'ONU BOTENONU', two2: '9 BURAN', rome: 'ROME · SOWA 336', merry: 'MERRY CHRISTMAS'},
};
/** gentle falling gold sparkles: the joyful layer on every scene */
const Sparkle: React.FC<{t: number; o?: number; col?: string}> = ({t, o = 1, col = GD}) => (
  <g>{Array.from({length: 26}).map((_, i) => { const y = ((rnd(i + 5) * 1400 + t * (40 + rnd(i) * 50)) % 1400) + 120; return <circle key={i} cx={rnd(i) * 1080 + Math.sin(t + i) * 12} cy={y} r={2 + rnd(i + 2) * 3} fill={col} opacity={o * (0.35 + 0.45 * Math.sin(t * 3 + i))} />; })}</g>
);
const Star: React.FC<{x: number; y: number; s?: number; l?: number; col?: string}> = ({x, y, s = 1, l = 1, col = GD}) => (
  <g opacity={Math.max(0.2, l)}>
    <circle cx={x} cy={y} r={110 * s} fill="url(#g3)" opacity={0.8 * l} />
    <path d={`M ${x} ${y - 60 * s} L ${x + 14 * s} ${y - 14 * s} L ${x + 60 * s} ${y} L ${x + 14 * s} ${y + 14 * s} L ${x} ${y + 60 * s} L ${x - 14 * s} ${y + 14 * s} L ${x - 60 * s} ${y} L ${x - 14 * s} ${y - 14 * s} Z`} fill={col} filter="url(#l3)" />
  </g>
);
const Manger: React.FC<{x: number; y: number; s?: number; l?: number}> = ({x, y, s = 1, l = 0}) => (
  <g>
    <circle cx={x} cy={y - 60 * s} r={170 * s} fill="url(#g3)" opacity={0.3 + 0.6 * l} />
    <Ln d={`M ${x - 120 * s} ${y - 60 * s} L ${x + 120 * s} ${y - 60 * s} L ${x + 90 * s} ${y} L ${x - 90 * s} ${y} Z M ${x - 110 * s} ${y - 60 * s} L ${x - 140 * s} ${y + 30 * s} M ${x + 110 * s} ${y - 60 * s} L ${x + 140 * s} ${y + 30 * s}`} w={3} />
    <Ln d={`M ${x - 70 * s} ${y - 60 * s} Q ${x - 70 * s} ${y - 110 * s} ${x} ${y - 110 * s} Q ${x + 60 * s} ${y - 110 * s} ${x + 60 * s} ${y - 60 * s} M ${x + 60 * s} ${y - 100 * s} m -26 0 a ${26 * s} ${26 * s} 0 1 0 ${52 * s} 0 a ${26 * s} ${26 * s} 0 1 0 ${-52 * s} 0`} l={l} w={3} />
  </g>
);
const Town: React.FC<{p?: number}> = ({p = 1}) => (
  <Ln d="M 60 1000 L 60 880 L 180 880 L 180 820 L 260 760 L 340 820 L 340 1000 M 340 900 L 470 900 L 470 840 L 560 840 L 560 1000 M 560 860 L 700 860 L 700 780 L 760 720 L 820 780 L 820 1000 M 820 900 L 1020 900 L 1020 1000 M 40 1000 L 1040 1000" p={p} w={3} />
);
const Cal: React.FC<{x: number; y: number; day: string; mon: string; l?: number; s?: number; col?: string}> = ({x, y, day, mon, l = 1, s = 1, col = GD}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ln d="M -150 -170 L 150 -170 L 150 170 L -150 170 Z M -150 -90 L 150 -90 M -90 -200 L -90 -140 M 90 -200 L 90 -140" l={l * 0.6} w={4} />
    <Mono x={0} y={-112} s={40} c={col}>{mon}</Mono>
    <Mono x={0} y={100} s={140} c={l > 0.5 ? col : WH}>{day}</Mono>
  </g>
);
const Gift: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-200} r={120 + open * 420} fill="url(#g3)" opacity={open} />
    <rect x={-170} y={-170} width={340} height={260} rx={14} fill={RED} stroke={GD} strokeWidth={6} />
    <rect x={-25} y={-170} width={50} height={260} fill={GREEN} stroke={GD} strokeWidth={4} />
    <g transform={`translate(0 ${-open * 140}) rotate(${-open * 18})`}>
      <rect x={-190} y={-230} width={380} height={70} rx={12} fill={RED} stroke={GD} strokeWidth={6} />
      <rect x={-25} y={-230} width={50} height={70} fill={GREEN} stroke={GD} strokeWidth={4} />
      <path d="M 0 -230 C -90 -330 -150 -250 0 -230 C 150 -250 90 -330 0 -230 Z" fill={GREEN} stroke={GD} strokeWidth={5} />
    </g>
  </g>
);
const Tree: React.FC<{t: number; l?: number}> = ({t, l = 1}) => (
  <g>
    <path d="M 540 1180 L 330 1700 L 750 1700 Z" fill={GREEN} opacity={0.25 * l} />
    <Ln d="M 540 1180 L 330 1700 L 750 1700 Z M 380 1580 Q 540 1540 700 1600 M 410 1470 Q 540 1440 670 1480 M 450 1360 Q 540 1340 630 1370" l={l} w={4} />
    {Array.from({length: 22}).map((_, i) => { const row = Math.floor(rnd(i) * 4); const yy = 1300 + row * 100 + rnd(i + 3) * 60; const half = (yy - 1180) * 0.4; return <circle key={i} cx={540 + (rnd(i + 7) - 0.5) * 2 * half * 0.9} cy={yy} r={9} fill={[RED, GD, GREEN, WH][i % 4]} opacity={l * (0.6 + 0.4 * Math.sin(t * 4 + i))} filter="url(#l3)" />; })}
    <Star x={540} y={1160} s={0.7} l={l} />
    <Ln d="M 520 1700 L 520 1760 L 560 1760 L 560 1700" w={4} />
  </g>
);
const Snow: React.FC<{t: number; o?: number}> = ({t, o = 1}) => (
  <g>{Array.from({length: 40}).map((_, i) => { const y = ((rnd(i + 1) * 1920 + t * (60 + rnd(i) * 60)) % 1920); return <circle key={i} cx={rnd(i) * 1080 + Math.sin(t * 1.5 + i) * 18} cy={y} r={3 + rnd(i + 2) * 4} fill="#FFFFFF" opacity={o * 0.8} />; })}</g>
);

export const scenesXmas = (lang: Lang): Record<string, React.FC<SP>> => {
  const X = L[lang];
  return {
    hook: (p) => { const {t} = p; const q = lit(t, p.w('why', p.dur * 0.35)); const d = lit(t, p.w('december', p.dur * 0.85));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} /><Star x={CX} y={360} s={1.3} l={ko(t, 0, 1)} /><Mono x={CX} y={760} s={180} c={GD} o={q * (1 - d)}>?</Mono><g opacity={d}><Cal x={CX} y={760} day="25" mon={X.dec} l={d} /></g><Town p={lin(t, 0, 1.5)} /></g>; },
    first: (p) => { const {t} = p; return <g><Defs3 /><Back t={t} /><Sparkle t={t} />{[0, 1, 2].map((i) => <g key={i} transform={`rotate(${Math.sin(t * 6 + i) * 14} ${300 + i * 240} 560)`}><Ln d={`M ${300 + i * 240} 560 L ${300 + i * 240} 590 M ${230 + i * 240} 760 Q ${230 + i * 240} 590 ${300 + i * 240} 590 Q ${370 + i * 240} 590 ${370 + i * 240} 760 Z M ${300 + i * 240} 790 m -16 0 a 16 16 0 1 0 32 0 a 16 16 0 1 0 -32 0`} l={lit(t, 0.3 + i * 0.3)} w={4} /></g>)}</g>; },
    became: (p) => { const {t} = p; const g = lit(t, p.w('god', p.dur * 0.75));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} /><Star x={CX} y={300} s={1.2} l={0.6 + 0.4 * g} />{g > 0 ? <polygon points={`${CX - 10},300 ${CX + 10},300 ${CX + 160},940 ${CX - 160},940`} fill={GD} opacity={0.12 * g} /> : null}<Town /><Manger x={CX} y={980} s={0.9} l={g} /></g>; },
    word: (p) => { const {t} = p; const f = lit(t, p.w('flesh', p.dur * 0.45));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} /><Tag t={t} txt="JOHN 1:14" />
        <Ln d={`M ${CX} 900 Q ${CX - 150} 860 ${CX - 300} 900 L ${CX - 300} 620 Q ${CX - 150} 580 ${CX} 620 Q ${CX + 150} 580 ${CX + 300} 620 L ${CX + 300} 900 Q ${CX + 150} 860 ${CX} 900 Z M ${CX} 900 L ${CX} 620`} w={3} l={0.4} />
        <g transform={`translate(0 ${-f * 220})`} opacity={f}><circle cx={CX} cy={640} r={130} fill="url(#g3)" /><Manger x={CX} y={700} s={0.6} l={1} /></g></g>; },
    angel: (p) => { const {t} = p; const j = lit(t, p.w('joy', p.dur * 0.35)); const sv = lit(t, p.w('saviour', p.dur * 0.75));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} o={0.5 + j} /><Tag t={t} txt="LUKE 2:10-11" />
        <circle cx={CX} cy={560} r={200 + j * 400} fill="url(#g3)" opacity={0.3 + 0.6 * j} />
        <Ln d={`M ${CX - 40} 560 Q ${CX - 260} 420 ${CX - 300} 620 Q ${CX - 160} 580 ${CX - 50} 640 M ${CX + 40} 560 Q ${CX + 260} 420 ${CX + 300} 620 Q ${CX + 160} 580 ${CX + 50} 640`} l={0.6 + 0.4 * j} w={3} />
        <Fig x={CX} y={760} s={0.85} l={0.8} />
        {[180, 330, 750, 900].map((x, i) => <Fig key={i} x={x} y={1050} s={0.45} l={sv * 0.8} />)}<Ln d="M 80 1050 L 1000 1050" w={2} /></g>; },
    emmanuel: (p) => { const {t} = p; const e = lit(t, p.w('emmanuel', p.dur * 0.3));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} /><Tag t={t} txt="MATTHEW 1:23" /><circle cx={CX} cy={640} r={420} fill="url(#g3)" opacity={0.5 * e} /><Mono x={CX} y={640} s={100} c={GD} o={e}>EMMANUEL</Mono><Mono x={CX} y={740} s={40} o={lit(t, p.dur * 0.6)}>{X.emm}</Mono></g>; },
    close: (p) => { const {t} = p; const c = lit(t, p.w('close', p.dur * 0.85)); const k = ko(t, 0.3, p.dur * 0.85);
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} /><Ln d="M 80 1000 L 1000 1000" w={2} />{[200, 360, 720, 880].map((x, i) => <Fig key={i} x={x} y={1000} s={0.7} l={c * 0.7} />)}<Star x={lerp(CX, CX, k)} y={lerp(260, 760, k)} s={lerp(0.6, 1.2, k)} l={1} />{c > 0 ? <circle cx={CX} cy={760} r={200 + c * 300} fill="url(#g3)" opacity={c * 0.6} /> : null}</g>; },
    date: (p) => { const {t} = p; const f = ko(t, 0.2, 1.4);
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} /><g transform={`translate(0 ${(1 - f) * -60})`} opacity={f}><Cal x={CX} y={660} day="25" mon={X.dec} l={f} s={1.3} /></g><Mono x={CX + 260} y={480} s={140} c={GD} o={lit(t, p.dur * 0.6)}>?</Mono></g>; },
    never: (p) => { const {t} = p; const n = lit(t, p.w('never', p.dur * 0.6));
      return <g><Defs3 /><Back t={t} /><Tag t={t} txt="LUKE 2" /><Ln d={`M ${CX} 900 Q ${CX - 160} 860 ${CX - 320} 900 L ${CX - 320} 600 Q ${CX - 160} 560 ${CX} 600 Q ${CX + 160} 560 ${CX + 320} 600 L ${CX + 320} 900 Q ${CX + 160} 860 ${CX} 900 Z M ${CX} 900 L ${CX} 600`} w={3} l={0.3} />{[0, 1, 2, 3].map((i) => <Ln key={i} d={`M ${CX - 280} ${650 + i * 50} L ${CX - 40} ${660 + i * 50} M ${CX + 40} ${660 + i * 50} L ${CX + 280} ${650 + i * 50}`} w={2} />)}<Mono x={CX} y={500} s={70} c={GD} o={n}>__ / __</Mono></g>; },
    rome: (p) => { const {t} = p; const r = lit(t, p.w('rome', p.dur * 0.5));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} /><Tag t={t} txt="CHRONOGRAPH OF 354" />
        <Ln d={`M ${CX - 300} 520 L ${CX + 300} 520 L ${CX + 300} 880 L ${CX - 300} 880 Z M ${CX - 300} 520 m -30 0 a 30 180 0 1 0 0 1 M ${CX + 300} 520 m 30 0 a 30 180 0 1 1 0 1`} p={lin(t, 0, 1.2)} l={r * 0.6} w={3} />
        <Mono x={CX} y={660} s={44} c={GD} o={r}>{X.rome}</Mono><Mono x={CX} y={770} s={70} c={GD} o={lit(t, p.dur * 0.75)}>25 · 12</Mono></g>; },
    two: (p) => { const {t} = p; const a = lit(t, p.w('two', p.dur * 0.75));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} />{[0, 1].map((i) => <g key={i}><Dot x={340 + i * 400} y={640} l={lit(t, p.w('two', p.dur * 0.75) + i * 0.4)} r={20} /><Mono x={340 + i * 400} y={760} s={90} c={GD} o={0.35 + 0.65 * a}>{i + 1}</Mono><circle cx={340 + i * 400} cy={640} r={150} fill="url(#g3)" opacity={0.25 + 0.5 * a} /></g>)}</g>; },
    sun: (p) => { const {t} = p; const l = lit(t, p.w('light', p.dur * 0.85));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} /><Mono x={CX} y={300} s={30} c={GD}>{X.two1}</Mono>
        <g opacity={1 - l}><circle cx={CX} cy={680} r={150} fill="none" stroke={GD} strokeWidth={4} filter="url(#l3)" />{Array.from({length: 12}).map((_, i) => { const a = (i / 12) * Math.PI * 2 + t * 0.3; return <Ln key={i} d={`M ${CX + Math.cos(a) * 190} ${680 + Math.sin(a) * 190} L ${CX + Math.cos(a) * 260} ${680 + Math.sin(a) * 260}`} l={1} w={4} />; })}</g>
        <g opacity={l}><circle cx={CX} cy={680} r={300 + l * 200} fill="url(#g3)" /><Ln d={cross(CX, 900, 1.1)} l={1} w={6} /></g></g>; },
    march: (p) => { const {t} = p; const m = lit(t, p.w('march', p.dur * 0.45)); const n9 = ko(t, p.w('nine', p.dur * 0.7) - 0.2, p.w('december', p.dur * 0.9)); const d = lit(t, p.w('december', p.dur * 0.9));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} />
        <Cal x={290} y={560} day="25" mon={X.mar} l={m} s={0.75} /><Cal x={790} y={560} day="25" mon={X.dec} l={d} s={0.75} col={d > 0.5 ? RED : GD} />
        {Array.from({length: 9}).map((_, i) => <Dot key={i} x={180 + i * 90} y={900} l={n9 * 9 > i ? 1 : 0} r={8} />)}
        <Mono x={CX} y={1010} s={40} c={GD} o={n9}>{X.two2}</Mono></g>; },
    annunc: (p) => { const {t} = p; const a = lit(t, p.w('annunciation', p.dur * 0.45));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} /><Tag t={t} txt="LUKE 1:26-38" /><circle cx={CX - 160} cy={700} r={200 + a * 200} fill="url(#g3)" opacity={0.3 + 0.5 * a} />
        <Ln d={`M ${CX - 200} 720 Q ${CX - 380} 600 ${CX - 400} 760 M ${CX - 120} 720 Q ${CX + 40} 600 ${CX + 50} 760`} l={0.7} w={3} /><Fig x={CX - 160} y={1000} s={0.85} l={0.8} /><Fig x={CX + 220} y={1000} s={0.8} l={a * 0.6} /><Ln d="M 80 1000 L 1000 1000" w={2} /></g>; },
    both: (p) => { const {t} = p; const k = ko(t, 0.4, p.dur * 0.8);
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} />{[0, 1].map((i) => <g key={i}><circle cx={lerp(i ? 760 : 320, i ? 620 : 460, k)} cy={680} r={200} fill="none" stroke={GD} strokeWidth={4} filter="url(#l3)" /><Mono x={lerp(i ? 760 : 320, i ? 700 : 380, k)} y={700} s={80} c={GD}>{i + 1}</Mono></g>)}<circle cx={CX} cy={680} r={140} fill="url(#g3)" opacity={k} /></g>; },
    false: (p) => { const {t} = p; const tg = lit(t, p.w('together', p.dur * 0.85));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} o={0.6 + tg} /><Cal x={CX} y={470} day="25" mon={X.dec} l={tg} s={0.8} />
        {Array.from({length: 7}).map((_, i) => <g key={i}><Fig x={130 + i * 137} y={1050} s={0.5} l={lit(t, p.w('chose', p.dur * 0.6) + i * 0.15)} /><circle cx={130 + i * 137 + 40} cy={890} r={8} fill={GD} opacity={tg} filter="url(#l3)" /></g>)}<Ln d="M 60 1050 L 1020 1050" w={2} /></g>; },
    born: (p) => { const {t} = p; const b = lit(t, p.w('born', p.dur * 0.85));
      return <g><Defs3 /><Back t={t} /><Sparkle t={t} o={0.5 + b} /><Star x={CX} y={330} s={1.1} l={0.6 + 0.4 * b} /><Manger x={CX} y={980} s={1.3} l={b} /></g>; },
    dark: (p) => { const {t} = p; const dd = lit(t, p.w('darkest', p.dur * 0.4));
      return <g><Defs3 /><Back t={t} /><circle cx={300} cy={420} r={70} fill="#E8E2D0" opacity={0.85} /><circle cx={330} cy={400} r={60} fill="#0B0A0C" />{Array.from({length: 40}).map((_, i) => <circle key={i} cx={rnd(i + 30) * 1080} cy={200 + rnd(i + 60) * 700} r={1.5 + rnd(i) * 2} fill={WH} opacity={0.3 + 0.5 * Math.sin(t * 2 + i)} />)}<Town /><circle cx={CX} cy={940} r={60 + dd * 30} fill="url(#g3)" opacity={0.5} /></g>; },
    light: (p) => { const {t} = p; const l = lit(t, p.w('light', p.dur * 0.6));
      return <g><Defs3 /><Back t={t} /><Tag t={t} txt="JOHN 8:12" /><circle cx={CX} cy={700} r={150 + l * 650} fill="url(#g3)" opacity={0.4 + 0.6 * l} />{Array.from({length: 12}).map((_, i) => <polygon key={i} points={`${CX - 6},700 ${CX + 6},700 ${CX + Math.cos((i / 12) * Math.PI * 2) * 900 + 40},${700 + Math.sin((i / 12) * Math.PI * 2) * 900} ${CX + Math.cos((i / 12) * Math.PI * 2) * 900 - 40},${700 + Math.sin((i / 12) * Math.PI * 2) * 900}`} fill={GD} opacity={0.08 * l} />)}<Fig x={CX} y={980} s={1.1} l={1} /><Sparkle t={t} o={l * 1.5} /></g>; },
    gift: (p) => { const {t} = p; const o = ko(t, p.w('gift', p.dur * 0.8) - 0.2, p.w('gift', p.dur * 0.8) + 0.8); const xm = ko(t, p.dur * 0.4, p.dur);
      return <g><Defs3 /><Back t={t} /><rect width={1080} height={1920} fill={GREEN} opacity={0.12 * xm} /><Snow t={t} o={xm} /><Tag t={t} txt="JOHN 3:16" /><Gift x={CX} y={900} s={1.1} open={o} />{o > 0.3 ? <Manger x={CX} y={760} s={0.7} l={1} /> : null}<Sparkle t={t} col={RED} o={xm} /></g>; },
    end: (p) => { const {t} = p;
      return <g><Defs3 /><Back t={t} /><rect width={1080} height={1920} fill={RED} opacity={0.14} /><rect y={1100} width={1080} height={820} fill={GREEN} opacity={0.18} /><Snow t={t} /><Tree t={t} l={ko(t, 0.2, 1.4)} /><Sparkle t={t} col={RED} /><Sparkle t={t + 3} col={GREEN} /></g>; },
  };
};
