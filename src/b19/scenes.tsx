import React from 'react';
import {interpolate} from 'remotion';
import {Character, Limbs, Look, Sign} from '../v7/char';
import {Cam, cl, e, pop} from '../v7/scenes3d';
import {Beam, Dove, Dune, Glow, Ground, Lights, Rock, Sky, STAND, Sun, VILL, std, walk} from '../b1/scenes';
import {Cross, Hill, Olive, Torch} from '../b2/scenes';

/** ln = local start of each spoken line in the scene, le = local ends */
export type PB = {t: number; dur: number; ln: number[]; le: number[]; wide: boolean};

const JESUS: Look = {skin: '#b07a52', shirt: '#f6efe0', shorts: '#f6efe0', robe: '#f6efe0', sash: '#c8a040', hair: '#3a2416', longHair: true, beard: true};
const RISEN: Look = {...JESUS, glow: 0.35};
const MARYM: Look = {skin: '#c48a5c', shirt: '#9c2a3a', shorts: '#9c2a3a', robe: '#9c2a3a', hair: '#2a1a10', longHair: false, veil: '#b8444f'};
const MARYJ: Look = {skin: '#a86f48', shirt: '#3d5a8a', shorts: '#3d5a8a', robe: '#3d5a8a', hair: '#1c120a', longHair: false, veil: '#e6dcc6'};
const SALOME: Look = {skin: '#b98258', shirt: '#8a6a3a', shorts: '#8a6a3a', robe: '#8a6a3a', hair: '#2a1a10', longHair: false, veil: '#d9b878'};
const WOMEN = [MARYM, MARYJ, SALOME];
const YOUNG: Look = {skin: '#d9a77c', shirt: '#ffffff', shorts: '#ffffff', robe: '#ffffff', hair: '#5a3a20', glow: 0.55};
const DISC: Look[] = [
  {skin: '#a86f48', shirt: '#6b8f71', shorts: '#6b8f71', robe: '#6b8f71', hair: '#20140c', beard: true},
  {skin: '#c48a5c', shirt: '#b5653a', shorts: '#b5653a', robe: '#b5653a', hair: '#2a1a10', beard: true},
  {skin: '#8d5a3b', shirt: '#4d6a8f', shorts: '#4d6a8f', robe: '#4d6a8f', hair: '#140c08'},
  {skin: '#b98258', shirt: '#7a5a3a', shorts: '#7a5a3a', robe: '#7a5a3a', hair: '#2a1a10', beard: true},
  {skin: '#9a6440', shirt: '#8a8a7a', shorts: '#8a8a7a', robe: '#8a8a7a', hair: '#140c08', beard: true},
  {skin: '#a86f48', shirt: '#6e3a5a', shorts: '#6e3a5a', robe: '#6e3a5a', hair: '#1c120a'},
];
const PETER: Look = {...DISC[0], hair: '#8a8478', beard: true};
const HOLD: Limbs = {armL: -0.9, armR: -0.9, armOutL: 0.35, armOutR: -0.35, elbowL: -1.1, elbowR: -1.1};
const SHOCK: Limbs = {armL: -1.9, armR: -1.9, armOutL: -0.3, armOutR: 0.3, elbowL: -0.6, elbowR: -0.6, lean: -0.1};
const BrightCloud: React.FC<{p: [number, number, number]; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    {[[-1, 0, 0, 1], [0, 0.35, 0, 1.3], [1.1, 0, 0, 1], [0.3, -0.1, 0.4, 0.9]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]}><sphereGeometry args={[r, 20, 14]} /><meshStandardMaterial color="#ffffff" emissive="#fff6e8" emissiveIntensity={0.7} roughness={1} /></mesh>
    ))}
  </group>
);
const run = (t: number): Limbs => ({...walk(t, 2.2, 0.75), lean: 0.15});

/** pop-in sign that also leaves */
const Kick: React.FC<{lines: string[]; sub?: string; at: number; until?: number; t: number; p: [number, number, number]; w?: number; h?: number; dark?: boolean; gold?: boolean}> = ({lines, sub, at, until = 999, t, p, w = 2.4, h = 0.8, dark, gold}) => {
  if (t < at - 0.05 || t > until + 0.35) return null;
  const k = pop(t, at) * (1 - e(t, until, until + 0.3));
  return <group scale={Math.max(0.001, k)} position={p}><Sign lines={lines} sub={sub} w={w} h={h} bg={dark ? '#17121c' : gold ? '#fff4d6' : '#f4ead5'} fg={dark ? '#FFD23F' : gold ? '#9a6a10' : '#7a2a14'} /></group>;
};

/** spice jar */
const Jar: React.FC<{p: [number, number, number]; c?: string}> = ({p, c = '#c98a4a'}) => (
  <group position={p}>
    <mesh><cylinderGeometry args={[0.07, 0.09, 0.2, 12]} />{std(c, 0.5)}</mesh>
    <mesh position={[0, 0.12, 0]}><cylinderGeometry args={[0.04, 0.05, 0.06, 10]} />{std('#8a5a2a', 0.6)}</mesh>
  </group>
);

