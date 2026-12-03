import React from 'react';
import {interpolate} from 'remotion';
import {Character, Limbs, Look, Sign} from '../v7/char';
import {Cam, cl, e, pop} from '../v7/scenes3d';
import {Beam, Cloud, Glow, Ground, Lights, Rock, Sky, STAND, Sun, VILL, std, walk} from '../b1/scenes';

/** ln = local start of each spoken line in the scene, le = local ends */
export type PB = {t: number; dur: number; ln: number[]; le: number[]; wide: boolean};

const JESUS: Look = {skin: '#b07a52', shirt: '#efe4cc', shorts: '#efe4cc', robe: '#efe4cc', sash: '#9c2a22', hair: '#3a2416', longHair: true, beard: true};
const BOUND: Look = {...JESUS, robe: '#d9ccb0', shirt: '#d9ccb0', sash: undefined};
const BEATEN: Look = {skin: '#a66f4a', shirt: '#a66f4a', shorts: '#e3d6ba', hair: '#3a2416', longHair: true, beard: true, marks: 1};
const MOCKED: Look = {...BEATEN, robe: '#5b2a6e', shirt: '#5b2a6e', crown: true};
const CRUCIFIED: Look = {...BEATEN, crown: true};
const SOLDIER: Look = {skin: '#c48a5c', shirt: '#9b2a22', shorts: '#9b2a22', robe: '#9b2a22', sash: '#c8a040', hair: '#20140c', helmet: '#b8913a'};
const SOLDIER2: Look = {...SOLDIER, skin: '#a86f48'};
const JUDAS: Look = {skin: '#a86f48', shirt: '#6e6a2e', shorts: '#6e6a2e', robe: '#6e6a2e', sash: '#3a2a18', hair: '#1c120a', beard: true};
const PILATE: Look = {skin: '#d9a77c', shirt: '#f4f0e6', shorts: '#f4f0e6', robe: '#f4f0e6', sash: '#6a2a8a', hair: '#5a5048'};
const THIEF: Look = {skin: '#9a6440', shirt: '#9a6440', shorts: '#8a7a60', hair: '#1a1210', beard: true};
const DISC: Look[] = [
  {skin: '#a86f48', shirt: '#6b8f71', shorts: '#6b8f71', robe: '#6b8f71', hair: '#20140c', beard: true},
  {skin: '#c48a5c', shirt: '#b5653a', shorts: '#b5653a', robe: '#b5653a', hair: '#2a1a10', beard: true},
  {skin: '#8d5a3b', shirt: '#4d6a8f', shorts: '#4d6a8f', robe: '#4d6a8f', hair: '#140c08'},
];
const CROWD: Look[] = [...VILL, ...DISC, {skin: '#b98258', shirt: '#7a5a3a', shorts: '#7a5a3a', robe: '#7a5a3a', hair: '#2a1a10', beard: true}, {skin: '#9a6440', shirt: '#8a8a7a', shorts: '#8a8a7a', robe: '#8a8a7a', hair: '#140c08'}];
/** arms straight out — the cross pose */
const SPREAD: Limbs = {armL: 0, armR: 0, armOutL: -1.42, armOutR: 1.42, elbowL: 0, elbowR: 0, legL: 0.05, legR: -0.05};

/* ── timing helpers the composition also uses (scene-local seconds) ── */
export const lashTimes = (ln: number[], le: number[]) => {
  const out: number[] = [];
  for (let x = ln[0] + 2.6; x < le[1] + 1.2; x += 1.05) out.push(x);
  return out;
};
export const hammerTimes = (ln: number[]) => [ln[0] + 2.4, ln[0] + 2.95, ln[0] + 3.5];
export const raiseAt = (ln: number[], le: number[]) => le[0] + 0.1;
export const lightningTimes = (ln: number[]) => [ln[0] + 1.0, ln[1] - 0.3, ln[3] + 0.2, ln[3] + 1.4];

/** pop-in sign that also leaves (so signs don't pile up) */
const Kick: React.FC<{lines: string[]; sub?: string; at: number; until?: number; t: number; p: [number, number, number]; w?: number; h?: number; dark?: boolean; red?: boolean}> = ({lines, sub, at, until = 999, t, p, w = 2.4, h = 0.8, dark, red}) => {
  if (t < at - 0.05 || t > until + 0.35) return null;
  const k = pop(t, at) * (1 - e(t, until, until + 0.3));
  return <group scale={Math.max(0.001, k)} position={p}><Sign lines={lines} sub={sub} w={w} h={h} bg={red ? '#2a0a0a' : dark ? '#17121c' : '#f4ead5'} fg={red ? '#ff4a3a' : dark ? '#FFD23F' : '#7a2a14'} /></group>;
};
const shakeV = (t: number, a: number) => (a > 0 ? [Math.sin(t * 53) * a, Math.sin(t * 41 + 1) * a * 0.6, 0] : [0, 0, 0]) as [number, number, number];

const Olive: React.FC<{p: [number, number, number]; s?: number; c?: string}> = ({p, s = 1, c = '#4f5f4a'}) => (
  <group position={p} scale={s}>
    <mesh position={[0, 0.8, 0]} rotation={[0, 0, 0.15]} castShadow><cylinderGeometry args={[0.1, 0.18, 1.6, 8]} />{std('#4a3a2e')}</mesh>
    {[[0, 1.9, 0, 0.9], [-0.6, 1.7, 0.2, 0.6], [0.6, 1.8, -0.2, 0.7], [0.1, 2.3, -0.1, 0.6]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow><sphereGeometry args={[r, 14, 10]} />{std(c)}</mesh>
    ))}
  </group>
);

/** wall torch / hand torch with flicker */
const Torch: React.FC<{t: number; p: [number, number, number]; ph?: number; pole?: boolean}> = ({t, p, ph = 0, pole = true}) => {
  const f = 1 + Math.sin(t * 23 + ph) * 0.12 + Math.sin(t * 37 + ph * 2) * 0.08;
  return (
    <group position={p}>
      {pole ? <mesh position={[0, -0.4, 0]}><cylinderGeometry args={[0.03, 0.03, 0.8, 6]} />{std('#3b2a1e')}</mesh> : null}
      <mesh position={[0, 0.12, 0]} scale={[1, f, 1]}><coneGeometry args={[0.09, 0.32, 10]} /><meshBasicMaterial color="#ffb347" /></mesh>
      <mesh position={[0, 0.08, 0]} scale={[1, f, 1]}><coneGeometry args={[0.05, 0.18, 10]} /><meshBasicMaterial color="#fff2b0" /></mesh>
      <Glow p={[0, 0.12, 0]} r={0.45 * f} c="#ff9a3a" o={0.35} />
      <pointLight position={[0, 0.2, 0]} intensity={2.2 * f} distance={6} color="#ffa050" />
    </group>
  );
};

