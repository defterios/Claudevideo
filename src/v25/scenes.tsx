import React from 'react';
import {FRIENDS, INK, JESUS, Look} from '../v8/fig';
import {C3, Cam, Glow, SP, k, ko, lerp, lin, rnd} from '../v8/scenes';
import {Bean, RDEFS} from '../v11/room';
import {Hall, PH} from '../v11/scenes_room';
import {AP, Bust, Sky} from '../v12/scenes';

/** Episode 18 — "Son of God" (Mark 15). Reverent (no gore). Big moment: the temple curtain torn top to bottom. */
const PILATE: Look = {skin: '#E0AE88', hair: '#6A5A4A', tunic: '#F2EEE6', sash: '#A02A2A', style: 'short', beard: false};
const SOLDIER = (i: number): Look => ({...FRIENDS[i % 4], tunic: '#A83A2A', sash: '#D9A93A', beard: i % 2 === 0});
const CENT: Look = {...FRIENDS[0], tunic: '#8A2A1E', sash: '#E8B83A', beard: true};
const BARAB: Look = {skin: '#C98E64', hair: '#2A1C14', tunic: '#6A5A4A', sash: '#3A2A1A', style: 'long', beard: true};
const ROBE: Look = {...JESUS, tunic: '#7A3A8A', sash: '#E8B83A'};
const MARY1: Look = {skin: '#D6A27A', hair: '#2A1C14', tunic: '#5A6A8A', sash: '#D9A93A', style: 'hood', wrap: '#3A4A6A', beard: false};
const MARY2: Look = {skin: '#C98E64', hair: '#4A4040', tunic: '#7A5A6A', sash: '#4A3A40', style: 'hood', wrap: '#5A4050', beard: false};
const TOWN = (i: number): Look => ({...FRIENDS[i % 4], tunic: ['#A8794A', '#6A7A5A', '#8A5A5A', '#5A6A8A', '#9A8A5A', '#7A5A7A'][i % 6]});

const Helmet: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M -70 0 Q -70 -80 0 -84 Q 70 -80 70 0 Z" fill="#B8A060" stroke={INK} strokeWidth={6} /><path d="M -40 -84 Q 0 -150 40 -84 Z" fill="#C8302A" stroke={INK} strokeWidth={5} /></g>
);
const Cross: React.FC<{x: number; y: number; s?: number; dark?: boolean}> = ({x, y, s = 1, dark}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-16} y={-420} width={32} height={420} fill={dark ? '#1A1418' : '#6E4A30'} stroke={dark ? 'none' : INK} strokeWidth={5} /><rect x={-130} y={-340} width={260} height={30} fill={dark ? '#1A1418' : '#6E4A30'} stroke={dark ? 'none' : INK} strokeWidth={5} /></g>
);
const Hill: React.FC<{fill?: string}> = ({fill = '#8A7A6A'}) => <path d="M -3000 700 Q -600 520 0 380 Q 600 520 3000 700 L 3000 3000 L -3000 3000 Z" fill={fill} />;
const Crowd: React.FC<{t: number; shout?: number; y?: number}> = ({t, shout = 0, y = 760}) => (
  <g>{Array.from({length: 7}).map((_, i) => <Bean key={i} x={-660 + i * 220} y={y + (i % 2) * 30} s={0.85} look={TOWN(i)} t={t + i} arms={shout > 0.5 && (i + Math.floor(t * 4)) % 2 ? 'up' : 'none'} face={{eyes: shout > 0.5 ? 'half' : 'open', mouth: shout > 0.5 ? 'open' : 'flat', brow: shout > 0.5 ? -0.9 : 0, look: [0, -0.3]}} />)}</g>
);