/** garden tomb cut in the rock; origin = door centre at ground. open 0..1 = stone rolled aside */
const Tomb: React.FC<{open: number; light?: number}> = ({open, light = 0}) => (
  <group>
    <mesh position={[0, 1.3, -1.4]} scale={[3.4, 2.3, 1.8]} castShadow receiveShadow><sphereGeometry args={[1, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />{std('#9a8a76', 1)}</mesh>
    <mesh position={[0, 0, -1.4]} scale={[3.4, 1.3, 1.8]} receiveShadow><cylinderGeometry args={[1, 1, 2.6, 28]} />{std('#9a8a76', 1)}</mesh>
    {/* the doorway */}
    <mesh position={[0, 0.85, 0.42]}><circleGeometry args={[0.75, 32]} /><meshBasicMaterial color={light > 0 ? '#2a2018' : '#120c08'} /></mesh>
    {light > 0 ? <><Glow p={[0, 0.85, 0.3]} r={0.7 + light * 0.4} c="#fff2c0" o={0.45 * light} /><Beam p={[0, 0.0, 0.9]} h={2} r={0.6} o={0.12 * light} /></> : null}
    {/* the great round stone, rolled to the side */}
    <group position={[open * 1.9, 0.95, 0.55]} rotation={[0, 0, -open * 2.6]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[0.95, 0.95, 0.28, 32]} />{std('#7d746a', 0.95)}</mesh>
      <mesh position={[0, 0, 0.15]}><ringGeometry args={[0.6, 0.66, 32]} />{std('#6a6258')}</mesh>
    </group>
    <mesh position={[0, 0.02, 0.8]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[4.6, 0.5]} />{std('#8a7a66')}</mesh>
  </group>
);
const GardenSet: React.FC<{dawn?: number}> = ({dawn = 1}) => (
  <>
    <Ground c="#6f8a4a" />
    {[[-3.6, 0, -2.6, 1.1], [3.8, 0, -2.2, 1.2], [-5.4, 0, -6, 1.4], [5.6, 0, -7, 1.5], [-1.5, 0, -9, 1.3]].map(([x, y, z, s], i) => <Olive key={i} p={[x, y, z]} s={s} c="#5f7a4e" />)}
    {Array.from({length: 14}).map((_, i) => <mesh key={i} position={[-4 + i * 0.62, 0.12, 2.2 + (i % 3) * 0.2]}><sphereGeometry args={[0.07, 8, 6]} /><meshStandardMaterial color={['#f2e2a0', '#f0b0b8', '#ffffff'][i % 3]} emissive="#ffe0a0" emissiveIntensity={0.15 * dawn} /></mesh>)}
  </>
);

/* 1 ── Sabbath over; three women with spices walk to the tomb at sunrise */
const Dawn: React.FC<PB> = ({t, ln, wide}) => {
  const sun = e(t, 0, 13);
  const walkK = interpolate(t, [ln[1] - 1, 14], [0, 1], cl);
  return (
    <>
      <Sky bg={sun < 0.5 ? '#5a4a78' : '#f2b98a'} fog={sun < 0.5 ? '#6a5a80' : '#f2c49a'} near={10} far={42} />
      <Lights key1="#ffc48a" amb={0.45 + sun * 0.25} ambC="#ffd6c0" sun={[-6, 2 + sun * 4, -4]} fill="#a8a0ff" />
      <GardenSet dawn={sun} />
      <Sun p={[-6, -1 + sun * 5, -30]} r={2.6} c="#ffe2a8" />
      {/* the market stall at the start (buying spices) */}
      <group position={[-3.2, 0, -0.6]}>
        <mesh position={[0, 0.5, 0]} castShadow><boxGeometry args={[1.6, 1, 0.6]} />{std('#8a5a32')}</mesh>
        <mesh position={[0, 1.7, 0]}><boxGeometry args={[1.9, 0.05, 1]} />{std('#d9b878')}</mesh>
        {[-0.5, -0.1, 0.3, 0.6].map((x, i) => <Jar key={x} p={[x, 1.1, 0]} c={['#c98a4a', '#b5653a', '#d9b878', '#9a6a3a'][i]} />)}
      </group>
      {WOMEN.map((w, i) => {
        const x = interpolate(walkK, [0, 1], [-1.6 + i * 0.75, 2.6 + i * 0.75]);
        return (
          <group key={i}>
            <Character look={w} expr={t < ln[1] ? 'neutral' : 'tired'} limbs={walkK > 0 && walkK < 1 ? {...walk(t + i * 0.3, 0.9, 0.3), armL: -0.9, elbowL: -1.1} : {...HOLD, headTilt: 0.15}} t={t + i} position={[x, 0, 0.2 + (i % 2) * 0.5]} rotY={walkK > 0 ? Math.PI / 2 - 0.2 : -0.5} />
            <Jar p={[x + (walkK > 0 ? 0.32 : 0.1), 0.95, 0.42 + (i % 2) * 0.5]} c={['#c98a4a', '#b5653a', '#d9b878'][i]} />
          </group>
        );
      })}
      {/* hook: title card for the first seconds */}
      <Kick lines={['EPISOD 19', 'YEH MEH MOKAT IDIP!']} sub="HE IS RISEN! · MARK 16" at={0.25} until={4.2} t={t} p={wide ? [-0.4, 2.9, -0.6] : [-1.0, 2.75, -1.2]} w={2.5} h={1.3} dark />
      <Kick lines={['ONU MINGU']} sub="SIPAGI · SUNDAY MORNING" at={ln[1] + 0.6} t={t} p={wide ? [2.6, 2.9, -1.4] : [0.6, 2.75, -1.4]} w={2.2} h={0.85} />
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [-0.6, 1.9, 6.2], look: [-1.0, 1.5, 0]}, {t: ln[1] - 0.6, pos: [-1.2, 1.6, 5.0], look: [-1.2, 1.2, 0]}, {t: 14, pos: [1.6, 1.8, 6.4], look: [2.6, 1.2, 0]}]} />
    </>
  );
};