/** the cross; origin at the foot of the post */
const Cross: React.FC<{h?: number; beamY?: number; c?: string; sign?: boolean}> = ({h = 4.4, beamY = 3.25, c = '#5a3c22', sign}) => (
  <group>
    <mesh position={[0, h / 2, -0.12]} castShadow receiveShadow><boxGeometry args={[0.26, h, 0.2]} />{std(c, 0.95)}</mesh>
    <mesh position={[0, beamY, -0.12]} castShadow receiveShadow><boxGeometry args={[2.3, 0.24, 0.2]} />{std(c, 0.95)}</mesh>
    <mesh position={[0, beamY - 1.24, 0.02]} castShadow><boxGeometry args={[0.36, 0.08, 0.3]} />{std(c, 0.95)}</mesh>
    {sign ? <Sign lines={['INRI']} w={0.62} h={0.26} bg="#efe4cc" fg="#2a1a10" position={[0, beamY + 0.55, 0]} /> : null}
  </group>
);
/** cross with a body on it */
const Crucified: React.FC<{t: number; look: Look; expr?: 'pain' | 'tired' | 'neutral' | 'yell'; head?: number; p?: [number, number, number]; s?: number; rotY?: number; sign?: boolean}> = ({t, look, expr = 'pain', head = 0.3, p = [0, 0, 0], s = 1, rotY = 0, sign}) => (
  <group position={p} scale={s} rotation={[0, rotY, 0]}>
    <Cross sign={sign} />
    <Character look={look} expr={expr} limbs={{...SPREAD, headTilt: head, bob: Math.sin(t * 1.3) * 0.01}} t={t} position={[0, 3.25 - 1.18, 0.02]} />
  </group>
);

/* 1 ── Gethsemane: "not my will, but yours" — sweat like drops of blood */
const Garden: React.FC<PB> = ({t, ln, wide}) => {
  const look = e(t, ln[1] - 0.2, ln[1] + 1.2);
  const drops = t > ln[2];
  return (
    <>
      <Sky bg="#141a33" fog="#1a2140" near={8} far={34} />
      <ambientLight intensity={0.5} color="#8c98e0" />
      <directionalLight position={[-3, 7, 2]} intensity={1.6} color="#c4ceff" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
      <Ground c="#2e3a2c" />
      <Sun p={[-6, 10, -28]} r={1.2} c="#e8ecff" />
      {Array.from({length: 50}).map((_, i) => <mesh key={i} position={[((i * 37) % 56) - 28, 6 + ((i * 13) % 12), -30]}><circleGeometry args={[0.05 + (i % 3) * 0.03, 6]} /><meshBasicMaterial color="#ffffff" fog={false} /></mesh>)}
      {[[-3.2, 0, -2.2, 1.2], [3.4, 0, -2.8, 1.3], [-5.5, 0, -6, 1.4], [5.8, 0, -7, 1.5], [0.8, 0, -7.5, 1.2], [-1.6, 0, -11, 1.3]].map(([x, y, z, s], i) => <Olive key={i} p={[x, y, z]} s={s} />)}
      {/* the rock he prays at */}
      <Rock p={[0, 0.2, 0.75]} s={0.55} c="#5d5866" r={0.4} />
      <spotLight position={[1.5, 6, 4]} angle={0.35} penumbra={0.7} intensity={40} color="#dfe4ff" />
      {/* he kneels (legs hidden behind the rock), hands clasped, face lifted */}
      <Character look={JESUS} expr={t > ln[1] + 2.5 ? 'pain' : 'tired'} limbs={{armL: -1.25, armR: -1.25, armOutL: 0.32, armOutR: -0.32, elbowL: -1.05, elbowR: -1.05, lean: 0.12, headTilt: 0.2 - look * 0.55}} t={t} position={[0, -0.3, 0.1]} />
      {drops ? [0, 1, 2].map((k) => { const ph = (t * 0.8 + k * 0.33) % 1; return <mesh key={k} position={[-0.25 + k * 0.25, 1.62 - ph * 0.6 - 0.42, 0.5]} scale={[0.6, 1, 0.6]}><sphereGeometry args={[0.035, 10, 10]} /><meshStandardMaterial color="#8a1414" transparent opacity={1 - ph} roughness={0.2} /></mesh>; }) : null}
      {/* the disciples asleep further back */}
      {DISC.map((d, i) => (
        <group key={i} position={[-2.6 + i * 1.1, 0.32, -3.6 - (i % 2) * 0.5]} rotation={[0, 0.4 * i, Math.PI / 2]}>
          <Character look={d} expr="tired" limbs={STAND} t={t + i} scale={0.85} />
        </group>
      ))}
      <Beam p={[0, 0, 0.2]} h={12} r={0.5} o={0.06 + 0.06 * look} c="#cfd8ff" />
      <Kick lines={['NOT MY WILL']} sub="BUT YOURS BE DONE" at={ln[1] + 3.6} until={ln[2] - 0.2} t={t} p={wide ? [2.6, 2.6, -1] : [0, 2.55, -1]} w={2.2} h={0.85} />
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [0, 3.2, 9], look: [0, 1.0, -1]}, {t: ln[1], pos: [0.9, 1.5, 5.2], look: [0, 1.2, 0.2]}, {t: ln[2], pos: [0.4, 1.4, 3.9], look: [0, 1.3, 0.2]}, {t: 15, pos: [-0.2, 1.4, 4.3], look: [0, 1.3, 0.2]}]} />
    </>
  );
};

