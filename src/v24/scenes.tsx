import React from 'react';
import {FRIENDS, INK, JESUS, Look} from '../v8/fig';
import {C3, Cam, Glow, SP, k, ko, lerp, lin, rnd} from '../v8/scenes';
import {Bean, OilLamp, RDEFS, Room} from '../v11/room';
import {Hall, PH} from '../v11/scenes_room';
import {AP, Bust, Sky} from '../v12/scenes';

/** Episode 17 — "Not My Will" (Mark 14). Big moment: Gethsemane — Jesus alone under the moon, praying. */
const JUDAS = AP.judas;
const WOMAN: Look = {skin: '#D6A27A', hair: '#2A1C14', tunic: '#8A4A6A', sash: '#D9A93A', style: 'hood', wrap: '#6A3A5A', beard: false};
const GUARD = (i: number): Look => ({...FRIENDS[i % 4], tunic: ['#5A4A3A', '#4A4A5A', '#6A3A2A'][i % 3], sash: '#2A2A2A'});
const SERV: Look = {...FRIENDS[2], tunic: '#8A7A5A', sash: '#4A3A2A', style: 'hood', wrap: '#6A5A3A', beard: false};

const Jar: React.FC<{x: number; y: number; s?: number; broken?: number}> = ({x, y, s = 1, broken = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -24 0 Q -40 -40 -20 -70 L -12 -90 L 12 -90 L 20 -70 Q 40 -40 24 0 Z" fill="#E8D8F0" stroke={INK} strokeWidth={5} />
    {broken > 0 ? <path d={`M -12 -90 l -10 ${-20 * broken} M 12 -90 l 12 ${-18 * broken}`} stroke={INK} strokeWidth={4} /> : <rect x={-14} y={-100} width={28} height={12} rx={4} fill="#B08A5A" stroke={INK} strokeWidth={4} />}
  </g>
);
const Bread: React.FC<{x: number; y: number; s?: number; split?: number}> = ({x, y, s = 1, split = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((sd) => <path key={sd} transform={`translate(${sd * split * 30} 0) rotate(${sd * split * 12})`} d={sd < 0 ? 'M 0 0 L -60 0 Q -64 -40 -20 -44 L 0 -44 Z' : 'M 0 0 L 60 0 Q 64 -40 20 -44 L 0 -44 Z'} fill="#D99848" stroke="#5a2f12" strokeWidth={5} />)}
  </g>
);
const Cup: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -40 -80 L 40 -80 Q 36 -30 8 -24 L 8 -6 L 28 0 L -28 0 L -8 -6 L -8 -24 Q -36 -30 -40 -80 Z" fill="#C8A040" stroke={INK} strokeWidth={5} /><ellipse cx={0} cy={-78} rx={36} ry={8} fill="#8A1A2A" /></g>
);
const Table: React.FC<{y?: number}> = ({y = 600}) => (
  <g><rect x={-700} y={y} width={1400} height={50} rx={10} fill="#8a5a33" stroke={INK} strokeWidth={7} />{[-640, 620].map((x) => <rect key={x} x={x} y={y + 50} width={26} height={200} fill="#6E4A30" stroke={INK} strokeWidth={5} />)}</g>
);
const Olive: React.FC<{x: number; y: number; s?: number; night?: boolean}> = ({x, y, s = 1, night}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -16 0 Q -30 -120 -4 -200 M 14 0 Q 10 -100 40 -190" stroke={night ? '#2a1e1e' : '#6E4A30'} strokeWidth={22} fill="none" strokeLinecap="round" />
    {[[-80, -230, 90], [40, -250, 100], [-10, -300, 90], [90, -200, 70]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={night ? '#26303A' : '#7A8A5A'} stroke={night ? '#141a20' : INK} strokeWidth={5} />)}
  </g>
);
const Moon: React.FC<{x: number; y: number}> = ({x, y}) => <g><circle cx={x} cy={y} r={90} fill="#F4F0E2" /><Glow x={x} y={y} r={380} o={0.45} id="gWhite" /></g>;
const NightSky: React.FC<{t: number}> = ({t}) => (
  <g><rect x={-3000} y={-3000} width={6000} height={6000} fill="#1A1E33" />{Array.from({length: 40}).map((_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 2600} cy={-900 + rnd(i + 7) * 1100} r={2 + rnd(i) * 3} fill="#FFFBEA" opacity={0.4 + 0.4 * Math.sin(t * 2 + i)} />)}</g>
);
const Torch: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g><line x1={x} y1={y} x2={x} y2={y - 120} stroke="#5A3A20" strokeWidth={10} strokeLinecap="round" /><Glow x={x} y={y - 140} r={160} o={0.6 + 0.1 * Math.sin(t * 9)} /><path d={`M ${x - 16} ${y - 120} Q ${x} ${y - 175 - 8 * Math.sin(t * 11)} ${x + 16} ${y - 120} Z`} fill="#FFB040" /></g>
);
const Fire: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g><Glow x={x} y={y - 40} r={260} o={0.6} />{[-40, -10, 25].map((dx, i) => <path key={i} d={`M ${x + dx - 26} ${y} Q ${x + dx} ${y - 110 - 20 * Math.sin(t * 9 + i)} ${x + dx + 26} ${y} Z`} fill={i === 1 ? '#FFD060' : '#FF8A3A'} stroke={INK} strokeWidth={3} />)}<path d={`M ${x - 70} ${y} L ${x + 70} ${y - 10} M ${x - 60} ${y - 12} L ${x + 60} ${y + 4}`} stroke="#5A3A20" strokeWidth={14} strokeLinecap="round" /></g>
);
const Disciples: React.FC<{t: number; y?: number; dim?: number}> = ({t, y = 600, dim = 0}) => (
  <g>{['simon', 'andrew', 'james', 'john', 'philip', 'thomas'].map((n, i) => <Bean key={n} x={-560 + i * 200 + (i > 2 ? 160 : 0)} y={y} s={0.8} sit look={AP[n]} t={t + i} dim={dim} face={{eyes: 'open', mouth: 'flat', look: [i > 2 ? -1 : 1, 0]}} />)}</g>
);