/* 2 ── "Who will roll the stone away?" — they look up: it has been rolled away */
const Stone: React.FC<PB> = ({t, ln, wide}) => {
  const look = e(t, ln[1] + 0.2, ln[1] + 1.2);
  return (
    <>
      <Sky bg="#f5c79a" fog="#f2caa0" near={10} far={42} />
      <Lights key1="#ffd6a0" amb={0.6} ambC="#ffe0c8" sun={[-5, 5, 4]} />
      <GardenSet />
      <Sun p={[-6, 4.5, -30]} r={2.6} c="#fff0c8" />
      <group position={[0, 0, -2.2]}><Tomb open={1} light={look} /></group>
      {WOMEN.map((w, i) => (
        <Character key={i} look={w} expr={look > 0.5 ? 'shock' : 'tired'} limbs={look > 0.5 ? {...SHOCK, headTilt: -0.15} : t < ln[0] + 3.6 ? {...walk(t + i, 0.8, 0.25), armL: -0.9, elbowL: -1.1, headTilt: 0.25} : {...HOLD, headTilt: 0.3 - look * 0.4}} t={t + i} position={[-2.6 + i * 0.75, 0, interpolate(t, [0, ln[0] + 3.6], [3.4, 1.9], cl) + (i % 2) * 0.35]} rotY={Math.PI - 0.55 + (i - 1) * 0.15} />
      ))}
      <Kick lines={['OSI DE RIE KADI', 'BATUH?']} at={ln[0] + 1.3} until={ln[1]} t={t} p={wide ? [-2.7, 3.0, -1] : [-2.2, 2.85, 0.6]} w={2.0} h={0.95} dark />
      <Kick lines={['BATUH MEH TIKADI']} sub="THE STONE IS ROLLED AWAY" at={ln[1] + 2.6} t={t} p={wide ? [2.7, 3.0, -1] : [-0.4, 3.05, -0.8]} w={2.3} h={0.9} />
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [1.4, 1.7, 6.4], look: [-1.9, 1.3, 2.4]}, {t: ln[1], pos: [1.2, 1.6, 6.0], look: [-1.9, 1.4, 2.1]}, {t: ln[1] + 1.4, pos: [1.6, 1.8, 6.6], look: [-0.4, 1.3, -0.4]}, {t: 10.5, pos: [1.8, 2.0, 7.6], look: [-0.4, 1.4, -0.6]}]} />
    </>
  );
};