/* 2 ── torches, soldiers, a kiss; everyone runs */
const Arrest: React.FC<PB> = ({t, ln, wide}) => {
  const arrive = e(t, 0, ln[1] - 0.4);
  const kiss = e(t, ln[1] - 0.3, ln[1] + 0.4) * (1 - e(t, ln[2] + 0.2, ln[2] + 0.9));
  const flee = e(t, ln[3] - 0.2, ln[3] + 2.6);
  return (
    <>
      <Sky bg="#141a33" fog="#1a2140" near={8} far={34} />
      <ambientLight intensity={0.6} color="#8c98e0" />
      <directionalLight position={[-3, 7, 4]} intensity={1.6} color="#c4ceff" castShadow />
      <Ground c="#2e3a2c" />
      {[[-3.4, 0, -2.6, 1.2], [3.6, 0, -3.2, 1.3], [-5.5, 0, -7, 1.4], [5.6, 0, -8, 1.5], [0, 0, -9, 1.3]].map(([x, y, z, s], i) => <Olive key={i} p={[x, y, z]} s={s} />)}
      <Character look={JESUS} expr={t > ln[2] ? 'tired' : 'neutral'} limbs={{...STAND, headTilt: 0.1}} t={t} position={[-0.6, 0, 0.4]} rotY={0.9} />
      <Character look={JUDAS} expr="neutral" limbs={kiss > 0.3 ? {armL: -1.1, armR: -1.1, armOutL: 0.4, armOutR: -0.4, elbowL: -0.6, elbowR: -0.6, lean: 0.12 * kiss} : walk(t, 1, 0.35 * (1 - arrive))} t={t} position={[interpolate(arrive, [0, 1], [4.5, 0.15]), 0, 0.4]} rotY={-Math.PI / 2 + 0.25} />
      {/* soldiers with torches come in behind him */}
      {[0, 1, 2, 3].map((i) => {
        const x = interpolate(arrive, [0, 1], [6 + i * 0.8, 1.2 + i * 0.75]);
        const z = -0.8 - (i % 2) * 0.9;
        return (
          <group key={i}>
            <Character look={i % 2 ? SOLDIER2 : SOLDIER} expr="determined" limbs={arrive < 1 ? {...walk(t + i, 1, 0.3), armR: -1.3, elbowR: -0.6} : {...STAND, armR: -1.3, elbowR: -0.6}} t={t + i} position={[x, 0, z]} rotY={-Math.PI / 2 + 0.2} />
            <Torch t={t} ph={i * 2} p={[x - 0.2, 1.75, z + 0.35]} />
          </group>
        );
      })}
      {/* the disciples behind Jesus — then they run */}
      {DISC.map((d, i) => (
        <Character key={i} look={d} expr={flee > 0 ? 'scared' : 'shock'} limbs={flee > 0 ? walk(t * 1.8 + i, 1.6, 0.6) : STAND} t={t + i} position={[-1.8 - i * 0.7 - flee * 7, 0, -0.6 + i * 0.5]} rotY={flee > 0 ? -Math.PI / 2 : Math.PI / 2 - 0.3} />
      ))}
      <Kick lines={['A KISS']} sub="BETRAYED BY A FRIEND" at={ln[1] + 0.5} until={ln[3] - 0.3} t={t} p={wide ? [-2.6, 3.0, -1.5] : [0, 2.9, -1.8]} w={2.2} h={0.85} dark />
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [-1.5, 2.0, 8.5], look: [1.2, 1.2, 0]}, {t: ln[1] - 0.4, pos: [0.4, 1.8, 5.6], look: [-0.2, 1.5, 0.2]}, {t: ln[2] + 2.4, pos: [-0.6, 1.8, 5.0], look: [-0.3, 1.5, 0.2]}, {t: ln[3] + 0.5, pos: [-0.5, 2.4, 8.5], look: [-1.8, 1.2, 0]}]} />
    </>
  );
};

/* 3 ── Pilate: "No fault in this man." — "Crucify him!" */
const Trial: React.FC<PB> = ({t, ln, le, wide}) => {
  const rage = t > ln[3] - 0.1;
  const pump = rage ? Math.abs(Math.sin(t * 6)) : 0;
  return (
    <>
      <Sky bg="#e6c08f" fog="#e6c08f" near={12} far={50} />
      <Lights key1="#ffd6a0" amb={0.55} sun={[4, 8, 4]} />
      <Ground c="#cdb08a" />
      {/* the palace: platform, steps, columns */}
      <mesh position={[0, 0.5, -1.2]} castShadow receiveShadow><boxGeometry args={[7, 1, 3]} />{std('#efe2c4')}</mesh>
      {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0.17 + i * 0.33 - 0.33, 0.45 + (2 - i) * 0.3]} receiveShadow><boxGeometry args={[3, 0.33, 0.3]} />{std('#e5d6b4')}</mesh>)}
      {[-3, -1.8, 1.8, 3].map((x) => <mesh key={x} position={[x, 2.9, -2.2]} castShadow><cylinderGeometry args={[0.22, 0.25, 3.8, 18]} />{std('#f4ead2')}</mesh>)}
      <mesh position={[0, 4.95, -2.2]} castShadow><boxGeometry args={[7, 0.4, 0.8]} />{std('#e8dab8')}</mesh>
      {[-2.4, 2.4].map((x) => <mesh key={x} position={[x, 3.4, -2.55]}><boxGeometry args={[0.7, 2.4, 0.05]} /><meshStandardMaterial color="#8a1f1a" /></mesh>)}
      {/* Pilate and Jesus on the platform */}
      <Character look={PILATE} expr={t > ln[2] - 0.2 && t < ln[3] ? 'determined' : 'neutral'} limbs={t > ln[2] - 0.2 && t < le[2] + 0.2 ? {armL: 0.05, armR: -1.5, elbowR: -0.2, armOutR: 0.3} : t > ln[3] ? {armL: -0.9, armR: -0.9, armOutL: -0.6, armOutR: 0.6, elbowL: -0.3, elbowR: -0.3} : STAND} t={t} position={[0.9, 1, -0.9]} rotY={-0.5} />
      <Character look={BOUND} expr="tired" limbs={{armL: -0.5, armR: -0.5, armOutL: 0.42, armOutR: -0.42, elbowL: -0.9, elbowR: -0.9, headTilt: 0.12}} t={t} position={[-0.9, 1, -0.7]} rotY={0.35} />
      <Character look={SOLDIER} expr="neutral" limbs={{...STAND, armR: -0.2}} t={t} position={[-2.4, 1, -1.6]} rotY={0.3} scale={0.95} />
      <Character look={SOLDIER2} expr="neutral" limbs={{...STAND, armR: -0.2}} t={t} position={[2.4, 1, -1.6]} rotY={-0.3} scale={0.95} />
      {/* the crowd, backs to camera */}
      {Array.from({length: 14}).map((_, i) => {
        const x = ((i % 7) - 3) * 0.95 + (i >= 7 ? 0.45 : 0), z = 1.9 + (i >= 7 ? 1.0 : 0);
        const up = rage ? -2.6 + Math.sin(t * 6 + i) * 0.35 : -0.1;
        return <Character key={i} look={CROWD[i % CROWD.length]} expr={rage ? 'yell' : 'neutral'} limbs={{armL: i % 2 ? up : 0.05, armR: i % 2 ? 0.05 : up, elbowL: -0.2, elbowR: -0.2, bob: pump * 0.06}} t={t + i} position={[x, 0, z]} rotY={Math.PI + (x * -0.06)} scale={0.92} />;
      })}
      <Kick lines={['NO FAULT']} sub="IN THIS MAN" at={ln[2] + 0.4} until={ln[3] - 0.15} t={t} p={wide ? [-2.8, 3.2, -1.2] : [0, 3.35, -1.2]} w={2} h={0.85} />
      {rage ? <group scale={pop(t, ln[3] + 0.15)} position={wide ? [2.7, 3.3, -1.0] : [0, 3.8, -0.9]}><Sign lines={['CRUCIFY HIM!']} w={2.5} h={0.7} bg="#2a0a0a" fg="#ff4a3a" /></group> : null}
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [0.6, 2.4, 5.4], look: [0.4, 2.0, -0.8]}, {t: ln[1], pos: [-1.2, 2.2, 4.4], look: [-0.7, 2.2, -0.7]}, {t: ln[2], pos: [1.4, 2.4, 4.6], look: [0.8, 2.2, -0.8]}, {t: ln[3], pos: [0, 1.4, 7.8], look: [0, 1.7, 0.5]}, {t: 13, pos: [0, 1.6, 8.6], look: [0, 1.9, 0.5]}]} />
    </>
  );
};

