import React from 'react';
import {FRIENDS, INK, JESUS, Look} from '../v8/fig';
import {C3, Cam, Glow, SP, k, ko, lerp, lin, rnd} from '../v8/scenes';
import {Bean, OilLamp, RDEFS, Room} from '../v11/room';
import {AP, Bust, Sky} from '../v12/scenes';

/** Episode 19 (FINALE) — "He Is Risen!" (Mark 16). Lit-room cartoon style.
 *  Big moment: the women look up — the huge stone is rolled away and sunrise floods the open tomb. */
const MAG: Look = {skin: '#D6A27A', hair: '#2A1C14', tunic: '#5A6A8A', sash: '#D9A93A', style: 'hood', wrap: '#3A4A6A', beard: false};
const MJAMES: Look = {skin: '#C98E64', hair: '#4A4040', tunic: '#7A5A6A', sash: '#4A3A40', style: 'hood', wrap: '#5A4050', beard: false};
const SALOME: Look = {skin: '#E0AC84', hair: '#3A2418', tunic: '#8A6A3A', sash: '#5A3A22', style: 'hood', wrap: '#9A4A3A', beard: false};
const WOMEN = [MAG, MJAMES, SALOME];
const ANGEL: Look = {skin: '#E8B890', hair: '#E6C98A', tunic: '#FBF8EE', sash: '#E8D49A', style: 'short', beard: false};
const RISEN: Look = {...JESUS, tunic: '#FBF6E8', sash: '#D9A93A'};
const ELEVEN = ['simon', 'andrew', 'james', 'john', 'philip', 'bartholomew', 'matthew', 'thomas', 'james2', 'thaddaeus', 'simon2'];

const talk = (t: number, on = true, sp = 11) => (on && Math.sin(t * sp) > 0 ? 'open' : 'flat') as 'open' | 'flat';