/* 3 ── inside: the young man in white, "He is not here. He has risen!" — see the place; go tell Peter */
const Angel: React.FC<PB> = ({t, ln, le, wide}) => {
  const risen = ln[1] + 6.2; // "Yeh meh mokat idip bauh!" — last phrase of line 6
  const burst = e(t, risen, risen + 0.9);
  const place = t > ln[2] - 0.2 && t < ln[2] + 3.4;
  return (
    <>
      <Sky bg="#2a2018" fog="#2a2018" near={6} far={20} />
      <ambientLight intensity={0.45 + burst * 0.2} color="#ffd8b0" />
      <pointLight position={[0.9, 1.6, -0.2]} intensity={6 + burst * 10} distance={9} color="#fff2d0" />
      <pointLight position={[0, 2.5, 4]} intensity={4} distance={10} color="#ffc890" />
      {/* cave walls */}
      <mesh position={[0, 1.6, 0.4]} scale={[5.4, 3.4, 7.0]}><sphereGeometry args={[1, 30, 18]} /><meshStandardMaterial color="#6a5a48" roughness={1} side={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow><planeGeometry args={[16, 18]} />{std('#5a4c3c')}</mesh>
      {/* the stone bench where he lay: empty, the linen left behind */}
      <mesh position={[-1.4, 0.4, -1.4]} castShadow receiveShadow><boxGeometry args={[2.2, 0.8, 1.0]} />{std('#8a7a66')}</mesh>
      <mesh position={[-1.7, 0.86, -1.4]} castShadow><boxGeometry args={[1.0, 0.12, 0.6]} /><meshStandardMaterial color="#f4ecdc" roughness={0.9} /></mesh>
      <mesh position={[-0.6, 0.88, -1.35]} rotation={[0, 0.3, 0]} castShadow><boxGeometry args={[0.4, 0.14, 0.4]} /><meshStandardMaterial color="#f4ecdc" roughness={0.9} /></mesh>
      {place ? <Glow p={[-1.4, 1.0, -1.4]} r={0.9} c="#fff2c0" o={0.25} /> : null}
      {/* the young man in white, sitting on the right */}
      <mesh position={[1.4, 0.3, -0.9]} castShadow><boxGeometry args={[0.9, 0.6, 0.8]} />{std('#8a7a66')}</mesh>
      <Character look={YOUNG} expr={t > ln[1] - 0.3 ? 'happy' : 'neutral'} limbs={t > ln[2] - 0.2 && t < ln[2] + 3.4 ? {armL: 0.05, armR: -1.5, armOutR: 1.0, elbowR: -0.1, legL: 0, legR: 0, headTurn: 0.5} : t > risen - 0.2 && t < risen + 2.4 ? {armL: -2.4, armR: -2.4, armOutL: -0.4, armOutR: 0.4, legL: 0, legR: 0} : {...STAND, legL: 0, legR: 0}} t={t} position={[1.4, 0.05, -0.75]} rotY={-0.45} />
      <Glow p={[1.4, 1.6, -0.75]} r={0.75 + burst * 0.5} c="#fff6d8" o={0.14 + burst * 0.12} />
      {/* the women, alarmed */}
      {WOMEN.map((w, i) => (
        <Character key={i} look={w} expr={t < ln[1] ? 'scared' : t < risen ? 'shock' : 'happy'} limbs={t < ln[1] ? {...SHOCK, armL: -1.4, armR: -1.4} : t < risen ? HOLD : {...HOLD, armL: -1.5, armR: -1.5, headTilt: -0.2}} t={t + i} position={[-1.9 + i * 0.55, 0, 0.5 + i * 0.45]} rotY={Math.PI / 2 + 0.25} scale={0.95} />
      ))}
      <Kick lines={['JUBAH MOPU']} sub="A YOUNG MAN IN WHITE" at={ln[0] + 3.4} until={ln[1] - 0.2} t={t} p={wide ? [2.6, 2.6, -1.6] : [0.6, 2.55, -1.6]} w={2.2} h={0.85} gold />
      <Kick lines={['MA TORU']} at={ln[1] + 0.2} until={risen - 0.3} t={t} p={wide ? [2.6, 2.6, -1.6] : [1.3, 2.65, -2.2]} w={1.8} h={0.6} gold />
      <Kick lines={['YEH MEH MOKAT', 'IDIP BAUH!']} sub="HE HAS RISEN!" at={risen + 0.2} until={ln[2] - 0.3} t={t} p={wide ? [0, 2.7, -1.4] : [0.5, 2.8, -2.2]} w={2.3} h={1.2} dark />
      <Kick lines={['GALILEE']} sub="TANEN TUDU PETER" at={ln[2] + 6.4} t={t} p={wide ? [2.6, 2.6, -1.6] : [0.4, 2.6, -1.6]} w={2.0} h={0.85} />
      <Cam t={t} wide={wide} keys={[
        {t: 0, pos: [-0.6, 1.6, 5.4], look: [-1.0, 1.2, 0.6]},
        {t: ln[0] + 3.0, pos: [0.2, 1.5, 4.4], look: [1.0, 1.2, -0.6]},
        {t: ln[1] + 2.0, pos: [0.6, 1.5, 3.4], look: [1.3, 1.4, -0.7]},
        {t: risen, pos: [1.8, 1.7, 4.6], look: [0.6, 1.5, -0.4]},
        {t: ln[2] - 0.3, pos: [1.6, 1.7, 4.2], look: [0.6, 1.6, -0.4]},
        {t: ln[2] + 0.4, pos: [0.6, 2.6, 2.0], look: [-1.4, 0.8, -1.4]},
        {t: ln[2] + 3.4, pos: [0.8, 2.4, 2.6], look: [-1.0, 0.9, -1.2]},
        {t: ln[2] + 5.6, pos: [-0.2, 1.6, 5.4], look: [0.0, 1.3, -0.2]},
        {t: 30, pos: [-0.4, 1.6, 5.8], look: [0.0, 1.3, -0.2]},
      ]} />
    </>
  );
};

/* 4 ── trembling and amazed, they run */
const Run: React.FC<PB> = ({t, wide}) => {
  const shake = Math.sin(t * 38) * 0.02;
  return (
    <>
      <Sky bg="#f5c79a" fog="#f2caa0" near={10} far={45} />
      <Lights key1="#ffd6a0" amb={0.6} ambC="#ffe0c8" sun={[-5, 6, 4]} />
      <GardenSet />
      <Sun p={[-6, 5, -30]} r={2.6} c="#fff0c8" />
      <group position={[-3.6, 0, -4]} rotation={[0, 0.5, 0]}><Tomb open={1} light={1} /></group>
      {WOMEN.map((w, i) => <Character key={i} look={w} expr="shock" limbs={run(t + i * 0.2)} t={t + i} position={[interpolate(t, [0, 6], [-2.2 - i * 0.7, 4 - i * 0.7]) + shake, 0, 0.6 + (i % 2) * 0.6]} rotY={Math.PI / 2 - 0.15} />)}
      <Kick lines={['TIRAJAK BUU!']} sub="TREMBLING · AMAZED" at={1.4} t={t} p={wide ? [2.6, 2.9, -1.5] : [0.4, 2.8, -1.5]} w={2.2} h={0.85} dark />
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [-0.6, 1.4, 6.0], look: [-1.2, 1.2, 0.6]}, {t: 5.6, pos: [1.6, 1.6, 6.4], look: [2.4, 1.1, 0.6]}]} />
    </>
  );
};