/* 4 ── the flogging (stylised: we see the swing and the flash, not the wounds being made) */
const Scourge: React.FC<PB> = ({t, ln, le, wide}) => {
  const L = lashTimes(ln, le);
  const last = L.filter((x) => x <= t).pop() ?? -9;
  const sinceHit = t - last;
  const count = L.filter((x) => x <= t).length;
  // whip arm: wind up, strike at each lash
  const cyc = L.find((x) => x > t) ?? 99;
  const wind = interpolate(cyc - t, [0, 0.45, 1.05], [1, 0, 0.4], cl);
  const flinch = interpolate(sinceHit, [0, 0.08, 0.5], [0, 1, 0], cl);
  const marks = Math.min(1, count / Math.max(1, L.length - 2));
  const look: Look = {...BEATEN, marks: Math.max(0.12, marks)};
  return (
    <group position={shakeV(t, flinch * 0.03)}>
      <Sky bg="#2c2230" fog="#2c2230" near={7} far={26} />
      <ambientLight intensity={0.6} color="#c8a8a0" />
      <spotLight position={[0, 7, 2]} angle={0.5} penumbra={0.6} intensity={80} color="#ffd8b0" castShadow />
      <Ground c="#5a4a44" />
      <mesh position={[0, 3, -4]} receiveShadow><boxGeometry args={[12, 6, 0.3]} />{std('#6b5a52')}</mesh>
      {/* the post */}
      <mesh position={[0, 0.65, 0]} castShadow><cylinderGeometry args={[0.16, 0.2, 1.3, 14]} />{std('#7a6a5a')}</mesh>
      <mesh position={[0, 1.2, 0]}><torusGeometry args={[0.2, 0.025, 8, 20]} />{std('#8a8070')}</mesh>
      {/* he bends over the post, back to the soldier */}
      <Character look={look} expr={flinch > 0.3 ? 'pain' : 'tired'} limbs={{armL: -1.6, armR: -1.6, armOutL: 0.35, armOutR: -0.35, elbowL: -0.3, elbowR: -0.3, lean: 0.55 + flinch * 0.1, headTilt: 0.3 - flinch * 0.4, legL: -0.1, legR: 0.1}} t={t} position={[0, 0, -0.55]} rotY={0} />
      <Character look={SOLDIER} expr="determined" limbs={{armL: 0.1, armR: -2.6 * wind + 0.6 * (1 - wind), elbowR: -0.4 * wind, armOutR: 0.25, lean: -0.1 + 0.15 * (1 - wind)}} t={t} position={[0.9, 0, -2.0]} rotY={-0.35} />
      {/* the flagrum: three tails swinging from the hand */}
      {[0, 1, 2].map((k) => (
        <group key={k} position={[1.25, 1.2 + wind * 1.1, -1.7 + (1 - wind) * 0.4]} rotation={[-1.1 + (1 - wind) * 1.9 + k * 0.08, 0, 0.2 + k * 0.12]}>
          {Array.from({length: 6}).map((_, j) => <mesh key={j} position={[0, -0.12 * j, 0]}><sphereGeometry args={[0.025, 6, 6]} />{std(j % 2 ? '#3a2a1a' : '#bfb5a0')}</mesh>)}
        </group>
      ))}
      {/* watchers */}
      {[-2.6, 2.8].map((x, i) => <Character key={x} look={i ? SOLDIER2 : SOLDIER} expr="neutral" limbs={STAND} t={t} position={[x, 0, -2.8]} rotY={-x * 0.15} scale={0.95} />)}
      <Kick lines={['FLOGGED']} sub="BONE + METAL IN THE WHIP" at={ln[0] + 1.6} until={ln[1] - 0.2} t={t} p={wide ? [-2.8, 3.0, -1.5] : [0, 2.7, -1.8]} w={2.3} h={0.9} dark />
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [3.2, 2.4, 4.8], look: [0.3, 1.0, -0.8]}, {t: ln[1], pos: [-1.2, 1.6, 3.6], look: [0, 1.1, -0.6]}, {t: 10, pos: [-0.4, 2.2, 4.6], look: [0, 1.1, -0.7]}]} />
    </group>
  );
};