/* 1 ------------------------------------------------------------------ the priests plot in secret */
const Plot: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: 220, z: 1.3}} p={p}>
      {RDEFS}<Hall t={t} dark={0.45} />
      {[-300, -100, 120].map((x, i) => <Bean key={i} x={x} y={720} s={0.95} flip={i === 2} look={PH(i)} t={t + i} face={{eyes: 'half', mouth: Math.sin(t * 11 + i) > 0.4 ? 'open' : 'frown', brow: -1, look: [i === 2 ? -1 : 1, 0.2]}} />)}
      <OilLamp x={380} y={420} t={t} r={360} />
    </Cam>
  );
};
/* 2 ------------------------------------------------------------------ perfume poured on his head */
const Perfume: React.FC<SP> = (p) => {
  const {t} = p;
  const pr = ko(t, p.w('perfume', p.dur * 0.3) + 0.6, p.w('perfume', p.dur * 0.3) + 2.4);
  return (
    <Cam c={{x: 0, y: 200, z: 1.35}} p={p}>
      {RDEFS}<Room t={t} wall="#6A5648" floor="#4A3426" win={false} /><OilLamp x={-420} y={-80} t={t} />
      <Bean x={120} y={720} s={1.05} sit look={JESUS} t={t} face={{eyes: pr > 0.3 ? 'closed' : 'open', mouth: 'smile', look: [-1, -0.2]}} />
      <Bean x={-200} y={720} s={1.0} look={WOMAN} t={t} arms="up" hold={<Jar x={0} y={0} s={0.8} broken={pr} />} face={{eyes: 'open', mouth: 'smile', look: [1, -0.4]}} />
      {pr > 0 ? Array.from({length: 10}).map((_, i) => { const u = (t * 1.5 + i * 0.1) % 1; return <circle key={i} cx={110 + (rnd(i) - 0.5) * 40} cy={360 + u * 200} r={6} fill="#E8D8F0" opacity={pr * (1 - u)} />; }) : null}
      <Glow x={120} y={400} r={200 + pr * 200} o={pr * 0.5} />
    </Cam>
  );
};
/* 3 ------------------------------------------------------------------ "a beautiful thing" */
const Beautiful: React.FC<SP> = (p) => {
  const {t} = p;
  return <Cam c={{x: 0, y: -20, z: lerp(1.95, 2.1, t / p.dur)}} p={p}>{RDEFS}<Room t={t} wall="#6A5648" floor="#4A3426" win={false} /><Glow x={0} y={-150} r={500} o={0.5} /><Bust x={0} y={0} look={JESUS} t={t} face={{eyes: 'open', mouth: Math.sin(t * 12) > 0 && t < p.dur - 0.4 ? 'open' : 'smile', brow: 0.6, look: [-1, 0.2]}} /></Cam>;
};
/* 4 ------------------------------------------------------------------ Judas and the money */
const Judas: React.FC<SP> = (p) => {
  const {t} = p;
  const m = ko(t, p.w('money', p.dur * 0.85) - 0.3, p.w('money', p.dur * 0.85) + 0.4);
  return (
    <Cam c={{x: 0, y: 220, z: 1.3}} p={p}>
      {RDEFS}<Hall t={t} dark={0.55} />
      <Bean x={-260} y={720} s={1.0} look={JUDAS} t={t} walk={t < p.dur * 0.3 ? 1 : 0} arms={m > 0.3 ? 'reach' : 'none'} face={{eyes: 'half', mouth: 'flat', brow: -0.6, look: [1, 0]}} />
      {[120, 290].map((x, i) => <Bean key={i} x={x} y={720} s={0.95} flip look={PH(i)} t={t + i} arms={i ? 'cross' : 'offer'} face={{eyes: 'half', mouth: 'smile', brow: -0.8, look: [-1, 0]}} />)}
      {m > 0 ? Array.from({length: 6}).map((_, i) => <circle key={i} cx={lerp(120, -120, m) + (i % 3) * 18} cy={480 + Math.floor(i / 3) * 18} r={12} fill="#C8C8D0" stroke="#5A5A6A" strokeWidth={3} />) : null}
    </Cam>
  );
};
/* 5 ------------------------------------------------------------------ the Passover table */
const Supper: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: lerp(-60, 60, t / p.dur), y: 260, z: 1.05}} p={p}>
      {RDEFS}<Room t={t} wall="#6A5648" floor="#4A3426" win={false} /><OilLamp x={-520} y={-140} t={t} /><OilLamp x={520} y={-140} t={t + 1} />
      <Disciples t={t} />
      <Bean x={0} y={600} s={0.9} sit look={JESUS} t={t} face={{eyes: 'open', mouth: 'smile', look: [0, 0.2]}} />
      <Table y={600} /><Bread x={-200} y={600} s={0.6} /><Cup x={200} y={600} s={0.6} />
    </Cam>
  );
};
/* 6 ------------------------------------------------------------------ "one of you will betray me" */
const Betray: React.FC<SP> = (p) => {
  const {t} = p;
  const b = ko(t, p.w('betray', p.dur * 0.35) - 0.1, p.w('betray', p.dur * 0.35) + 0.5);
  if (t < p.dur * 0.55) return <Cam c={{x: 0, y: -20, z: lerp(1.95, 2.1, t / p.dur)}} p={p}>{RDEFS}<Room t={t} wall="#6A5648" floor="#4A3426" win={false} /><Bust x={0} y={0} look={JESUS} t={t} face={{eyes: 'open', mouth: Math.sin(t * 12) > 0 ? 'open' : 'flat', brow: -0.2, look: [0, 0.2]}} /></Cam>;
  return (
    <Cam c={{x: 0, y: 260, z: 1.05}} p={p}>
      {RDEFS}<Room t={t} wall="#5A4638" floor="#3A2A1E" win={false} />
      {['simon', 'andrew', 'james', 'john', 'philip'].map((n, i) => <Bean key={n} x={-560 + i * 200 + (i > 2 ? 160 : 0)} y={600} s={0.8} sit look={AP[n]} t={t + i} shake={b * 0.3} face={{eyes: 'wide', mouth: 'open', brow: -0.6, look: [i > 2 ? -1 : 1, 0]}} />)}
      <Bean x={560} y={600} s={0.8} sit look={JUDAS} t={t} face={{eyes: 'half', mouth: 'flat', brow: -0.6, look: [-1, 0.4]}} />
      <Bean x={0} y={600} s={0.9} sit look={JESUS} t={t} face={{eyes: 'open', mouth: 'flat', brow: 0.4, look: [1, 0]}} />
      <Table y={600} />
    </Cam>
  );
};
/* 7 / 8 -------------------------------------------------------------- the bread: "This is my body" */
const BreadSc: React.FC<SP> = (p) => {
  const {t} = p;
  const sp = ko(t, p.dur * 0.35, p.dur * 0.6);
  return (
    <Cam c={{x: 60, y: 470, z: lerp(1.75, 1.95, t / p.dur)}} p={p}>
      {RDEFS}<Room t={t} wall="#6A5648" floor="#4A3426" win={false} /><Glow x={0} y={300} r={420} o={0.55} />
      <Bean x={0} y={720} s={1.05} sit look={JESUS} t={t} arms="offer" hold={<Bread x={0} y={0} s={0.9} split={sp} />} face={{eyes: t < p.dur * 0.3 ? 'closed' : 'open', mouth: Math.sin(t * 11) > 0 && t > p.dur * 0.3 ? 'open' : 'smile', brow: 0.5, look: [0, -0.4]}} />
    </Cam>
  );
};
/* 9 / 10 ------------------------------------------------------------- the cup: "This is my blood of the covenant" */
const CupSc: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 60, y: 470, z: lerp(1.75, 1.95, t / p.dur)}} p={p}>
      {RDEFS}<Room t={t} wall="#6A5648" floor="#4A3426" win={false} /><Glow x={0} y={300} r={420} o={0.55} />
      <Bean x={0} y={720} s={1.05} sit look={JESUS} t={t} arms="offer" hold={<Cup x={0} y={0} s={0.9} />} face={{eyes: 'open', mouth: Math.sin(t * 11) > 0 && t < p.dur - 0.4 ? 'open' : 'smile', brow: 0.5, look: [0, -0.4]}} />
    </Cam>
  );
};
/* 11 ----------------------------------------------------------------- Gethsemane: deeply troubled */
const Garden: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: lerp(-80, 40, t / p.dur), y: 220, z: 1.1}} p={p}>
      {RDEFS}<NightSky t={t} /><Moon x={-380} y={-380} />
      <rect x={-3000} y={330} width={6000} height={3000} fill="#22263A" />
      <Olive x={-560} y={700} s={1.1} night /><Olive x={560} y={720} s={1.2} night />
      {['simon', 'james', 'john'].map((n, i) => <Bean key={n} x={-360 + i * 150} y={760} s={0.8} sit look={AP[n]} t={t + i} dim={0.45} face={{eyes: 'half', mouth: 'flat', look: [1, 0]}} />)}
      <Bean x={lerp(0, 280, ko(t, 0, p.dur))} y={720} s={0.95} look={JESUS} t={t} walk={t < p.dur * 0.9 ? 0.8 : 0} dim={0.2} face={{eyes: 'open', mouth: 'frown', brow: -0.4, look: [1, 0.3]}} />
    </Cam>
  );
};
/* 12 ----------------------------------------------------------------- "Abba… not my will, but yours" (BIG MOMENT) */
const Abba: React.FC<SP> = (p) => {
  const {t} = p;
  const wl = p.w('will', p.dur * 0.78);
  const g = ko(t, wl - 0.3, wl + 1.2);
  return (
    <Cam c={{x: 60, y: lerp(240, 180, k(t, 0, p.dur)), z: lerp(1.15, 1.45, k(t, 0, p.dur))}} p={p}>
      {RDEFS}<NightSky t={t} /><Moon x={-260} y={-420} />
      {Array.from({length: 7}).map((_, i) => <polygon key={i} points={`${-280 + i * 12},-460 ${-240 + i * 12},-460 ${180 + (i - 3) * 90 + 40},800 ${180 + (i - 3) * 90 - 40},800`} fill="#E8ECFF" opacity={0.05 + 0.06 * g} />)}
      <rect x={-3000} y={330} width={6000} height={3000} fill="#22263A" />
      <Olive x={-520} y={720} s={1.2} night /><path d="M 60 760 Q 160 640 340 700 Q 420 740 420 760 Z" fill="#3A3E54" stroke="#141a20" strokeWidth={6} />
      <Glow x={200} y={520} r={180 + g * 260} o={0.25 + g * 0.45} id="gWhite" />
      <g transform="translate(200 740)"><Bean x={0} y={0} s={1.0} sit look={JESUS} t={t} arms="up" dim={0.2 * (1 - g)} face={{eyes: 'closed', mouth: Math.sin(t * 9) > 0.3 && t < wl + 0.4 ? 'open' : 'flat', brow: -0.6, look: [0, -1]}} /></g>
      {[0, 1].map((i) => { const ph = (t * 0.4 + i * 0.5) % 1; return <path key={i} d="M0 -10 Q 8 4 0 10 Q -8 4 0 -10 Z" transform={`translate(${178 + i * 46} ${414 + ph * 50}) scale(1.2)`} fill="#BFE9F2" stroke={INK} strokeWidth={2} opacity={(1 - ph) * 0.9} />; })}
    </Cam>
  );
};
/* 13 ----------------------------------------------------------------- three times, asleep */
const Sleeping: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: 260, z: 1.25}} p={p}>
      {RDEFS}<NightSky t={t} /><Moon x={380} y={-400} /><rect x={-3000} y={330} width={6000} height={3000} fill="#22263A" />
      {['simon', 'james', 'john'].map((n, i) => <g key={n}><g transform={`translate(${-380 + i * 260} 800) rotate(-80)`}><Bean x={0} y={0} s={0.7} look={AP[n]} t={t + i} dim={0.4} face={{eyes: 'closed', mouth: 'flat'}} /></g><text x={-360 + i * 260} y={640 - ((t * 30 + i * 15) % 60)} fontFamily="Fredoka" fontWeight={700} fontSize={44} fill="#DDE4FF" opacity={0.7}>z</text></g>)}
      <Bean x={420} y={760} s={0.95} flip look={JESUS} t={t} dim={0.25} face={{eyes: 'open', mouth: 'frown', brow: 0.6, look: [-1, 0.5]}} />
      <text x={0} y={260} fontFamily="Fredoka" fontWeight={700} fontSize={70} fill="#FFDD33" stroke={INK} strokeWidth={8} paintOrder="stroke" textAnchor="middle">{Math.min(3, 1 + Math.floor((t / p.dur) * 3))} / 3</text>
    </Cam>
  );
};
/* 14 ----------------------------------------------------------------- "The hour has come" — torches approach */
const Hour: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: 220, z: 1.2}} p={p}>
      {RDEFS}<NightSky t={t} /><rect x={-3000} y={330} width={6000} height={3000} fill="#22263A" /><Olive x={-560} y={720} s={1.1} night />
      {[0, 1, 2].map((i) => <Torch key={i} x={lerp(900, 420, ko(t, 0, p.dur)) + i * 150} y={620 + (i % 2) * 30} t={t + i} />)}
      <Bean x={-60} y={720} s={1.05} look={JESUS} t={t} arms="point" face={{eyes: 'open', mouth: Math.sin(t * 12) > 0 ? 'open' : 'flat', brow: 0.2, look: [1, 0]}} />
      {['simon', 'john'].map((n, i) => <Bean key={n} x={-300 - i * 150} y={740} s={0.85} look={AP[n]} t={t + i} face={{eyes: 'wide', mouth: 'open', look: [1, 0]}} />)}
    </Cam>
  );
};
/* 15 ----------------------------------------------------------------- the kiss */
const Kiss: React.FC<SP> = (p) => {
  const {t} = p;
  const ks = p.w('kissed', p.dur * 0.85);
  const close = ko(t, ks - 1.2, ks);
  return (
    <Cam c={{x: 0, y: 200, z: lerp(1.2, 1.5, close)}} p={p}>
      {RDEFS}<NightSky t={t} /><rect x={-3000} y={330} width={6000} height={3000} fill="#22263A" />
      {[0, 1, 2, 3].map((i) => <g key={i}><Torch x={300 + i * 140} y={600} t={t + i} /><Bean x={360 + i * 140} y={740} s={0.85} flip look={GUARD(i)} t={t + i} dim={0.2} face={{eyes: 'half', mouth: 'frown', brow: -0.8, look: [-1, 0]}} /></g>)}
      <Bean x={-120} y={720} s={1.05} look={JESUS} t={t} face={{eyes: 'open', mouth: 'flat', brow: 0.6, look: [1, 0]}} />
      <Bean x={lerp(260, 20, close)} y={720} s={1.0} flip look={JUDAS} t={t} walk={close < 1 ? 1 : 0} arms={t > ks - 0.2 ? 'reach' : 'none'} face={{eyes: 'half', mouth: 'flat', brow: -0.4, look: [-1, 0]}} />
    </Cam>
  );
};
/* 16 ----------------------------------------------------------------- seized; everyone flees */
const Fled: React.FC<SP> = (p) => {
  const {t} = p;
  const run = ko(t, p.w('fled', p.dur * 0.8) - 0.8, p.w('fled', p.dur * 0.8) + 0.8);
  return (
    <Cam c={{x: 0, y: 220, z: 1.15}} p={p}>
      {RDEFS}<NightSky t={t} /><rect x={-3000} y={330} width={6000} height={3000} fill="#22263A" />
      {[0, 1].map((i) => <Bean key={i} x={120 + i * 220} y={730} s={0.95} flip={i === 0} look={GUARD(i)} t={t + i} arms="reach" face={{eyes: 'half', mouth: 'frown', brow: -0.8, look: [i ? -1 : 1, 0]}} />)}
      <Bean x={230} y={720} s={1.05} look={JESUS} t={t} face={{eyes: 'open', mouth: 'flat', brow: 0.6, look: [-1, 0.2]}} />
      {['simon', 'andrew', 'john'].map((n, i) => <Bean key={n} x={lerp(-260 - i * 150, -1400 - i * 150, run)} y={740} s={0.85} flip look={AP[n]} t={t + i} walk={run > 0 && run < 1 ? 2.2 : 0} face={{eyes: 'wide', mouth: 'open', brow: -0.8, look: [-1, 0]}} />)}
      <Torch x={460} y={620} t={t} />
    </Cam>
  );
};
/* 17 ----------------------------------------------------------------- Peter by the fire; three denials; the rooster */
const Deny: React.FC<SP> = (p) => {
  const {t} = p;
  const n = Math.min(3, Math.floor(ko(t, p.dur * 0.3, p.dur * 0.75) * 3) + (t > p.dur * 0.3 ? 1 : 0));
  const rs = p.w('rooster', p.dur * 0.88);
  return (
    <Cam c={{x: 0, y: 220, z: 1.25}} p={p}>
      {RDEFS}<NightSky t={t} /><rect x={-3000} y={330} width={6000} height={3000} fill="#2A2630" />
      <Fire x={0} y={780} t={t} />
      <Bean x={-260} y={760} s={1.0} sit look={AP.simon} t={t} shake={t > p.dur * 0.3 ? 0.4 : 0} arms={t > p.dur * 0.3 ? 'cross' : 'offer'} face={{eyes: 'open', mouth: Math.sin(t * 12) > 0 && t > p.dur * 0.3 && t < rs ? 'open' : 'frown', brow: -0.8, look: [1, 0]}} />
      <Bean x={260} y={760} s={0.95} flip look={SERV} t={t} arms="point" face={{eyes: 'open', mouth: 'open', brow: 0.4, look: [-1, 0]}} />
      {[0, 1, 2].map((i) => <text key={i} x={-120 + i * 120} y={240} fontFamily="Fredoka" fontWeight={700} fontSize={90} fill={i < n ? '#FF6A55' : '#5A5560'} stroke={INK} strokeWidth={8} paintOrder="stroke" textAnchor="middle">✗</text>)}
      {t > rs ? <g transform={`translate(520 ${420 - ko(t, rs, rs + 0.5) * 40})`}><path d="M 0 0 q -30 -60 0 -90 q 20 -20 40 0 l 30 -10 l -20 25 q 40 30 10 75 Z M 20 -80 l -10 -25 l 20 10" fill="#E8D8B0" stroke={INK} strokeWidth={5} /><Glow x={20} y={-40} r={120} o={0.4} /></g> : null}
    </Cam>
  );
};
/* 18 ----------------------------------------------------------------- Peter wept */
const Wept: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: -10, z: lerp(2.0, 2.3, t / p.dur)}} p={p}>
      {RDEFS}<NightSky t={t} />
      <Bust x={0} y={0} look={AP.simon} t={t} face={{eyes: 'closed', mouth: 'frown', brow: -1, look: [0, 0.6]}} />
      {[0, 1, 2].map((i) => { const ph = (t * 0.6 + i * 0.33) % 1; return <path key={i} d="M0 -10 Q 8 4 0 10 Q -8 4 0 -10 Z" transform={`translate(${i % 2 ? 32 : -32} ${14 + ph * 70}) scale(1.5)`} fill="#BFE9F2" stroke={INK} strokeWidth={2.5} opacity={1 - ph} />; })}
    </Cam>
  );
};
/* 19 ----------------------------------------------------------------- end card */
const End: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: 0, z: 1}} p={p}>
      {RDEFS}<NightSky t={t} /><Moon x={0} y={380} />
      <path d="M -3000 640 Q -300 560 0 580 Q 300 560 3000 640 L 3000 3000 L -3000 3000 Z" fill="#141826" />
      <Olive x={-420} y={640} s={0.9} night /><Olive x={460} y={650} s={1.0} night />
    </Cam>
  );
};

export const SCENES17: Record<string, React.FC<SP>> = {plot: Plot, perfume: Perfume, beautiful: Beautiful, judas: Judas, supper: Supper, betray: Betray, bread: BreadSc, body: BreadSc, cup: CupSc, blood: CupSc, garden: Garden, abba: Abba, sleeping: Sleeping, hour: Hour, kiss: Kiss, fled: Fled, deny: Deny, wept: Wept, end: End};