/* 5 ── Jesus appears to Mary Magdalene; she tells the mourners; they don't believe */
const Mary: React.FC<PB> = ({t, ln, wide}) => {
  const tell = ln[0] + 3.6;
  const appear = e(t, 0.4, 1.6);
  const inside = t > tell;
  return (
    <>
      {!inside ? (
        <>
          <Sky bg="#f5d0a0" fog="#f5d4a8" near={10} far={45} />
          <Lights key1="#ffe0b0" amb={0.65} ambC="#ffe8d0" sun={[-4, 6, 4]} />
          <GardenSet />
          <Sun p={[-6, 6, -30]} r={2.6} c="#fff4d0" />
          <Character look={RISEN} expr="happy" limbs={{armL: -0.6, armR: -0.6, armOutL: 0.5, armOutR: -0.5, elbowL: -0.3, elbowR: -0.3}} t={t} position={[0.8, 0, 0]} rotY={-0.6} scale={0.999} />
          <Glow p={[0.8, 1.3, 0]} r={1.3 * appear} c="#fff3c8" o={0.35} />
          <Character look={MARYM} expr={appear > 0.6 ? 'happy' : 'tired'} limbs={appear > 0.6 ? {armL: -1.7, armR: -1.7, armOutL: 0.3, armOutR: -0.3, elbowL: -0.3, elbowR: -0.3} : {...HOLD, headTilt: 0.35}} t={t} position={[-0.6, 0, 0.6]} rotY={0.9} />
          <Kick lines={['MARY MAGDALENE']} sub="DE KASEN · FIRST" at={1.6} t={t} p={wide ? [-2.4, 2.8, -1.4] : [0.1, 2.95, -2.6]} w={2.3} h={0.8} />
          <Cam t={t} wide={wide} keys={[{t: 0, pos: [-1.6, 1.6, 5.8], look: [0.1, 1.3, 0.2]}, {t: tell, pos: [-0.8, 1.6, 4.6], look: [0.1, 1.4, 0.2]}]} />
        </>
      ) : (
        <>
          <Sky bg="#3a2c24" fog="#3a2c24" near={6} far={22} />
          <ambientLight intensity={0.55} color="#ffd2a8" />
          <Torch t={t} p={[-2.2, 2.2, -1.6]} pole={false} />
          <Torch t={t} p={[2.2, 2.2, -1.6]} ph={2} pole={false} />
          <Ground c="#5a4a3c" />
          <mesh position={[0, 2, -2.4]}><boxGeometry args={[9, 4, 0.2]} />{std('#7a6450')}</mesh>
          {DISC.map((d, i) => {
            const nope = t > ln[0] + 7.0;
            return <Character key={i} look={i === 0 ? PETER : d} expr={nope ? 'neutral' : 'tired'} limbs={nope ? {...STAND, headTurn: Math.sin(t * 7 + i) * 0.35, armL: -0.6, armR: -0.6, armOutL: 0.4, armOutR: -0.4, elbowL: -1.2, elbowR: -1.2} : {armL: -1.4, armR: -1.4, armOutL: 0.4, armOutR: -0.4, elbowL: -1.6, elbowR: -1.6, lean: 0.25, headTilt: 0.45}} t={t + i} position={[-2.2 + (i % 3) * 1.1 + (i >= 3 ? 0.5 : 0), 0, -0.9 + (i >= 3 ? 0.9 : 0)]} rotY={0.2 - (i % 3) * 0.2 + (i >= 3 ? 0.4 : 0)} scale={0.95} />;
          })}
          <Character look={MARYM} expr="happy" limbs={{armL: -1.6, armR: -1.2, armOutL: 0.6, armOutR: -0.6, elbowL: -0.2, elbowR: -0.2}} t={t} position={[1.8, 0, 0.9]} rotY={-1.2} />
          <Kick lines={['DOI BISAYA']} sub="THEY DID NOT BELIEVE" at={ln[0] + 7.2} t={t} p={wide ? [2.6, 2.7, -1.6] : [0, 2.7, -1.6]} w={2.1} h={0.85} dark />
          <Cam t={t} wide={wide} keys={[{t: tell, pos: [1.2, 1.7, 5.4], look: [0, 1.1, -0.2]}, {t: 10, pos: [0.2, 1.8, 6.0], look: [0, 1.1, -0.3]}]} />
        </>
      )}
    </>
  );
};