/* 5 ── crown of thorns, purple robe, "Hail, king of the Jews!" */
const Thorns: React.FC<PB> = ({t, ln, wide}) => {
  const lower = e(t, ln[0] + 1.6, ln[0] + 3.0);
  const on = lower >= 1;
  const bow = e(t, ln[1] - 0.3, ln[1] + 0.3) * (1 - e(t, ln[1] + 1.4, ln[1] + 2));
  const strike = ln[2] + 1.2;
  const hit = interpolate(t - strike, [0, 0.08, 0.6], [0, 1, 0], cl);
  return (
    <group position={shakeV(t, hit * 0.035)}>
      <Sky bg="#2c2230" fog="#2c2230" near={7} far={26} />
      <ambientLight intensity={0.5} color="#c8a8a0" />
      <Torch t={t} p={[-2.6, 2.4, -1.8]} pole={false} />
      <Torch t={t} p={[2.6, 2.4, -1.8]} ph={3} pole={false} />
      <spotLight position={[0, 6, 3]} angle={0.45} penumbra={0.7} intensity={45} color="#ffd8b0" castShadow />
      <Ground c="#5a4a44" />
      <mesh position={[0, 3, -2.2]} receiveShadow><boxGeometry args={[12, 6, 0.3]} />{std('#6b5a52')}</mesh>
      {/* seated on a stone block */}
      <mesh position={[0, 0.3, -0.1]} castShadow receiveShadow><boxGeometry args={[0.9, 0.6, 0.7]} />{std('#7a6a5a')}</mesh>
      <Character look={on ? MOCKED : {...MOCKED, crown: false}} expr={hit > 0.2 ? 'pain' : 'tired'} limbs={{armL: -0.6, armR: -0.6, armOutL: 0.4, armOutR: -0.4, elbowL: -0.9, elbowR: -0.9, headTilt: 0.25 - hit * 0.3, headTurn: hit * 0.4, legL: -0.25, legR: -0.25}} t={t} position={[0, 0.0, 0.05]} />
      {/* a reed placed in his hands as a mock sceptre */}
      <mesh position={[0.08, 1.15, 0.55]} rotation={[0.3, 0, -0.3]}><cylinderGeometry args={[0.015, 0.015, 1.1, 5]} />{std('#a89a5a')}</mesh>
      {/* crown coming down */}
      {!on ? (
        <group position={[0, 1.95 + (1 - lower) * 1.3, 0.03]} rotation={[-0.12, t * 0.3, 0]}>
          {[0, 1].map((k) => <mesh key={k} rotation={[Math.PI / 2, 0, k * 0.9]}><torusGeometry args={[0.43, 0.028, 6, 36]} /><meshStandardMaterial color="#5a4128" roughness={1} /></mesh>)}
          {Array.from({length: 22}).map((_, i) => { const a = (i / 22) * Math.PI * 2; return <mesh key={i} position={[Math.cos(a) * 0.44, 0, Math.sin(a) * 0.44]} rotation={[Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2 + (i % 2 ? 0.5 : -0.5)]}><coneGeometry args={[0.012, 0.11, 5]} /><meshStandardMaterial color="#3e2c1a" /></mesh>; })}
        </group>
      ) : null}
      {/* soldiers: one bows in mockery, one strikes */}
      <Character look={SOLDIER} expr="happy" limbs={{armL: -0.9 * bow, armR: -0.9 * bow, armOutL: -0.5 * bow, armOutR: 0.5 * bow, lean: 0.6 * bow}} t={t} position={[-1.3, 0, 0.6]} rotY={0.9} />
      <Character look={SOLDIER2} expr={hit > 0 ? 'yell' : 'happy'} limbs={{armL: 0.05, armR: t > strike - 0.5 && t < strike + 0.4 ? interpolate(t - strike, [-0.5, 0, 0.4], [-2.2, -1.2, -0.6], cl) : 0.05, elbowR: -0.2, armOutR: t > strike - 0.5 && t < strike + 0.4 ? 0.9 : 0.15}} t={t} position={[1.3, 0, 0.5]} rotY={-1.0} />
      {[-2.4, 2.3].map((x, i) => <Character key={x} look={i ? SOLDIER : SOLDIER2} expr="happy" limbs={{...STAND, armL: -0.4, armR: -0.4, elbowL: -1.2, elbowR: -1.2}} t={t + i} position={[x, 0, -1.2]} rotY={-x * 0.2} scale={0.95} />)}
      <Kick lines={['HAIL, KING']} sub="OF THE JEWS" at={ln[1] + 0.3} until={ln[2] + 1.0} t={t} p={wide ? [2.8, 3.0, -1.4] : [0, 2.75, -1.4]} w={2.2} h={0.85} dark />
      <Kick lines={['HE SAID NOTHING']} at={ln[2] + 2.0} t={t} p={wide ? [-2.8, 3.0, -1.4] : [0, 2.75, -1.3]} w={2.5} h={0.6} />
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [0.4, 2.2, 6.0], look: [0, 1.4, 0]}, {t: ln[0] + 3.2, pos: [0.1, 1.9, 3.0], look: [0, 1.7, 0]}, {t: ln[1] - 0.3, pos: [1.2, 2.0, 6.2], look: [-0.1, 1.2, 0]}, {t: ln[2], pos: [-0.6, 2.0, 5.4], look: [0, 1.3, 0]}, {t: 10, pos: [-0.2, 2.0, 6.0], look: [0, 1.3, 0]}]} />
    </group>
  );
};