/** jar of spices (held) */
const Jar: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}><path d="M -26 -10 Q -40 30 -22 52 L 22 52 Q 40 30 26 -10 Z" fill="#C88A4A" stroke={INK} strokeWidth={5} /><rect x={-16} y={-24} width={32} height={16} rx={4} fill="#8A5A2A" stroke={INK} strokeWidth={4} /><path d="M -24 16 Q 0 24 24 16" stroke="#F2D08A" strokeWidth={5} fill="none" /></g>
);
/** the garden tomb, cut into the rock; open = 0 sealed .. 1 rolled away */
export const Tomb: React.FC<{open: number; light?: number; t: number; dawn?: number}> = ({open, light = 0, t, dawn = 0}) => (
  <g>
    <path d="M -900 760 Q -800 200 -200 160 Q 400 180 600 760 Z" fill={lerp(0, 1, dawn) > 0.5 ? '#B8A08A' : '#9A8A7A'} stroke={INK} strokeWidth={8} />
    <path d="M -700 700 Q -650 420 -420 330" stroke="#7A6A5A" strokeWidth={6} fill="none" opacity={0.6} />
    <path d="M -260 760 L -260 480 Q -120 360 20 480 L 20 760 Z" fill="#1A1418" stroke={INK} strokeWidth={6} />
    {light > 0 ? <g>
      <path d="M -250 760 L -250 486 Q -120 374 10 486 L 10 760 Z" fill="#FFF3C8" opacity={0.85 * light} />
      <Glow x={-120} y={600} r={260 + 380 * light} o={light} id="gWhite" />
      {Array.from({length: 9}).map((_, i) => { const a = -Math.PI / 2 + (i - 4) * 0.22 + Math.sin(t * 0.6 + i) * 0.02; return <polygon key={i} points={`-120,560 ${-120 + Math.cos(a - 0.05) * 1600},${560 + Math.sin(a - 0.05) * 1600} ${-120 + Math.cos(a + 0.05) * 1600},${560 + Math.sin(a + 0.05) * 1600}`} fill="#FFF6D0" opacity={0.16 * light} />; })}
    </g> : null}
    <rect x={-3000} y={760} width={6000} height={3000} fill={dawn > 0.5 ? '#9A8A62' : '#8A7A6A'} />
    {Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${-640 + i * 210} 760 q 10 -40 22 0 q 8 -30 18 0`} fill="#6A8A4A" stroke={INK} strokeWidth={3} />)}
    <g transform={`translate(${lerp(-120, 300, open)} 590) rotate(${open * 230})`}><circle cx={0} cy={0} r={175} fill="#B8A890" stroke={INK} strokeWidth={8} /><path d="M -120 -60 L -60 -40 L -30 -80 M 40 30 L 90 50 L 110 100 M -90 70 L -40 90" stroke="#8A7A66" strokeWidth={6} fill="none" strokeLinecap="round" /><circle cx={0} cy={0} r={130} fill="none" stroke="#A89878" strokeWidth={8} /></g>
  </g>
);
/** sunrise sky: dawn 0 = night .. 1 = full morning */
export const Dawn: React.FC<{d: number; sunX?: number; sunY?: number}> = ({d, sunX = 420, sunY = 300}) => (
  <g>
    <Sky dusk={lerp(0.85, 0, d)} />
    <Glow x={sunX} y={lerp(sunY + 300, sunY, d)} r={900} o={0.3 + 0.6 * d} />
    <circle cx={sunX} cy={lerp(sunY + 300, sunY, d)} r={120} fill="#FFF0C0" opacity={d} />
  </g>
);
const Hills: React.FC<{y?: number; fill?: string}> = ({y = 560, fill = '#7A6A5A'}) => <path d={`M -3000 ${y + 140} Q -1200 ${y - 60} -400 ${y + 40} Q 300 ${y - 120} 1200 ${y + 20} Q 2000 ${y + 80} 3000 ${y} L 3000 3000 L -3000 3000 Z`} fill={fill} />;
const Cloud: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>{[[-120, 10, 90], [-30, -30, 120], [90, 0, 100], [180, 20, 70]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#FFFBF0" />)}<rect x={-200} y={10} width={440} height={90} rx={45} fill="#FFFBF0" /></g>
);
/** the world: a globe with lands; lights = 0..1 how many lit points */
const Globe: React.FC<{x: number; y: number; r: number; t: number; lights?: number; spin?: number}> = ({x, y, r, t, lights = 0, spin = 0}) => {
  const lands = [[-0.5, -0.35, 0.32, 0.22], [-0.25, 0.25, 0.2, 0.34], [0.25, -0.3, 0.36, 0.2], [0.3, 0.15, 0.18, 0.3], [0.62, 0.45, 0.16, 0.1]];
  const pts = Array.from({length: 26}).map((_, i) => [Math.cos(i * 2.4) * (0.15 + 0.7 * rnd(i)), Math.sin(i * 2.4) * (0.1 + 0.7 * rnd(i + 3))]);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Glow x={0} y={0} r={r * 1.8} o={0.35 + 0.4 * lights} id="gWhite" />
      <clipPath id="globeClip"><circle cx={0} cy={0} r={r} /></clipPath>
      <circle cx={0} cy={0} r={r} fill="#3E78A8" stroke={INK} strokeWidth={10} />
      <g clipPath="url(#globeClip)">
        {lands.map(([lx, ly, rx, ry], i) => <ellipse key={i} cx={(((lx + spin + 1.5) % 2) - 1) * r * 1.3} cy={ly * r} rx={rx * r} ry={ry * r} fill="#7AAA5A" stroke={INK} strokeWidth={5} />)}
        <path d={`M ${-r} ${-r * 0.2} Q 0 ${-r * 0.35} ${r} ${-r * 0.2}`} stroke="#fff" strokeWidth={3} opacity={0.2} fill="none" />
        <circle cx={-r * 0.35} cy={-r * 0.35} r={r * 0.5} fill="#fff" opacity={0.12} />
      </g>
      {pts.map(([px, py], i) => { const on = lin(lights * 26, i, i + 1); const p0 = pts[0]; return on > 0 ? <g key={i}>{i > 0 ? <line x1={p0[0] * r} y1={p0[1] * r} x2={lerp(p0[0], px, on) * r} y2={lerp(p0[1], py, on) * r} stroke="#FFE38A" strokeWidth={4} opacity={0.55} /> : null}<circle cx={px * r} cy={py * r} r={10 + 5 * Math.sin(t * 4 + i)} fill="#FFF3B0" opacity={on} /><circle cx={px * r} cy={py * r} r={30} fill="url(#gWhite)" opacity={on * 0.7} /></g> : null; })}
    </g>
  );
};

/* 1 ------------------------------------------------------------------ before dawn: the women buy spices */
const Spices: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: lerp(-60, 40, t / p.dur), y: 200, z: 1.2}} p={p}>
      {RDEFS}<Room t={t} wall="#4A3C40" floor="#3A2A24" win={false} />
      <rect x={-3000} y={-3000} width={6000} height={6000} fill="#0A0814" opacity={0.35} />
      <OilLamp x={-80} y={420} t={t} r={720} />
      <rect x={-200} y={440} width={330} height={30} rx={6} fill="#6E4A30" stroke={INK} strokeWidth={6} />
      {[-150, -70, 60].map((x, i) => <g key={i} transform={`translate(${x} 410)`}><Jar s={0.8 + 0.1 * i} /></g>)}
      {WOMEN.map((w, i) => <Bean key={i} x={[-330, 250, 400][i]} y={760 + (i % 2) * 14} s={0.95} flip={i > 0} look={w} t={t + i} arms={i === 0 ? 'offer' : 'none'} hold={i === 0 ? <Jar s={0.7} /> : undefined} face={{eyes: 'half', mouth: 'flat', brow: 0.6, look: [i === 0 ? 1 : -1, 0.3]}} />)}
    </Cam>
  );
};
/* 2 ------------------------------------------------------------------ the first day of the week: sunrise on the road */
const Sunrise: React.FC<SP> = (p) => {
  const {t} = p;
  const d = ko(t, 0, p.dur * 0.9);
  return (
    <Cam c={{x: lerp(-200, 120, t / p.dur), y: 120, z: 1.05}} p={p}>
      {RDEFS}<Dawn d={d} sunX={520} sunY={180} /><Hills y={520} fill="#5A4A48" />
      <path d="M -3000 820 Q 0 760 3000 840" stroke="#B89A72" strokeWidth={60} fill="none" />
      {WOMEN.map((w, i) => <Bean key={i} x={-80 + t * 90 - i * 190} y={800 + i * 10} s={0.85} look={w} t={t * 1.2 + i} walk={1} hold={<Jar s={0.6} />} arms="offer" dim={0.35 * (1 - d)} face={{eyes: 'half', mouth: 'flat', look: [1, 0]}} />)}
    </Cam>
  );
};
/* 3 ------------------------------------------------------------------ "Who will roll the stone away?" */
const Who: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: 160, z: 1.7}} p={p}>
      {RDEFS}<Dawn d={0.75} sunX={500} sunY={-200} /><Hills y={300} fill="#6A5A50" />
      <rect x={-3000} y={700} width={6000} height={3000} fill="#8A7A62" />
      {WOMEN.map((w, i) => <Bean key={i} x={[-40, -300, 250][i]} y={[760, 740, 740][i]} s={[1.0, 0.85, 0.85][i]} look={w} t={t * 1.2 + i} walk={0.6} face={{eyes: 'open', mouth: i === 0 ? talk(t, t < p.dur - 0.4) : 'frown', brow: 0.7, look: [i === 2 ? -1 : 1, -0.2]}} />)}
    </Cam>
  );
};
/* 4 ------------------------------------------------------------------ BIG MOMENT: they look up — the stone is rolled away */
const Rolled: React.FC<SP> = (p) => {
  const {t} = p;
  const up = p.w('looked', p.dur * 0.2), rv = p.w('rolled', p.dur * 0.8);
  const pan = k(t, up, up + 1.6);
  const light = ko(t, rv - 0.5, rv + 1.0);
  const c: C3 = {x: lerp(560, 0, pan), y: lerp(560, 240, pan), z: lerp(1.9, 1.05, pan) + 0.05 * light};
  return (
    <Cam c={c} p={p}>
      {RDEFS}<Dawn d={0.85 + 0.15 * light} sunX={-120} sunY={-700} />
      <Tomb open={1} light={0.45 + 0.55 * light} t={t} dawn={1} />
      {WOMEN.map((w, i) => <Bean key={i} x={[560, 720, 420][i]} y={[790, 800, 800][i]} s={[0.95, 0.85, 0.85][i]} flip look={w} t={t + i} arms={t > up && i === 0 ? 'point' : 'none'} face={{eyes: t > up ? 'wide' : 'half', mouth: t > up + 0.3 ? 'open' : 'flat', brow: t > up ? 1 : 0.5, look: t > up ? [-1, -0.8] : [-1, 0.4]}} />)}
    </Cam>
  );
};
/* 5 ------------------------------------------------------------------ inside: a young man in white; they are alarmed */
const White: React.FC<SP> = (p) => {
  const {t} = p;
  const al = p.w('alarmed', p.dur * 0.85);
  const scared = t > al - 0.1;
  const enter = ko(t, 0, p.dur * 0.35);
  return (
    <Cam c={{x: lerp(-150, 0, k(t, 0, p.dur * 0.5)), y: 200, z: 1.2}} p={p}>
      {RDEFS}<rect x={-3000} y={-3000} width={6000} height={6000} fill="#3A3036" />
      <path d="M -900 -500 Q -400 -760 0 -700 Q 500 -760 900 -480 L 900 760 L -900 760 Z" fill="#4A3E42" stroke={INK} strokeWidth={8} />
      <path d="M -880 -200 L -620 -200 L -620 760 L -880 760 Z" fill="#FFF0C0" opacity={0.6} />
      <rect x={-3000} y={760} width={6000} height={3000} fill="#2E262A" />
      <rect x={20} y={560} width={460} height={200} rx={10} fill="#8A7A70" stroke={INK} strokeWidth={7} />
      <Glow x={260} y={300} r={560} o={0.85} id="gWhite" />
      <Bean x={260} y={620} s={1.0} sit flip look={ANGEL} t={t} face={{eyes: 'open', mouth: 'smile', brow: 0.3, look: [-1, 0]}} />
      {WOMEN.map((w, i) => <Bean key={i} x={lerp(-900, [-120, -270, -400][i], enter)} y={[780, 790, 800][i]} s={[0.95, 0.88, 0.88][i]} look={w} t={t + i} walk={enter < 1 ? 1 : 0} shake={scared ? 4 : 0} arms={scared ? 'up' : 'none'} face={{eyes: scared ? 'wide' : 'open', mouth: scared ? 'open' : 'flat', brow: 1, look: [1, -0.3]}} />)}
    </Cam>
  );
};
/* 6 ------------------------------------------------------------------ "He has risen! He is not here." */
const RisenSc: React.FC<SP> = (p) => {
  const {t} = p;
  const rs = p.w('risen', p.dur * 0.7);
  const burst = ko(t, rs - 0.15, rs + 0.8);
  return (
    <Cam c={{x: 0, y: -20, z: lerp(1.9, 2.05, t / p.dur)}} p={p}>
      {RDEFS}<rect x={-3000} y={-3000} width={6000} height={6000} fill="#3A3036" />
      <Glow x={0} y={0} r={500 + 700 * burst} o={0.7 + 0.3 * burst} id="gWhite" />
      {Array.from({length: 16}).map((_, i) => { const a = (i / 16) * Math.PI * 2 + t * 0.08; const L = 300 + 900 * burst; return <polygon key={i} points={`0,0 ${Math.cos(a - 0.06) * L},${Math.sin(a - 0.06) * L} ${Math.cos(a + 0.06) * L},${Math.sin(a + 0.06) * L}`} fill="#FFF3C0" opacity={0.25 * burst} />; })}
      <Bust x={0} y={0} look={ANGEL} t={t} face={{eyes: 'open', mouth: talk(t, t < p.dur - 0.4), brow: 0.2, look: [0, 0]}} />
    </Cam>
  );
};
/* 7 ------------------------------------------------------------------ "See the place… go, tell his disciples and Peter: Galilee" */
const Go: React.FC<SP> = (p) => {
  const {t} = p;
  const g = p.w('go', p.dur * 0.3), gal = p.w('galilee', p.dur * 0.75);
  const pan = k(t, g - 0.3, g + 0.9);
  const sign = ko(t, gal - 0.2, gal + 0.5);
  return (
    <Cam c={{x: lerp(400, 0, pan), y: lerp(380, 220, pan), z: lerp(1.8, 1.2, pan)}} p={p}>
      {RDEFS}<rect x={-3000} y={-3000} width={6000} height={6000} fill="#3A3036" />
      <path d="M -900 -500 Q -400 -760 0 -700 Q 500 -760 900 -480 L 900 760 L -900 760 Z" fill="#4A3E42" stroke={INK} strokeWidth={8} />
      <rect x={-3000} y={760} width={6000} height={3000} fill="#2E262A" />
      <rect x={140} y={560} width={560} height={200} rx={10} fill="#8A7A70" stroke={INK} strokeWidth={7} />
      <path d="M 200 560 Q 300 520 420 548 Q 520 520 640 560 Z" fill="#F2EAD6" stroke={INK} strokeWidth={5} />
      <path d="M 250 548 q 40 -10 80 0 M 470 545 q 40 -10 80 0" stroke="#C8BCA4" strokeWidth={4} fill="none" />
      <Glow x={-60} y={200} r={560} o={0.8} id="gWhite" />
      <Bean x={-60} y={780} s={1.0} look={ANGEL} t={t} arms={t > g ? 'point' : 'offer'} flip={t > g} face={{eyes: 'open', mouth: talk(t, t < p.dur - 0.4), brow: 0.3, look: t > g ? [-1, 0] : [1, 0.3]}} />
      <g opacity={sign} transform={`translate(-250 ${lerp(560, 420, sign)}) scale(0.8)`}>
        <rect x={-14} y={-260} width={28} height={300} fill="#6E4A30" stroke={INK} strokeWidth={5} />
        <path d="M -230 -270 L 150 -270 L 150 -170 L -230 -170 L -290 -220 Z" fill="#E8C27A" stroke={INK} strokeWidth={6} />
        <text x={-60} y={-203} fontFamily="Fredoka" fontWeight={700} fontSize={56} fill="#3A2A1A" textAnchor="middle">GALILEE</text>
      </g>
    </Cam>
  );
};
/* 8 ------------------------------------------------------------------ trembling and amazed, they run */
const Fled: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: lerp(-100, 200, t / p.dur), y: 220, z: 1.15}} p={p}>
      {RDEFS}<Dawn d={1} sunX={-200} sunY={-600} />
      <g transform="translate(-700 0)"><Tomb open={1} light={0.7} t={t} dawn={1} /></g>
      {WOMEN.map((w, i) => { const x = -60 + t * 180 + [0, -170, -320][i]; return <g key={i}><Bean x={x} y={800 + i * 8} s={0.88} look={w} t={t * 2 + i} walk={1.8} shake={3} arms="up" face={{eyes: 'wide', mouth: 'open', brow: 1, look: [1, 0]}} />{[0, 1, 2].map((j) => <line key={j} x1={x - 140 - j * 20} y1={560 + j * 60} x2={x - 220 - j * 30} y2={560 + j * 60} stroke="#FFF" strokeWidth={6} strokeLinecap="round" opacity={0.6} />)}</g>; })}
    </Cam>
  );
};
/* 9 ------------------------------------------------------------------ Mary Magdalene sees him; they do not believe her */
const MarySc: React.FC<SP> = (p) => {
  const {t} = p;
  const told = p.w('told', p.dur * 0.45);
  if (t < told - 0.2) {
    const a = ko(t, 0.1, 1.0);
    return (
      <Cam c={{x: 0, y: 220, z: lerp(1.25, 1.35, t / told)}} p={p}>
        {RDEFS}<Dawn d={1} sunX={200} sunY={-500} /><Hills y={380} fill="#6A8A5A" />
        <rect x={-3000} y={720} width={6000} height={3000} fill="#7A9A5A" />
        {[-700, 640].map((x, i) => <g key={i}><rect x={x - 14} y={420} width={28} height={340} fill="#6E4A30" stroke={INK} strokeWidth={5} /><circle cx={x} cy={380} r={150} fill="#4E7A3E" stroke={INK} strokeWidth={6} /></g>)}
        <Glow x={220} y={400} r={520} o={0.8 * a} id="gWhite" />
        <g opacity={a}><Bean x={220} y={780} s={1.0} flip look={RISEN} t={t} arms="offer" face={{eyes: 'open', mouth: 'smile', brow: 0.3, look: [-1, 0]}} /></g>
        <Bean x={-260} y={790} s={0.95} look={MAG} t={t} arms="reach" face={{eyes: 'wide', mouth: t > 1 ? 'smile' : 'open', brow: 1, look: [1, -0.2]}} />
      </Cam>
    );
  }
  const bl = p.w('believe', p.dur * 0.85);
  const no = t > bl - 0.2;
  return (
    <Cam c={{x: 0, y: 220, z: 1.2}} p={p}>
      {RDEFS}<Room t={t} wall="#5A4A46" floor="#3E2C24" />
      <OilLamp x={300} y={-80} t={t} />
      <Bean x={-320} y={780} s={0.95} look={MAG} t={t} arms="up" face={{eyes: 'wide', mouth: talk(t, true, 13), brow: 1, look: [1, 0]}} />
      {[0, 1, 2, 3].map((i) => { const n = ['simon', 'john', 'thomas', 'andrew'][i]; return <Bean key={i} x={-60 + i * 160} y={760 + (i % 2) * 20} s={0.8} sit flip look={AP[n]} t={t + i} shake={no ? 2 : 0} face={{eyes: no ? 'half' : 'closed', mouth: 'frown', brow: no ? -0.8 : 0.8, look: [-1, no ? 0 : 0.4]}} />; })}
    </Cam>
  );
};
/* 10 ----------------------------------------------------------------- Jesus appears to the eleven at table */
const Eleven: React.FC<SP> = (p) => {
  const {t} = p;
  const ap = ko(t, p.dur * 0.25, p.dur * 0.6);
  return (
    <Cam c={{x: 0, y: 200, z: lerp(1.0, 1.1, t / p.dur)}} p={p}>
      {RDEFS}<Room t={t} wall="#5A4A46" floor="#3E2C24" win={false} />
      <OilLamp x={-600} y={-120} t={t} /><OilLamp x={600} y={-120} t={t + 1} />
      <Glow x={0} y={300} r={300 + 500 * ap} o={ap} id="gWhite" />
      <g opacity={ap}><Bean x={0} y={600} s={0.95} look={RISEN} t={t} arms="offer" face={{eyes: 'open', mouth: 'smile', brow: 0.3, look: [0, 0.2]}} /></g>
      {ELEVEN.map((n, i) => { const x = -900 + i * 180; return <Bean key={n} x={x} y={820 + (i % 2) * 24} s={0.72} sit flip={x > 0} look={AP[n]} t={t + i} face={{eyes: ap > 0.5 ? 'wide' : 'open', mouth: ap > 0.5 ? 'open' : talk(t + i, i % 3 === 0, 7), brow: ap > 0.5 ? 1 : 0.2, look: [x > 0 ? -1 : 1, -0.4 * ap]}} />; })}
      <rect x={-1000} y={740} width={2000} height={40} rx={8} fill="#6E4A30" stroke={INK} strokeWidth={6} />
      {[-640, -260, 220, 600].map((x, i) => <ellipse key={i} cx={x} cy={730} rx={60} ry={22} fill="#D9A45A" stroke={INK} strokeWidth={5} />)}
    </Cam>
  );
};
/* 11 ----------------------------------------------------------------- "Go into all the world…" */
const World: React.FC<SP> = (p) => {
  const {t} = p;
  const w = ko(t, p.w('world', p.dur * 0.4) - 0.3, p.w('world', p.dur * 0.4) + 0.7);
  return (
    <Cam c={{x: 0, y: 40, z: 1.2}} p={p}>
      {RDEFS}<Dawn d={1} sunX={0} sunY={-800} /><Hills y={420} fill="#7A8A5A" />
      <Globe x={0} y={lerp(-100, -420, w)} r={lerp(120, 300, w)} t={t} spin={t * 0.08} lights={0.15 * w} />
      <Bean x={0} y={860} s={1.05} look={RISEN} t={t} arms="offer" face={{eyes: 'open', mouth: talk(t, t < p.dur - 0.4), brow: 0.3, look: [0, 0.1]}} />
      {[-460, -300, 300, 460].map((x, i) => <Bean key={i} x={x} y={900} s={0.85} flip={x > 0} look={AP[ELEVEN[i]]} t={t + i} face={{eyes: 'open', mouth: 'flat', brow: 0.4, look: [x > 0 ? -1 : 1, -0.3]}} />)}
    </Cam>
  );
};
/* 12 ----------------------------------------------------------------- "Whoever believes and is baptized will be saved." */
const Saved: React.FC<SP> = (p) => {
  const {t} = p;
  const up = ko(t, p.dur * 0.25, p.dur * 0.6);
  return (
    <Cam c={{x: 0, y: 160, z: 1.4}} p={p}>
      {RDEFS}<Dawn d={1} sunX={300} sunY={-400} /><Hills y={360} fill="#6A8A5A" />
      <Bean x={lerp(0, 0, up)} y={lerp(900, 780, up)} s={1.0} look={FRIENDS[1]} t={t} arms={up > 0.8 ? 'up' : 'none'} face={{eyes: up > 0.8 ? 'open' : 'closed', mouth: up > 0.8 ? 'smile' : 'flat', brow: 0.4, look: [0, -0.5]}} />
      <rect x={-3000} y={640} width={6000} height={3000} fill="#4E8AB0" opacity={0.92} />
      {Array.from({length: 8}).map((_, i) => <path key={i} d={`M ${-700 + i * 200 + ((t * 40) % 200)} ${700 + (i % 3) * 60} q 30 -12 60 0`} stroke="#CFE8F6" strokeWidth={5} fill="none" />)}
      {up > 0.3 ? Array.from({length: 10}).map((_, i) => <circle key={i} cx={Math.cos(i) * 120 * up} cy={640 - Math.abs(Math.sin(i * 1.7)) * 160 * up + 120 * Math.max(0, up - 0.6)} r={10} fill="#CFE8F6" opacity={1 - up * 0.6} />) : null}
      <Glow x={0} y={200} r={600} o={0.5 * up} id="gWhite" />
    </Cam>
  );
};
/* 13 ----------------------------------------------------------------- taken up into heaven; at the right hand of God */
const Heaven: React.FC<SP> = (p) => {
  const {t} = p;
  const rise = k(t, 0.3, p.w('heaven', p.dur * 0.45) + 0.8);
  const right = ko(t, p.w('right', p.dur * 0.75) - 0.3, p.w('right', p.dur * 0.75) + 0.8);
  return (
    <Cam c={{x: 0, y: lerp(220, -300, right), z: 1.05}} p={p}>
      {RDEFS}<Dawn d={1} sunX={0} sunY={-1200} />
      <Glow x={0} y={-1200} r={900} o={0.5 + 0.5 * right} id="gWhite" />
      {Array.from({length: 12}).map((_, i) => { const a = Math.PI / 2 + (i - 5.5) * 0.12; return <polygon key={i} points={`0,-1300 ${Math.cos(a - 0.03) * 2400},${-1300 + Math.sin(a - 0.03) * 2400} ${Math.cos(a + 0.03) * 2400},${-1300 + Math.sin(a + 0.03) * 2400}`} fill="#FFF6D0" opacity={0.1 + 0.1 * right} />; })}
      <Hills y={620} fill="#6A7A5A" />
      <g transform={`translate(0 ${lerp(0, -900, rise)})`}><Glow x={0} y={500} r={420} o={0.9} id="gWhite" /><Bean x={0} y={760} s={0.95} look={RISEN} t={t} arms="offer" face={{eyes: 'open', mouth: 'smile', brow: 0.3, look: [0, 0.4]}} /></g>
      <Cloud x={lerp(-900, -160, rise)} y={-60} s={1.4} o={rise} /><Cloud x={lerp(900, 200, rise)} y={-20} s={1.2} o={rise} />
      {[-520, -360, -200, 200, 360, 520].map((x, i) => <Bean key={i} x={x} y={900 + (i % 2) * 20} s={0.8} flip={x > 0} look={AP[ELEVEN[i]]} t={t + i} face={{eyes: 'wide', mouth: 'open', brow: 1, look: [x > 0 ? -0.4 : 0.4, -1]}} />)}
    </Cam>
  );
};
/* 14 ----------------------------------------------------------------- they preached everywhere: the lights spread */
const Preached: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: -40, z: lerp(1.0, 1.12, t / p.dur)}} p={p}>
      {RDEFS}<rect x={-3000} y={-3000} width={6000} height={6000} fill="#141228" />
      {Array.from({length: 60}).map((_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 2000} cy={(rnd(i + 7) - 0.5) * 3000} r={2 + rnd(i + 2) * 3} fill="#FFFBEA" opacity={0.3 + 0.4 * Math.sin(t * 2 + i)} />)}
      <Globe x={0} y={-40} r={400} t={t} spin={0.3 + t * 0.03} lights={0.1 + 0.9 * lin(t, 0.3, p.dur - 0.5)} />
    </Cam>
  );
};
/* 15 ----------------------------------------------------------------- from the wilderness to the empty tomb */
const Panel: React.FC<{x: number; kind: number; t: number}> = ({x, kind, t}) => (
  <g transform={`translate(${x} 0)`}>
    <clipPath id={`pn${kind}`}><rect x={-330} y={-460} width={660} height={920} rx={30} /></clipPath>
    <g clipPath={`url(#pn${kind})`}>
      {kind === 0 ? <g><rect x={-400} y={-500} width={800} height={1000} fill="#F2B86A" /><circle cx={120} cy={-200} r={90} fill="#FFF3C0" /><path d="M -400 120 Q -100 40 400 140 L 400 500 L -400 500 Z" fill="#D9925A" /><Bean x={-40} y={260} s={0.6} look={JESUS} t={t} walk={0.6} face={{eyes: 'half', mouth: 'flat', look: [1, 0]}} /></g> : null}
      {kind === 1 ? <g><rect x={-400} y={-500} width={800} height={1000} fill="#9AC8E0" /><rect x={-400} y={80} width={800} height={500} fill="#3E78A8" /><path d={`M -180 ${70 + Math.sin(t * 2) * 6} L 180 ${70 + Math.sin(t * 2) * 6} L 130 140 L -130 140 Z`} fill="#8A5A3A" stroke={INK} strokeWidth={6} /><rect x={-6} y={-200} width={12} height={270} fill="#6E4A30" /><path d="M 6 -190 L 150 40 L 6 40 Z" fill="#F2EAD6" stroke={INK} strokeWidth={4} /></g> : null}
      {kind === 2 ? <g><rect x={-400} y={-500} width={800} height={1000} fill="#8A5A6A" /><path d="M -400 220 Q 0 60 400 220 L 400 500 L -400 500 Z" fill="#3A2A30" /><rect x={-14} y={-240} width={28} height={360} fill="#2A1C22" /><rect x={-110} y={-170} width={220} height={26} fill="#2A1C22" /></g> : null}
      {kind === 3 ? <g transform="translate(60 -260) scale(0.62)"><rect x={-1000} y={-1200} width={2000} height={2600} fill="#F6C27A" /><Glow x={-120} y={-600} r={700} o={0.9} /><Tomb open={1} light={1} t={t} dawn={1} /></g> : null}
    </g>
    <rect x={-330} y={-460} width={660} height={920} rx={30} fill="none" stroke="#F2E2B8" strokeWidth={14} />
  </g>
);
const Story: React.FC<SP> = (p) => {
  const {t} = p;
  const tm = p.w('tomb', p.dur * 0.35);
  const pan = k(t, 0, tm + 0.5);
  return (
    <Cam c={{x: lerp(0, 2400, pan), y: 0, z: lerp(1.0, 1.08, t / p.dur)}} p={p}>
      {RDEFS}<rect x={-3000} y={-3000} width={9000} height={6000} fill="#1E1626" />
      <Glow x={2400} y={0} r={800} o={0.5 + 0.4 * ko(t, tm, tm + 1)} id="gWhite" />
      {[0, 1, 2, 3].map((i) => <Panel key={i} x={i * 800} kind={i} t={t} />)}
    </Cam>
  );
};
/* 16 ----------------------------------------------------------------- "the story continues with you" — the lamp is passed on */
const You: React.FC<SP> = (p) => {
  const {t} = p;
  const z = k(t, 0, p.dur);
  return (
    <Cam c={{x: 0, y: lerp(80, 160, z), z: lerp(1.35, 1.75, z)}} p={p}>
      {RDEFS}<Dawn d={1} sunX={-300} sunY={-500} /><Hills y={200} fill="#7A8A5A" />
      <Bust x={0} y={-120} look={RISEN} t={t} face={{eyes: 'open', mouth: 'smile', brow: 0.3, look: [0, 0.3]}} />
      <g transform="translate(0 330)"><Glow x={0} y={-30} r={260 + 30 * Math.sin(t * 5)} o={0.9} /><g transform="scale(1.8)"><OilLamp x={-10} y={0} t={t} r={160} /></g></g>
    </Cam>
  );
};
/* 17 ----------------------------------------------------------------- end card: sunrise over the empty tomb */
const End: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: 260, z: 1.0}} p={p}>
      {RDEFS}<Dawn d={1} sunX={-120} sunY={-300} />
      <Tomb open={1} light={0.8 + 0.2 * Math.sin(t * 1.5)} t={t} dawn={1} />
      {Array.from({length: 18}).map((_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 1400} cy={-200 + rnd(i + 4) * 700 - ((t * 30 + i * 50) % 700)} r={3 + rnd(i) * 4} fill="#FFFBEA" opacity={0.5} />)}
    </Cam>
  );
};

export const SCENES19: Record<string, React.FC<SP>> = {spices: Spices, sunrise: Sunrise, who: Who, rolled: Rolled, white: White, risen: RisenSc, go: Go, fled: Fled, mary: MarySc, eleven: Eleven, world: World, saved: Saved, heaven: Heaven, preached: Preached, story: Story, you: You, end: End};