/* 6 ── Jesus appears to the eleven at the table: go into all the world; believe and be baptised */
const Eleven: React.FC<PB> = ({t, ln, le, wide}) => {
  const appear = e(t, ln[0] + 2.6, ln[0] + 3.8);
  const world = t > ln[1] + 1.6 && t < le[1] + 0.6;
  const water = t > ln[2] + 0.4;
  return (
    <>
      <Sky bg="#3a2c24" fog="#3a2c24" near={7} far={24} />
      <ambientLight intensity={0.5 + appear * 0.15} color="#ffd2a8" />
      <pointLight position={[0, 3, 1]} intensity={8} distance={10} color="#ffc890" />
      <Ground c="#5a4a3c" />
      <mesh position={[0, 2, -2.6]}><boxGeometry args={[10, 4, 0.2]} />{std('#7a6450')}</mesh>
      {/* the table, bread and cups */}
      <mesh position={[0, 0.72, -0.6]} castShadow receiveShadow><boxGeometry args={[4.4, 0.1, 1.0]} />{std('#6a4428')}</mesh>
      {[-1.9, 1.9].map((x) => <mesh key={x} position={[x, 0.36, -0.6]}><boxGeometry args={[0.12, 0.72, 0.8]} />{std('#5a3a20')}</mesh>)}
      {[-1.4, -0.5, 0.4, 1.3].map((x, i) => <mesh key={x} position={[x, 0.84, -0.55]} scale={[0.22, 0.1, 0.15]}><sphereGeometry args={[1, 12, 8]} />{std(i % 2 ? '#c98a43' : '#b8783a', 0.7)}</mesh>)}
      {[-1.0, 0, 0.9].map((x) => <mesh key={x} position={[x, 0.85, -0.35]}><cylinderGeometry args={[0.05, 0.04, 0.14, 10]} />{std('#8a8a8a', 0.4)}</mesh>)}
      {/* eleven around the table */}
      {Array.from({length: 11}).map((_, i) => {
        const back = i < 7, left = i === 7 || i === 8;
        const x = back ? -2.4 + i * 0.8 : left ? -2.65 : 2.65, z = back ? -1.35 : -0.9 + (i % 2) * 0.75;
        const lk = i === 0 ? PETER : DISC[i % DISC.length];
        return <Character key={i} look={lk} expr={appear > 0.5 ? (t > ln[1] ? 'happy' : 'shock') : 'neutral'} limbs={appear > 0.5 && t < ln[1] ? {...SHOCK, armL: -1.5, armR: -1.5} : {...STAND, armL: -0.9, armR: -0.9, elbowL: -0.6, elbowR: -0.6}} t={t + i} position={[x, 0, z]} rotY={back ? 0.35 * appear : left ? Math.PI / 2 : -Math.PI / 2} scale={0.88} />;
      })}
      {/* Jesus appears at the head of the room */}
      {appear > 0 ? <>
        <Character look={RISEN} expr="happy" limbs={world ? {armL: -1.7, armR: -1.7, armOutL: -0.9, armOutR: 0.9, elbowL: -0.1, elbowR: -0.1} : {armL: -0.6, armR: -0.6, armOutL: 0.5, armOutR: -0.5}} t={t} position={[1.1, 0, 1.3]} rotY={-0.5} scale={appear} />
        <Glow p={[1.1, 1.3, 1.3]} r={0.95} c="#fff3c8" o={0.18 * appear} />
      </> : null}
      {/* the world */}
      {world ? (
        <group position={wide ? [-2.8, 2.6, -1.4] : [0, 2.65, -1.6]} scale={pop(t, ln[1] + 1.6)} rotation={[0.3, t * 0.6, 0]}>
          <mesh><sphereGeometry args={[0.55, 32, 24]} /><meshStandardMaterial color="#3a7ab8" roughness={0.6} emissive="#1a3a60" emissiveIntensity={0.4} /></mesh>
          {[[0.3, 0.2, 0.4], [-0.35, 0.1, 0.35], [0.1, -0.3, 0.45], [-0.2, 0.35, -0.4], [0.4, -0.1, -0.35]].map(([x, y, z], i) => <mesh key={i} position={[x, y, z]} scale={0.22}><sphereGeometry args={[1, 10, 8]} />{std('#6aa04a')}</mesh>)}
        </group>
      ) : null}
      <Kick lines={['SUO SUO DUNIA']} sub="GAH DE PAGUH · GOOD NEWS" at={ln[1] + 2.0} until={le[1] + 0.4} t={t} p={wide ? [2.4, 2.9, -1.6] : [0, 3.55, -1.6]} w={2.4} h={0.85} />
      {water ? <Kick lines={['BISAYA + BAPTISMA']} sub="= SRAMAT · SAVED" at={ln[2] + 0.6} t={t} p={wide ? [-2.4, 2.8, -1.6] : [0, 2.7, -1.6]} w={2.6} h={0.9} dark /> : null}
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [-0.4, 2.3, 6.4], look: [0, 1.1, -0.8]}, {t: ln[0] + 3.0, pos: [-0.8, 2.0, 6.0], look: [0.5, 1.2, 0.2]}, {t: ln[1], pos: [-0.6, 1.8, 5.0], look: [0.9, 1.4, 0.8]}, {t: ln[1] + 1.4, pos: [0, 2.3, 6.8], look: [0.3, 1.5, -0.2]}, {t: 15, pos: [0.2, 2.1, 6.2], look: [0.5, 1.3, 0.2]}]} />
    </>
  );
};

/* 7 ── taken up into heaven; seated at the right hand of God */
const Ascend: React.FC<PB> = ({t, ln, wide}) => {
  const up = e(t, ln[0] + 0.6, ln[0] + 4.2);
  return (
    <>
      <Sky bg="#9cc4ea" fog="#b8d4ee" near={14} far={60} />
      <Lights key1="#fff4d8" amb={0.7} ambC="#ffffff" sun={[2, 8, 3]} fill="#ffe0f0" />
      <Hill c="#7c9a52" />
      {Array.from({length: 6}).map((_, i) => <Character key={i} look={i === 0 ? PETER : DISC[i]} expr="shock" limbs={{...STAND, headTilt: -0.45 - up * 0.2, armL: i % 2 ? -0.4 : 0.05, armR: i % 2 ? 0.05 : -0.4}} t={t + i} position={[-2.2 + i * 0.88, 0.05 - Math.abs(i - 2.5) * 0.12, 1.8 + (i % 2) * 0.4]} rotY={Math.PI + (i - 2.5) * 0.12} scale={0.9} />)}
      <group position={[0, 0.3 + up * 5.6, 0]}>
        <Character look={RISEN} expr="happy" limbs={{armL: -0.8, armR: -0.8, armOutL: -0.8, armOutR: 0.8, elbowL: -0.1, elbowR: -0.1}} t={t} />
        <Glow p={[0, 1.2, 0]} r={1.5} c="#fff6d8" o={0.4} />
      </group>
      <Beam p={[0, 0, 0]} h={20} r={0.8} o={0.18} c="#fff6d8" />
      <pointLight position={[0, 6, 4]} intensity={14} distance={14} color="#fff8e8" />
      <BrightCloud p={[-2.2, 8.0, -1.0]} s={1.1} />
      <BrightCloud p={[2.3, 8.2, -1.2]} s={1.2} />
      {/* the throne of glory above */}
      <Glow p={[0, 9.6, -3]} r={2.4} c="#ffe8a0" o={0.5 * up} />
      <Kick lines={['KE SORGA']} sub="TONGAN TOUH TOPA SAMA" at={ln[0] + 2.6} t={t} p={wide ? [2.8, 4.4, -1] : [0, 8.9, -1.5]} w={2.4} h={0.85} gold />
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [0, 1.6, 8.6], look: [0, 1.8, 0]}, {t: ln[0] + 4.5, pos: [0, 1.0, 9.0], look: [0, 5.2, 0]}, {t: 6, pos: [0, 1.0, 9.2], look: [0, 5.6, 0]}]} />
    </>
  );
};