/* 6 ── carrying the cross; he falls; Simon takes it */
const Road: React.FC<PB> = ({t, ln, wide}) => {
  const fall = ln[1] + 0.2;
  const down = e(t, fall, fall + 0.35);
  const simon = e(t, ln[1] + 1.8, ln[1] + 3.6);
  const x = Math.min(t, fall) * 0.38 - 2.4;
  const crossOnSimon = simon > 0.9;
  return (
    <>
      <Sky bg="#d9b48a" fog="#d9b48a" near={10} far={40} />
      <Lights key1="#ffd6a0" amb={0.5} sun={[5, 9, 3]} />
      <Ground c="#b89a74" />
      {/* street walls */}
      {[-1, 1].map((sd) => Array.from({length: 7}).map((_, i) => <mesh key={`${sd}${i}`} position={[-9 + i * 3, 1.2 + (i % 3) * 0.4, sd < 0 ? -2.6 : -5.2]} castShadow receiveShadow><boxGeometry args={[2.8, 2.4 + (i % 3) * 0.8, 1.5]} />{std(i % 2 ? '#e1cba6' : '#d4ba90')}</mesh>))}
      {/* hill far away */}
      <mesh position={[8, -4, -20]}><sphereGeometry args={[9, 24, 12]} />{std('#a08060')}</mesh>
      {[-0.6, 0, 0.6].map((dx, i) => <group key={i} position={[8 + dx * 3, 4.6, -18]} scale={0.35}><Cross /></group>)}
      {/* Jesus, bent under the beam */}
      <Character look={CRUCIFIED} expr={down > 0.5 ? 'pain' : 'tired'} limbs={down > 0 ? {armL: -1.4 * down, armR: -1.4 * down, armOutL: 0.2, armOutR: -0.2, lean: 0.35 + down * 0.75, headTilt: 0.3, legL: -0.9 * down, legR: 0.2} : {...walk(t, 0.55, 0.22), armL: -0.9, armR: -1.6, elbowR: -1.4, lean: 0.38, headTilt: 0.35}} t={t} position={[x, -0.45 * down, 0.4]} rotY={Math.PI / 2 - 0.15} />
      {/* the cross beam: on his shoulder → on the ground → on Simon */}
      {!crossOnSimon ? (
        <group position={[x + 0.25 - down * 0.2, 1.42 - down * 1.25, 0.4]} rotation={[0, 0.3, -0.6 + down * 0.55]}>
          <mesh position={[-1.3, 0, 0]} castShadow><boxGeometry args={[3.4, 0.2, 0.18]} />{std('#5a3c22', 0.95)}</mesh>
        </group>
      ) : null}
      <Character look={VILL[0]} expr="determined" limbs={crossOnSimon ? {...walk(t, 0.7, 0.3), armL: -0.9, armR: -1.6, elbowR: -1.4, lean: 0.2} : walk(t, 1.1, 0.4 * (1 - simon))} t={t} position={[crossOnSimon ? x + 0.9 + (t - ln[1] - 3.6) * 0.35 : interpolate(simon, [0, 1], [x + 3.4, x + 0.9]), 0, crossOnSimon ? 1.1 : interpolate(simon, [0, 1], [-1.6, 1.1])]} rotY={crossOnSimon ? Math.PI / 2 - 0.15 : -0.3} />
      {crossOnSimon ? <group position={[x + 1.15 + (t - ln[1] - 3.6) * 0.35, 1.45, 1.1]} rotation={[0, 0.3, -0.6]}><mesh position={[-1.3, 0, 0]} castShadow><boxGeometry args={[3.4, 0.2, 0.18]} />{std('#5a3c22', 0.95)}</mesh></group> : null}
      {/* soldier escort + watchers */}
      <Character look={SOLDIER} expr="determined" limbs={t < fall ? walk(t, 0.55, 0.25) : {...STAND, armR: -1.6, elbowR: -0.2}} t={t} position={[Math.min(t, fall) * 0.38 - 3.8, 0, -0.5]} rotY={Math.PI / 2} />
      {CROWD.slice(0, 6).map((c, i) => <Character key={i} look={c} expr={i % 2 ? 'scared' : 'tired'} limbs={{...STAND, headTilt: 0.15}} t={t + i} position={[-4 + i * 1.5, 0, -1.5 - (i % 2) * 0.5]} rotY={0.2 - (i % 3) * 0.2} scale={0.92} />)}
      <Kick lines={['HE FELL']} at={fall + 0.4} until={ln[1] + 2.4} t={t} p={wide ? [x + 2.8, 3.0, -1.5] : [x + 0.3, 2.4, -1.5]} w={1.6} h={0.55} dark />
      <Kick lines={['SIMON']} sub="CARRIES THE CROSS" at={ln[1] + 2.6} t={t} p={wide ? [x - 1.8, 3.0, -1.5] : [x + 0.8, 2.6, -1.3]} w={2.1} h={0.85} />
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [-1.6, 1.8, 6.4], look: [-1.8, 1.2, 0.4]}, {t: fall, pos: [x + 1.4, 1.4, 4.4], look: [x + 0.6, 0.8, 0.4]}, {t: ln[1] + 4, pos: [x + 1.5, 1.8, 6.6], look: [x + 0.8, 1.2, 0.6]}]} />
    </>
  );
};

const Hill: React.FC<{c?: string}> = ({c = '#7a6a58'}) => (
  <>
    <mesh position={[0, -7.4, -1]} receiveShadow castShadow><sphereGeometry args={[8, 40, 20]} />{std(c, 1)}</mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]}><planeGeometry args={[300, 300]} />{std('#6a5a4a')}</mesh>
    {[[-2.4, 0.3, 1.4, 0.35], [2.2, 0.25, 1.6, 0.3], [-3.4, -0.1, -0.6, 0.45], [3.2, -0.2, -1.2, 0.5]].map(([x, y, z, s], i) => <Rock key={i} p={[x, y, z]} s={s} c="#6a5a4a" r={i} />)}
  </>
);