/* 1 ------------------------------------------------------------------ bound and handed to Pilate */
const Morning: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: lerp(-80, 60, t / p.dur), y: 220, z: 1.2}} p={p}>
      {RDEFS}<Hall t={t} />
      <Bean x={420} y={700} s={1.05} flip look={PILATE} t={t} sit face={{eyes: 'half', mouth: 'flat', look: [-1, 0]}} />
      <Bean x={lerp(-600, -40, ko(t, 0, p.dur * 0.7))} y={720} s={1.0} look={JESUS} t={t} walk={t < p.dur * 0.7 ? 0.8 : 0} arms="down" face={{eyes: 'open', mouth: 'flat', look: [1, 0]}} />
      {[-260, -420].map((x, i) => <Bean key={i} x={lerp(x - 560, x, ko(t, 0, p.dur * 0.7))} y={720} s={0.95} look={PH(i)} t={t + i} walk={t < p.dur * 0.7 ? 0.8 : 0} face={{eyes: 'half', mouth: 'frown', brow: -0.8, look: [1, 0]}} />)}
    </Cam>
  );
};
/* 2 / 6 / 8 ---------------------------------------------------------- Pilate speaks */
const PilateBust: React.FC<SP> = (p) => {
  const {t} = p;
  return <Cam c={{x: 0, y: -20, z: lerp(1.95, 2.1, t / p.dur)}} p={p}>{RDEFS}<Hall t={t} /><Bust x={0} y={0} look={PILATE} t={t} face={{eyes: 'open', mouth: Math.sin(t * 12) > 0 && t < p.dur - 0.3 ? 'open' : 'flat', brow: -0.2, look: [1, 0]}} /></Cam>;
};
/* 3 ------------------------------------------------------------------ "You have said so." */
const Said: React.FC<SP> = (p) => {
  const {t} = p;
  return <Cam c={{x: 0, y: -20, z: lerp(2.0, 2.1, t / p.dur)}} p={p}>{RDEFS}<Hall t={t} /><Bust x={0} y={0} look={JESUS} t={t} face={{eyes: 'open', mouth: Math.sin(t * 10) > 0 && t < p.dur - 0.3 ? 'open' : 'flat', brow: 0.4, look: [-1, 0]}} /></Cam>;
};
/* 4 ------------------------------------------------------------------ accused; silent */
const Silent: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: 220, z: 1.25}} p={p}>
      {RDEFS}<Hall t={t} />
      {[-460, -300].map((x, i) => <Bean key={i} x={x} y={720} s={0.95} look={PH(i)} t={t + i} arms="point" face={{eyes: 'open', mouth: Math.sin(t * 14 + i) > 0 ? 'open' : 'frown', brow: -1, look: [1, 0]}} />)}
      <Bean x={0} y={720} s={1.05} look={JESUS} t={t} face={{eyes: 'half', mouth: 'flat', brow: 0.4, look: [0, 0.3]}} />
      <Bean x={420} y={700} s={1.05} flip sit look={PILATE} t={t} face={{eyes: t > p.dur * 0.7 ? 'wide' : 'half', mouth: t > p.dur * 0.7 ? 'open' : 'flat', look: [-1, 0]}} />
    </Cam>
  );
};
/* 5 ------------------------------------------------------------------ the custom; Barabbas in prison */
const Custom: React.FC<SP> = (p) => {
  const {t} = p;
  const b = ko(t, p.w('barabbas', p.dur * 0.6) - 0.3, p.w('barabbas', p.dur * 0.6) + 0.5);
  return (
    <Cam c={{x: lerp(0, 300, b), y: 220, z: 1.25}} p={p}>
      {RDEFS}<Hall t={t} dark={0.3 * b} />
      <Bean x={-200} y={700} s={1.05} sit look={PILATE} t={t} face={{eyes: 'half', mouth: 'flat', look: [1, 0]}} />
      <g opacity={b}><rect x={260} y={380} width={460} height={420} fill="#2A2228" stroke={INK} strokeWidth={8} />{[300, 380, 460, 540, 620, 690].map((x) => <rect key={x} x={x} y={380} width={16} height={420} fill="#6A6A72" stroke={INK} strokeWidth={4} />)}<Bean x={490} y={790} s={0.95} sit look={BARAB} t={t} face={{eyes: 'half', mouth: 'frown', brow: -0.8, look: [-1, 0]}} /></g>
    </Cam>
  );
};
/* 7 / 9 -------------------------------------------------------------- the crowd shouts */
const Shout: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: Math.sin(t * 30) * 5, y: 240, z: 1.15}} p={p}>
      {RDEFS}<Sky dusk={0.3} /><rect x={-3000} y={330} width={6000} height={3000} fill="#B8A07A" />
      <Crowd t={t} shout={1} />
      {Array.from({length: 6}).map((_, i) => <text key={i} x={-560 + i * 230} y={420 - ((t * 120 + i * 40) % 120)} fontFamily="Fredoka" fontWeight={700} fontSize={70} fill="#E04A3A" stroke={INK} strokeWidth={7} paintOrder="stroke" textAnchor="middle" opacity={0.85}>!</text>)}
    </Cam>
  );
};
/* 10 ----------------------------------------------------------------- Barabbas freed; Jesus handed over */
const Handed: React.FC<SP> = (p) => {
  const {t} = p;
  const go = ko(t, 0.4, p.dur * 0.45);
  return (
    <Cam c={{x: 0, y: 220, z: 1.2}} p={p}>
      {RDEFS}<Hall t={t} dark={0.2} />
      <Bean x={lerp(-100, -900, go)} y={720} s={0.95} flip look={BARAB} t={t} walk={go < 1 ? 1.6 : 0} face={{eyes: 'wide', mouth: 'smile', look: [-1, 0]}} />
      <Bean x={120} y={720} s={1.05} look={JESUS} t={t} face={{eyes: 'half', mouth: 'flat', brow: 0.4, look: [0, 0.3]}} />
      {[340, 500].map((x, i) => <g key={i}><Bean x={x} y={720} s={0.95} flip look={SOLDIER(i)} t={t + i} arms="reach" face={{eyes: 'half', mouth: 'frown', brow: -0.8, look: [-1, 0]}} /><Helmet x={x} y={720 - 290 * 0.95} s={0.62} /></g>)}
      <Bean x={-420} y={700} s={1.0} sit look={PILATE} t={t} face={{eyes: 'closed', mouth: 'flat', look: [1, 0]}} />
    </Cam>
  );
};
/* 11 ----------------------------------------------------------------- purple robe, crown of thorns */
const Thorns: React.FC<SP> = (p) => {
  const {t} = p;
  const th = ko(t, p.w('thorns', p.dur * 0.45) - 0.3, p.w('thorns', p.dur * 0.45) + 0.4);
  return (
    <Cam c={{x: 0, y: -20, z: lerp(1.9, 2.05, t / p.dur)}} p={p}>
      {RDEFS}<Hall t={t} dark={0.3} />
      <Bust x={0} y={0} look={ROBE} t={t} face={{eyes: 'half', mouth: 'flat', brow: 0.6, look: [0, 0.4]}} />
      <g opacity={th} transform="translate(0 -78) scale(0.88)">{Array.from({length: 14}).map((_, i) => { const a = (i / 14) * Math.PI * 2; return <path key={i} d={`M ${Math.cos(a) * 150} ${Math.sin(a) * 30} l ${Math.cos(a) * 22} ${-14}`} stroke="#5A3A20" strokeWidth={6} strokeLinecap="round" />; })}<ellipse cx={0} cy={0} rx={150} ry={30} fill="none" stroke="#6E4A30" strokeWidth={14} /></g>
    </Cam>
  );
};
/* 12 ----------------------------------------------------------------- Simon carries the cross to Golgotha */
const Simon: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: lerp(-200, 200, t / p.dur), y: 220, z: 1.1}} p={p}>
      {RDEFS}<Sky dusk={0.35} /><Hill fill="#9A8A72" />
      <g transform={`translate(${-200 + t * 40} 700)`}>
        <g transform="rotate(-24 0 -160)"><Cross x={40} y={60} s={0.75} /></g>
        <Bean x={0} y={0} s={1.0} look={TOWN(3)} t={t} walk={1} arms="up" face={{eyes: 'open', mouth: 'frown', brow: -0.5, look: [1, -0.2]}} />
        <Bean x={240} y={0} s={1.0} look={ROBE} t={t + 1} walk={0.8} face={{eyes: 'half', mouth: 'flat', brow: 0.5, look: [1, 0.2]}} />
      </g>
      {[0, 1].map((i) => <g key={i}><Bean x={-260 - i * 170 + t * 40} y={720} s={0.9} look={SOLDIER(i + 2)} t={t + i} walk={1} face={{eyes: 'half', mouth: 'frown', look: [1, 0]}} /><Helmet x={-260 - i * 170 + t * 40} y={720 - 290 * 0.9} s={0.58} /></g>)}
    </Cam>
  );
};
/* 13 ----------------------------------------------------------------- crucified; "The King of the Jews" */
const CrossSc: React.FC<SP> = (p) => {
  const {t} = p;
  const kg = ko(t, p.w('king', p.dur * 0.75) - 0.2, p.w('king', p.dur * 0.75) + 0.6);
  return (
    <Cam c={{x: 0, y: lerp(100, 20, k(t, 0, p.dur)), z: lerp(1.0, 1.15, k(t, 0, p.dur))}} p={p}>
      {RDEFS}<Sky dusk={0.35} /><Hill fill="#8A7A6A" />
      <Cross x={-360} y={520} s={0.7} /><Cross x={360} y={520} s={0.7} /><Cross x={0} y={420} s={0.95} />
      <g transform="translate(0 420)"><Bean x={0} y={-60} s={0.62} look={JESUS} t={t} arms="up" face={{eyes: 'closed', mouth: 'flat', brow: 0.6, look: [0, 0.3]}} /></g>
      <g opacity={kg} transform="translate(0 -60)"><rect x={-150} y={-36} width={300} height={60} rx={6} fill="#F2E2B8" stroke={INK} strokeWidth={5} /><text x={0} y={8} fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#3A2A1A" textAnchor="middle">INRI</text></g>
    </Cam>
  );
};
/* 14 ----------------------------------------------------------------- darkness at noon */
const Dark: React.FC<SP> = (p) => {
  const {t} = p;
  const d = ko(t, 0.2, p.dur * 0.7);
  return (
    <Cam c={{x: 0, y: 60, z: 1.0}} p={p}>
      {RDEFS}<Sky dusk={0.35 + 0.6 * d} /><rect x={-3000} y={-3000} width={6000} height={6000} fill="#0E0C14" opacity={0.6 * d} />
      <circle cx={420} cy={-360} r={90} fill="#F4E8C8" opacity={1 - d} /><circle cx={420 - 180 * (1 - d)} cy={-360} r={92} fill="#1A1622" opacity={d} />
      <Hill fill="#2A2228" /><Cross x={-360} y={520} s={0.7} dark /><Cross x={360} y={520} s={0.7} dark /><Cross x={0} y={420} s={0.95} dark />
    </Cam>
  );
};
/* 15 ----------------------------------------------------------------- "Eloi, Eloi…" */
const Eloi: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: lerp(-40, 40, t / p.dur), z: lerp(1.3, 1.6, t / p.dur)}} p={p}>
      {RDEFS}<rect x={-3000} y={-3000} width={6000} height={6000} fill="#120F18" />
      <Glow x={0} y={-60} r={420} o={0.2} id="gWhite" />
      <Cross x={0} y={600} s={1.3} dark />
      <g transform="translate(0 600)"><Bean x={0} y={-90} s={0.85} look={JESUS} t={t} arms="up" dim={0.45} face={{eyes: t > p.dur * 0.5 ? 'open' : 'closed', mouth: Math.sin(t * 8) > 0.2 ? 'open' : 'flat', brow: -0.8, look: [0, -1]}} /></g>
    </Cam>
  );
};
/* 16 ----------------------------------------------------------------- the last breath; the curtain torn (BIG MOMENT) */
const Torn: React.FC<SP> = (p) => {
  const {t} = p;
  const ls = p.w('last', p.dur * 0.3), tn = p.w('torn', p.dur * 0.75);
  if (t < ls + 1.2) {
    const f = ko(t, ls - 0.2, ls + 1.0);
    return <Cam c={{x: 0, y: 40, z: 1.4}} p={p}>{RDEFS}<rect x={-3000} y={-3000} width={6000} height={6000} fill="#120F18" /><Cross x={0} y={600} s={1.3} dark /><g transform="translate(0 600)"><Bean x={0} y={-90} s={0.85} look={JESUS} t={t} arms="up" dim={0.45 + 0.4 * f} face={{eyes: 'closed', mouth: 'flat', brow: 0.4, look: [0, 0.6]}} /></g></Cam>;
  }
  const r = ko(t, tn - 0.25, tn + 0.9);
  const shake = Math.max(0, 1 - Math.abs(t - tn) / 0.8);
  const gap = r * 260;
  return (
    <Cam c={{x: Math.sin(t * 40) * 10 * shake, y: 80, z: 1.05}} p={p}>
      {RDEFS}<Hall t={t} dark={0.5} />
      <Glow x={0} y={200} r={200 + r * 900} o={r * 0.95} id="gWhite" />
      {Array.from({length: 9}).map((_, i) => <polygon key={i} points={`${-10 + i * 3},-800 ${10 + i * 3},-800 ${(i - 4) * 180 + 50},1100 ${(i - 4) * 180 - 50},1100`} fill="#FFF6D0" opacity={0.12 * r} />)}
      {[-1, 1].map((sd) => (
        <path key={sd} d={sd < 0
          ? `M -640 -700 L ${-gap * 0.15} -700 L ${-gap * (0.3 + 0.7 * Math.min(1, (t - tn + 0.25) * 1.6))} ${lerp(-700, 900, Math.min(1, Math.max(0, (t - tn + 0.25) * 1.4)))} L -640 900 Z`
          : `M 640 -700 L ${gap * 0.15} -700 L ${gap * (0.3 + 0.7 * Math.min(1, (t - tn + 0.25) * 1.6))} ${lerp(-700, 900, Math.min(1, Math.max(0, (t - tn + 0.25) * 1.4)))} L 640 900 Z`}
          fill="#6A1A3A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      ))}
      {[-1, 1].map((sd) => Array.from({length: 6}).map((_, i) => <line key={`${sd}${i}`} x1={sd * (100 + i * 90)} y1={-700} x2={sd * (100 + i * 90)} y2={900} stroke="#4A1028" strokeWidth={6} opacity={0.5} />))}
      <rect x={-700} y={-760} width={1400} height={70} fill="#C8A040" stroke={INK} strokeWidth={8} />
    </Cam>
  );
};
/* 17 ----------------------------------------------------------------- the centurion: "Surely this man was the Son of God!" */
const Son: React.FC<SP> = (p) => {
  const {t} = p;
  const off = ko(t, p.dur * 0.15, p.dur * 0.5);
  return (
    <Cam c={{x: 0, y: -20, z: lerp(1.95, 2.1, t / p.dur)}} p={p}>
      {RDEFS}<Sky dusk={0.5} /><Glow x={-200} y={-300} r={600} o={0.5} />
      <Bust x={0} y={0} look={CENT} t={t} face={{eyes: 'wide', mouth: Math.sin(t * 10) > 0 && t < p.dur - 0.4 ? 'open' : 'flat', brow: 0.4, look: [-0.4, -0.6]}} />
      <g transform={`translate(${off * 260} ${-130 + off * 380}) rotate(${off * 40})`}><Helmet x={0} y={-310} s={1.4} /></g>
    </Cam>
  );
};
/* 18 ----------------------------------------------------------------- Joseph lays him in the tomb; the stone */
const Tomb: React.FC<SP> = (p) => {
  const {t} = p;
  const st = p.w('stone', p.dur * 0.85);
  const roll = ko(t, st - 0.2, st + 1.4);
  return (
    <Cam c={{x: 0, y: 220, z: 1.2}} p={p}>
      {RDEFS}<Sky dusk={0.55} />
      <path d="M -900 760 Q -800 200 -200 160 Q 400 180 600 760 Z" fill="#9A8A7A" stroke={INK} strokeWidth={8} />
      <path d="M -260 760 L -260 480 Q -120 360 20 480 L 20 760 Z" fill="#1A1418" stroke={INK} strokeWidth={6} />
      <rect x={-3000} y={760} width={6000} height={3000} fill="#8A7A6A" />
      <g transform={`translate(${lerp(260, -120, roll)} 590) rotate(${-roll * 220})`}><circle cx={0} cy={0} r={175} fill="#B8A890" stroke={INK} strokeWidth={8} /><path d="M -80 -40 q 40 -30 80 0" stroke="#7A6A5A" strokeWidth={6} fill="none" /></g>
      <Bean x={420} y={780} s={0.95} flip look={{...TOWN(5), tunic: '#3A4A6A'}} t={t} arms="reach" face={{eyes: 'half', mouth: 'flat', brow: 0.4, look: [-1, 0]}} />
    </Cam>
  );
};
/* 19 ----------------------------------------------------------------- the women see where he was laid */
const Women: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: 220, z: 1.2}} p={p}>
      {RDEFS}<Sky dusk={0.7} />
      <path d="M -900 760 Q -800 200 -200 160 Q 400 180 600 760 Z" fill="#7A6A5E" stroke={INK} strokeWidth={8} />
      <circle cx={-120} cy={590} r={175} fill="#9A8A74" stroke={INK} strokeWidth={8} />
      <rect x={-3000} y={760} width={6000} height={3000} fill="#6A5A50" />
      <Bean x={200} y={790} s={0.95} flip look={MARY1} t={t} face={{eyes: 'half', mouth: 'flat', brow: 0.6, look: [-1, 0]}} />
      <Bean x={370} y={800} s={0.9} flip look={MARY2} t={t + 1} face={{eyes: 'closed', mouth: 'frown', brow: 0.6, look: [-1, 0]}} />
    </Cam>
  );
};
/* 20 ----------------------------------------------------------------- end card */
const End: React.FC<SP> = (p) => {
  const {t} = p;
  return (
    <Cam c={{x: 0, y: 0, z: 1}} p={p}>
      {RDEFS}<Sky dusk={0.8} />
      {Array.from({length: 24}).map((_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 1600} cy={-700 + rnd(i + 9) * 800} r={2 + rnd(i) * 3} fill="#FFFBEA" opacity={0.4 + 0.4 * Math.sin(t * 2 + i)} />)}
      <path d="M -3000 700 Q -600 520 0 440 Q 600 520 3000 700 L 3000 3000 L -3000 3000 Z" fill="#1A1418" />
      <Cross x={-260} y={560} s={0.5} dark /><Cross x={260} y={560} s={0.5} dark /><Cross x={0} y={480} s={0.65} dark />
      <Glow x={0} y={300} r={500} o={0.25 + 0.1 * Math.sin(t * 1.5)} id="gWhite" />
    </Cam>
  );
};

export const SCENES18: Record<string, React.FC<SP>> = {morning: Morning, king: PilateBust, said: Said, silent: Silent, custom: Custom, release: PilateBust, barabbas: Shout, what: PilateBust, crucify: Shout, handed: Handed, thorns: Thorns, simon: Simon, cross: CrossSc, dark: Dark, eloi: Eloi, torn: Torn, son: Son, tomb: Tomb, women: Women, end: End};