/* 8 ── they went out and preached everywhere; the Lord worked with them */
const Preach: React.FC<PB> = ({t, wide}) => {
  const towns: [number, number, string][] = [[-4.2, -3, '#e6cfa3'], [0, -5, '#d9b878'], [4.2, -3, '#e2c08e']];
  return (
    <>
      <Sky bg="#f2c48e" fog="#f2c99a" near={12} far={55} />
      <Lights key1="#ffe0b0" amb={0.65} ambC="#ffe8d0" sun={[4, 8, 3]} />
      <Ground c="#b89a6a" />
      <Sun p={[0, 8, -40]} r={2.6} c="#fff4d0" />
      {towns.map(([x, z, c], k) => (
        <group key={k} position={[x, 0, z]}>
          {Array.from({length: 5}).map((_, i) => <mesh key={i} position={[(i - 2) * 0.9, 0.5 + (i % 2) * 0.25, -1.2 - (i % 3) * 0.6]} castShadow><boxGeometry args={[0.8, 1 + (i % 2) * 0.5, 0.8]} />{std(c)}</mesh>)}
          {/* a disciple preaching, a small crowd listening */}
          <Character look={DISC[k * 2]} expr="happy" limbs={{armL: 0.05, armR: -1.6 - Math.sin(t * 3 + k) * 0.3, armOutR: 0.4}} t={t + k} position={[0, 0, 0.2]} rotY={0} />
          {[-0.9, -0.3, 0.3, 0.9].map((dx, i) => <Character key={i} look={VILL[(i + k) % VILL.length]} expr="happy" limbs={{...STAND, headTilt: -0.1}} t={t + i + k} position={[dx, 0, 1.4 + (i % 2) * 0.3]} rotY={Math.PI} scale={0.85} />)}
          <Glow p={[0, 1.5, 0.2]} r={0.9} c="#fff3c8" o={0.25 + Math.sin(t * 2 + k) * 0.08} />
        </group>
      ))}
      <Dove t={t} p={[Math.sin(t * 0.5) * 3, 4.2 + Math.sin(t) * 0.2, -1]} s={0.9} />
      <Kick lines={['KANG SUO TOPAT']} sub="EVERYWHERE · TOPA OGI DUOH NYAA" at={1.0} t={t} p={wide ? [0, 3.6, -1] : [0, 3.3, -3.6]} w={2.5} h={0.85} />
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [-3.8, 1.7, 3.2], look: [-4.1, 1.1, -2.6]}, {t: 3.2, pos: [0.2, 2.6, 6.4], look: [0, 1.4, -3.6]}, {t: 7, pos: [3.8, 1.7, 3.2], look: [4.1, 1.1, -2.6]}]} />
    </>
  );
};

/* 9 ── from the wilderness to the empty tomb: the whole story along one road */
const Story: React.FC<PB> = ({t, ln, wide}) => {
  const k = e(t, 0.2, 7.2);
  void ln;
  const stopT = [0, 1.9, 3.8, 5.7];
  const camX = interpolate(t, [0, 1.3, 1.9, 3.2, 3.8, 5.1, 5.7], [-12, -12, -4, -4, 4, 4, 12], {...cl});
  const stops: [number, string][] = [[-12, 'PADANG PASIR'], [-4, 'SALIP'], [4, 'KUBUR DO OSAN'], [12, 'ONAK TOMO TOPA']];
  return (
    <>
      <Sky bg={k < 0.5 ? '#f2c27f' : '#f5d6a8'} fog="#f2caa0" near={14} far={60} />
      <Lights key1="#ffe0a8" amb={0.6} sun={[3, 8, 4]} />
      <Ground c="#c9a874" />
      {/* desert */}
      <Dune p={[-14, 0, -4]} s={[4, 1.6, 2.4]} />
      <Dune p={[-10, 0, -5]} s={[3, 1.2, 2]} c="#dba768" />
      <Rock p={[-12.6, 0.2, 0.8]} s={0.45} />
      {/* the cross on a small rise */}
      <mesh position={[-4, -2.2, -2]}><sphereGeometry args={[3, 24, 12]} />{std('#a88a66')}</mesh>
      <group position={[-4, 0.4, -2]} scale={0.6}><Cross /></group>
      {/* the empty tomb */}
      <group position={[4, 0, -2.2]} scale={0.7}><Tomb open={1} light={1} /></group>
      {/* the risen Lord at the end of the road */}
      <Character look={RISEN} expr="happy" limbs={{armL: -0.6, armR: -0.6, armOutL: 0.6, armOutR: -0.6}} t={t} position={[12, 0, -0.6]} />
      <Glow p={[12, 1.3, -0.6]} r={1.4} c="#fff3c8" o={0.35} />
      <mesh position={[0, 0.01, 0.6]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[30, 0.9]} />{std('#d9bd8a')}</mesh>
      {stops.map(([x, label], i) => <Kick key={label} lines={[label]} at={stopT[i] + 0.25} t={t} p={[x, wide ? 2.6 : 2.75, -0.8]} w={label.length > 10 ? 2.2 : 1.8} h={0.55} dark={i === 3} />)}
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [camX, 1.7, 3.6], look: [camX, 1.35, -0.8]}, {t: 0.01, pos: [camX, 1.7, 3.6], look: [camX, 1.35, -0.8]}]} />
    </>
  );
};