/* 7 ── Golgotha: nails, the cross raised, "Father forgive them", the thief, paradise */
const CrossSc: React.FC<PB> = ({t, ln, le, wide}) => {
  const H = hammerTimes(ln);
  const hammer = H.some((h) => t > h - 0.25 && t < h);
  const hitK = Math.max(0, ...H.map((h) => interpolate(t - h, [0, 0.06, 0.35], [0, 1, 0], cl)));
  const raise = e(t, raiseAt(ln, le), raiseAt(ln, le) + 1.8);
  const ang = (1 - raise) * (Math.PI / 2 - 0.04);
  return (
    <group position={shakeV(t, hitK * 0.025 + (raise > 0.97 && raise < 1 ? 0.04 : 0))}>
      <Sky bg="#9a8aa0" fog="#a6949c" near={12} far={55} />
      <Lights key1="#ffd2b0" amb={0.5} ambC="#e0c8d0" sun={[-5, 7, 4]} k={1.9} />
      <Hill />
      <Cloud p={[-6, 7, -14]} s={2.2} c="#b8a8b4" />
      <Cloud p={[5, 7.8, -16]} s={2.6} c="#a898a8" />
      {/* the two criminals */}
      <Crucified t={t} look={THIEF} expr="tired" head={0.35} p={[-2.9, 0, -1.4]} s={0.82} rotY={0.25} />
      <Crucified t={t} look={THIEF} expr={t > ln[2] - 0.2 && t < ln[3] + 3 ? 'neutral' : 'tired'} head={t > ln[2] - 0.2 ? 0.05 : 0.4} p={[2.9, 0, -1.4]} s={0.82} rotY={-0.25} />
      {/* his cross, raised from the ground on its foot */}
      <group position={[0, 0.24 * (1 - raise), 0]} rotation={[-ang, 0, 0]}>
        <Crucified t={t} look={CRUCIFIED} expr={t > ln[1] - 0.2 && t < le[1] + 0.4 ? 'tired' : 'pain'} head={t > ln[1] - 0.2 && t < le[1] + 0.4 ? -0.2 : t > ln[3] - 0.2 ? 0.05 : 0.35} sign />
      </group>
      {/* soldier with the hammer while it is on the ground */}
      {raise < 0.05 ? <Character look={SOLDIER} expr="determined" limbs={{armL: -0.6, armR: hammer ? -2.4 : -0.7, elbowR: -0.3, lean: 0.45, legL: -0.4, legR: 0.3}} t={t} position={[1.75, 0, -3.2]} rotY={-Math.PI / 2} /> : <Character look={SOLDIER} expr="neutral" limbs={STAND} t={t} position={[1.6, 0, 1.6]} rotY={-0.6} />}
      {raise < 0.05 ? <mesh position={[1.25, hammer ? 1.7 : 0.45, -3.25]} rotation={[0, 0, 0.4]}><boxGeometry args={[0.24, 0.12, 0.12]} />{std('#555')}</mesh> : null}
      {/* Mary and John at the foot */}
      <Character look={{...DISC[2], robe: '#2f4f8f', shirt: '#2f4f8f', shorts: '#2f4f8f', longHair: true, beard: false, hair: '#2a1a10'}} expr="tired" limbs={{armL: -1.2, armR: -1.2, armOutL: 0.35, armOutR: -0.35, elbowL: -1.1, elbowR: -1.1, headTilt: -0.35}} t={t} position={[-1.2, 0, 1.8]} rotY={Math.PI - 0.4} scale={0.9} />
      <Character look={{...DISC[1], beard: false}} expr="tired" limbs={{...STAND, headTilt: -0.3}} t={t} position={[-2.0, -0.05, 2.1]} rotY={Math.PI - 0.3} scale={0.92} />
      <Kick lines={['FATHER,', 'FORGIVE THEM']} at={ln[1] + 1.0} until={ln[2] - 0.2} t={t} p={wide ? [-3.4, 4.6, -1] : [0, 4.85, -1.2]} w={2.2} h={1.05} />
      <Kick lines={['TODAY', 'IN PARADISE']} at={ln[3] + 1.6} t={t} p={wide ? [3.4, 4.6, -1] : [0, 4.85, -1.2]} w={2.2} h={1.05} />
      <Cam t={t} wide={wide} keys={[
        {t: 0, pos: [-3.6, 4.8, -0.4], look: [0.2, 0.3, -2.0]},
        {t: H[2] + 0.4, pos: [-2.6, 3.4, -0.6], look: [0.5, 0.3, -2.6]},
        {t: raiseAt(ln, le) + 1.8, pos: [0, 2.0, 11], look: [0, 2.6, 0]},
        {t: Math.max(ln[1] + 2.2, raiseAt(ln, le) + 2.6), pos: [0, 2.9, 5.4], look: [0, 2.9, 0]},
        {t: ln[2], pos: [3.4, 2.4, 6.0], look: [1.4, 2.4, -0.6]},
        {t: ln[3], pos: [-0.6, 3.0, 5.4], look: [0, 2.9, 0]},
        {t: 18, pos: [0, 2.4, 10.5], look: [0, 2.6, 0]},
      ]} />
    </group>
  );
};

/* 8 ── darkness at noon; "why have you forsaken me?"; "It is finished"; earthquake; the curtain tears */
const Dark: React.FC<PB> = ({t, ln, le, wide}) => {
  const dark = e(t, 0, 2.5);
  const dead = t > ln[2] + 1.0;
  const head = dead ? interpolate(t, [ln[2] + 1.0, ln[2] + 1.8], [0.25, 0.75], cl) : t > ln[1] - 0.2 && t < le[1] + 0.3 ? -0.45 : 0.3;
  const quake = t > ln[3] - 0.1 ? interpolate(t, [ln[3] - 0.1, ln[3] + 0.4, ln[3] + 3.2], [0, 0.09, 0.02], cl) : 0;
  const temple = t > ln[3] + 2.0;
  const tear = e(t, ln[3] + 2.2, ln[3] + 3.6);
  if (temple) {
    return (
      <group position={shakeV(t, quake * 0.8)}>
        <Sky bg="#120c10" fog="#120c10" near={6} far={24} />
        <ambientLight intensity={0.35} color="#ffcf9a" />
        {[-2.6, 2.6].map((x, i) => <Torch key={x} t={t} ph={i} p={[x, 2.2, 0.5]} />)}
        <Ground c="#3a2c22" />
        {[-2, 2].map((x) => <mesh key={x} position={[x, 3, -0.4]}><cylinderGeometry args={[0.3, 0.34, 6, 18]} />{std('#c8a65a', 0.5)}</mesh>)}
        {/* light from the Most Holy Place breaks through */}
        <Glow p={[0, 2.4, -2.5]} r={0.6 + tear * 2.4} c="#fff1c4" o={0.75 * tear} />
        <Beam p={[0, -1, -1.6]} h={9} r={0.3 + tear * 1.4} o={0.25 * tear} />
        {/* the curtain, torn from top to bottom */}
        {[-1, 1].map((sd) => (
          <group key={sd} position={[sd * (0.85 + tear * 0.8), 5.6, -1]} rotation={[0, sd * tear * 0.35, sd * tear * 0.12]}>
            <mesh position={[0, -2.8, 0]}><boxGeometry args={[1.7, 5.6, 0.05]} /><meshStandardMaterial color="#6a1e5a" roughness={0.8} /></mesh>
            {[0, 1, 2].map((k) => <mesh key={k} position={[0, -1 - k * 1.6, 0.03]}><boxGeometry args={[1.7, 0.08, 0.02]} /><meshStandardMaterial color="#c8a040" metalness={0.5} roughness={0.4} /></mesh>)}
          </group>
        ))}
        {tear > 0 ? <Kick lines={['TORN IN TWO']} sub="TOP TO BOTTOM" at={ln[3] + 3.0} t={t} p={[0, 4.6, 0]} w={2.3} h={0.9} dark /> : null}
        <Cam t={t} wide={wide} keys={[{t: ln[3] + 2.0, pos: [0, 2.4, 7.6], look: [0, 2.8, -1]}, {t: ln[3] + 5, pos: [0, 2.5, 6.2], look: [0, 3.0, -1]}]} />
      </group>
    );
  }
  return (
    <group position={shakeV(t, quake)}>
      <Sky bg={dark > 0.5 ? '#0d0b12' : '#4a3e4e'} fog={dark > 0.5 ? '#0d0b12' : '#4a3e4e'} near={10} far={40 - dark * 12} />
      <ambientLight intensity={0.55 - dark * 0.3} color="#b8a8c8" />
      <directionalLight position={[-5, 7, 4]} intensity={1.8 - dark * 1.2} color="#e0c8d8" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-8} shadow-camera-right={8} shadow-camera-top={8} shadow-camera-bottom={-8} />
      <spotLight position={[0, 9, 4]} angle={0.3} penumbra={0.8} intensity={30 * dark} color="#c8c8ff" />
      <Hill c="#4a3e38" />
      <Sun p={[2, 8, -30]} r={2} c={dark > 0.5 ? '#2a1a18' : '#ffe0c0'} />
      <Crucified t={t} look={THIEF} expr="tired" head={0.45} p={[-2.9, 0, -1.4]} s={0.82} rotY={0.25} />
      <Crucified t={t} look={THIEF} expr="tired" head={0.45} p={[2.9, 0, -1.4]} s={0.82} rotY={-0.25} />
      <Crucified t={t} look={CRUCIFIED} expr={dead ? 'tired' : t > ln[1] - 0.2 && t < le[1] + 0.3 ? 'yell' : 'pain'} head={head} sign />
      {/* rocks split */}
      {quake > 0 ? <mesh position={[0, 0.02, 2.2]} rotation={[-Math.PI / 2, 0, 0.4]}><planeGeometry args={[0.12 + quake * 1.5, 5]} /><meshBasicMaterial color="#000" /></mesh> : null}
      <Kick lines={['WHY HAVE YOU', 'FORSAKEN ME?']} at={ln[1] + 1.8} until={ln[2] - 0.3} t={t} p={wide ? [-3.4, 4.6, -1] : [0, 4.95, -1.4]} w={2.0} h={0.85} dark />
      {t > ln[2] + 0.4 ? <group scale={pop(t, ln[2] + 0.5)} position={wide ? [3.4, 4.6, -1] : [0, 4.95, -1.4]}><Sign lines={['IT IS', 'FINISHED']} w={1.8} h={0.85} bg="#f4ead5" fg="#2a1a10" /></group> : null}
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [0, 2.2, 11.5], look: [0, 2.6, 0]}, {t: ln[1] - 0.3, pos: [0, 3.4, 4.8], look: [0, 3.5, 0]}, {t: ln[2] - 0.2, pos: [0.4, 3.5, 4.2], look: [0, 3.5, 0]}, {t: ln[3], pos: [0, 2.2, 10.5], look: [0, 2.4, 0]}]} />
    </group>
  );
};

/* 9 ── "by his wounds we are healed" — the centurion kneels */
const Why: React.FC<PB> = ({t, ln, wide}) => {
  const kneel = e(t, ln[1] - 0.6, ln[1] + 0.4);
  return (
    <>
      <Sky bg="#3b2a3a" fog="#4a3444" near={10} far={45} />
      <ambientLight intensity={0.5} color="#e0b8b0" />
      <directionalLight position={[0, 4, -8]} intensity={1.6} color="#ffb070" />
      <Hill c="#4a3e38" />
      <Sun p={[0, 1.2, -30]} r={3.2} c="#ffb070" />
      <Beam p={[0, 0, -0.1]} h={18} r={0.8} o={0.12} c="#ffd8a0" />
      <Crucified t={t} look={THIEF} expr="tired" head={0.5} p={[-2.9, 0, -1.4]} s={0.82} rotY={0.25} />
      <Crucified t={t} look={THIEF} expr="tired" head={0.5} p={[2.9, 0, -1.4]} s={0.82} rotY={-0.25} />
      <Crucified t={t} look={CRUCIFIED} expr="tired" head={0.75} sign />
      <Character look={SOLDIER} expr={kneel > 0.5 ? 'shock' : 'neutral'} limbs={{...STAND, armL: -0.3 * kneel, armR: -0.3 * kneel, headTilt: -0.45 * kneel, legL: -1.2 * kneel}} t={t} position={[1.5, -0.42 * kneel, 2.4]} rotY={Math.PI - 0.35} />
      <Kick lines={['BY HIS WOUNDS']} sub="WE ARE HEALED · ISAIAH 53:5" at={ln[0] + 2.4} until={ln[1] - 0.2} t={t} p={wide ? [-3.4, 4.6, -1] : [0, 5.3, -1.2]} w={2.6} h={0.95} />
      {t > ln[1] + 0.8 ? <group scale={pop(t, ln[1] + 0.9)} position={wide ? [3.4, 4.6, -1] : [0, 5.3, -1.2]}><Sign lines={['THE SON', 'OF GOD']} w={2.1} h={1.15} bg="#17121c" fg="#FFD23F" /></group> : null}
      <Cam t={t} wide={wide} keys={[{t: 0, pos: [0, 1.4, 12.5], look: [0, 2.8, 0]}, {t: ln[1] - 0.6, pos: [1.6, 1.4, 6.6], look: [0.4, 2.6, 1.4]}, {t: 9, pos: [1.2, 1.6, 7.6], look: [0.2, 2.9, 1.0]}]} />
    </>
  );
};

/* 10 ── title: the empty cross at sunrise */
const Title: React.FC<PB> = ({t, ln, wide}) => (
  <>
    <Sky bg="#f0a96a" fog="#f2b47a" near={10} far={50} />
    <Lights key1="#ffc88a" amb={0.6} sun={[0, 4, -6]} fill="#ffd0e8" />
    <Hill c="#a8805a" />
    <Sun p={[0, 3.6, -30]} r={3.4} c="#ffe8b8" />
    {Array.from({length: 9}).map((_, i) => <mesh key={i} position={[0, 3.6, -29]} rotation={[0, 0, (i / 9) * Math.PI * 2 + t * 0.08]}><planeGeometry args={[0.5, 40]} /><meshBasicMaterial color="#fff6d8" transparent opacity={0.13} fog={false} depthWrite={false} /></mesh>)}
    <group position={[0, 0, -1.4]}><Cross /></group>
    <group scale={pop(t, 0.3)} position={[0, wide ? 1.6 : 1.3, 1.2]}><Sign lines={['EPISODE 2', 'THE CROSS']} w={2.6} h={1.3} bg="#17121c" fg="#FFD23F" /></group>
    {t > ln[0] + 1.8 ? <group scale={pop(t, ln[0] + 1.9)} position={[0, wide ? 0.6 : 0.4, 1.3]}><Sign lines={['FOLLOW FOR PART 3 →']} w={2.2} h={0.42} /></group> : null}
    <Cam t={t} wide={wide} keys={[{t: 0, pos: [0, 2.2, 7.4], look: [0, 2.2, 0]}, {t: 7, pos: [0, 2.0, 6.4], look: [0, 2.1, 0]}]} />
  </>
);

export const PASSION_SCENES: Record<string, React.FC<PB>> = {garden: Garden, arrest: Arrest, trial: Trial, scourge: Scourge, thorns: Thorns, road: Road, cross: CrossSc, dark: Dark, why: Why, title: Title};

export {Cross, Hill, Torch, Olive};