/* 10 ── "and now, the story continues with you" — the Lord turns to the viewer */
const You: React.FC<PB> = ({t, wide}) => {
  const turn = e(t, 0.3, 1.6);
  const reach = e(t, 1.8, 3.2);
  return (
    <>
      <Sky bg="#f2b98a" fog="#f2c49a" near={10} far={40} />
      <Lights key1="#ffd6a0" amb={0.65} ambC="#ffe8d0" sun={[-3, 5, 5]} />
      <GardenSet />
      <Sun p={[2, 4, -30]} r={2.8} c="#fff0c8" />
      <Character look={RISEN} expr="happy" limbs={{armL: 0.05, armR: -1.45 * reach, armOutR: 0.2 * reach, elbowR: -0.1}} t={t} position={[0, 0, 0]} rotY={(1 - turn) * 1.3} />
      <Glow p={[0, 1.3, 0]} r={1.3} c="#fff3c8" o={0.3} />
      <Kick lines={['SRITA ITIH', 'DUOH OTTE']} sub="THE STORY CONTINUES WITH YOU" at={0.9} t={t} p={wide ? [2.6, 2.7, -1.2] : [0, 2.95, -1.4]} w={2.5} h={1.15} dark />
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [1.6, 1.6, 5.4], look: [0, 1.4, 0]}, {t: 3.8, pos: [0, 1.55, 3.2], look: [0, 1.5, 0]}]} />
    </>
  );
};

/* 11 ── thank you for following; God bless you — everyone together at sunrise */
const Thanks: React.FC<PB> = ({t, ln, wide}) => {
  const wave = (i: number): Limbs => ({armL: 0.05, armR: -2.6 + Math.sin(t * 6 + i) * 0.35, armOutR: 0.5, elbowR: -0.2});
  return (
    <>
      <Sky bg="#f0a96a" fog="#f2b47a" near={10} far={50} />
      <Lights key1="#ffc88a" amb={0.65} sun={[0, 4, -6]} fill="#ffd0e8" />
      <GardenSet />
      <Sun p={[0, 3.6, -30]} r={3.4} c="#ffe8b8" />
      {Array.from({length: 9}).map((_, i) => <mesh key={i} position={[0, 3.6, -29]} rotation={[0, 0, (i / 9) * Math.PI * 2 + t * 0.08]}><planeGeometry args={[0.5, 40]} /><meshBasicMaterial color="#fff6d8" transparent opacity={0.13} fog={false} depthWrite={false} /></mesh>)}
      <group position={[-3.2, 0, -3.4]} scale={0.6}><Tomb open={1} light={1} /></group>
      <Character look={RISEN} expr="happy" limbs={{armL: -0.6, armR: -0.6, armOutL: -0.6, armOutR: 0.6}} t={t} position={[0, 0, -0.8]} />
      <Glow p={[0, 1.3, -0.8]} r={1.3} c="#fff3c8" o={0.3} />
      {[...WOMEN, PETER, DISC[1], DISC[2]].map((lk, i) => <Character key={i} look={lk} expr="happy" limbs={wave(i)} t={t + i} position={[[-2.4, -1.5, 1.5, 2.4, -3.2, 3.2][i], 0, [0.2, 0.6, 0.6, 0.2, -0.4, -0.4][i]]} rotY={[0.4, 0.2, -0.2, -0.4, 0.5, -0.5][i]} scale={0.9} />)}
      <group scale={pop(t, 0.4)} position={[0, wide ? 3.0 : 3.05, -0.4]}><Sign lines={['TRIMA KASIH']} sub="THANK YOU FOR FOLLOWING" w={2.6} h={0.9} bg="#17121c" fg="#FFD23F" /></group>
      {t > ln[0] + 3.4 ? <group scale={pop(t, ln[0] + 3.5)} position={[0, wide ? 2.25 : 2.3, -0.2]}><Sign lines={['TOPA OGI DUOH INGAN']} w={2.4} h={0.45} /></group> : null}
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [0, 2.0, 7.6], look: [0, 1.9, 0]}, {t: 8, pos: [0, 1.9, 6.6], look: [0, 1.9, 0]}]} />
    </>
  );
};

export const RISEN_SCENES: Record<string, React.FC<PB>> = {dawn: Dawn, stone: Stone, angel: Angel, run: Run, mary: Mary, eleven: Eleven, ascend: Ascend, preach: Preach, story: Story, you: You, thanks: Thanks};
export {Tomb, WOMEN, RISEN, MARYM};
