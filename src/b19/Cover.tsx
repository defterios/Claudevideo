import React from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Character} from '../v7/char';
import {Beam, Glow, Lights, Sky, Sun} from '../b1/scenes';
import {Olive} from '../b2/scenes';
import {MARYM, RISEN, Tomb, WOMEN} from './scenes';

if (typeof document !== 'undefined') {
  const h = delayRender('b19 cover fonts');
  Promise.all([
    new FontFace('Anton', `url(${staticFile('fonts/Anton-400.woff2')}) format('woff2')`, {weight: '400'}).load(),
    new FontFace('Rubik', `url(${staticFile('fonts/Rubik-Variable.woff2')}) format('woff2')`, {weight: '300 900'}).load(),
  ])
    .then((l) => { l.forEach((f) => document.fonts.add(f)); continueRender(h); })
    .catch(() => continueRender(h));
}

const GOLD = '#FFD23F';
const T: React.FC<{text: string; size: number; color?: string; rot?: number}> = ({text, size, color = '#fff', rot = 0}) => (
  <div style={{fontFamily: 'Anton, Impact, sans-serif', fontSize: size, lineHeight: 0.98, color, WebkitTextStroke: `${size * 0.1}px #1a1008`, paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.4)', transform: `rotate(${rot}deg)`, whiteSpace: 'nowrap', letterSpacing: 1}}>{text}</div>
);

/** the risen Lord in front of the open, glowing tomb at sunrise; the women amazed */
const Moment: React.FC = () => (
  <ThreeCanvas width={1080} height={1920} shadows camera={{fov: 34, position: [0, 2.0, 14.5]}} gl={{antialias: true, preserveDrawingBuffer: true}} onCreated={({camera}) => camera.lookAt(0, 2.9, 0)}>
    <Sky bg="#f2b07a" fog="#f2bc8a" near={10} far={45} />
    <Lights key1="#ffd6a0" amb={0.7} ambC="#ffe8d0" sun={[-3, 5, 6]} fill="#ffd0e8" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[120, 120]} /><meshStandardMaterial color="#6f8a4a" roughness={1} /></mesh>
    <Sun p={[0, 4.4, -30]} r={3.6} c="#fff0c8" />
    {Array.from({length: 10}).map((_, i) => <mesh key={i} position={[0, 4.4, -29]} rotation={[0, 0, (i / 10) * Math.PI * 2 + 0.2]}><planeGeometry args={[0.6, 44]} /><meshBasicMaterial color="#fff6d8" transparent opacity={0.16} fog={false} depthWrite={false} /></mesh>)}
    {[[-3.8, 0, -3, 1.2], [3.9, 0, -3.4, 1.3]].map(([x, y, z, s], i) => <Olive key={i} p={[x, y, z]} s={s} c="#5f7a4e" />)}
    <group position={[0, 0, -2.6]}><Tomb open={1} light={1} /></group>
    <Character look={RISEN} expr="happy" limbs={{armL: -0.7, armR: -0.7, armOutL: -0.7, armOutR: 0.7, elbowL: -0.1, elbowR: -0.1}} t={0.3} position={[0, 0, 0.4]} scale={1.25} />
    <Glow p={[0, 1.4, 0.4]} r={1.25} c="#fff6d8" o={0.16} />
    <Beam p={[0, 0, 0.4]} h={16} r={0.7} o={0.08} c="#fff6d8" />
    <Character look={MARYM} expr="shock" limbs={{armL: -1.8, armR: -1.8, armOutL: -0.3, armOutR: 0.3, elbowL: -0.5, elbowR: -0.5}} t={0.5} position={[-1.7, 0, 1.6]} rotY={0.6} scale={0.9} />
    <Character look={WOMEN[1]} expr="happy" limbs={{armL: -1.4, armR: -1.4, armOutL: 0.3, armOutR: -0.3, elbowL: -1.0, elbowR: -1.0}} t={0.7} position={[1.7, 0, 1.6]} rotY={-0.6} scale={0.9} />
  </ThreeCanvas>
);

/** TikTok cover 9:16 — key content inside the 3:4 profile-grid crop (y 240..1680) */
export const RisenCover: React.FC = () => (
  <AbsoluteFill style={{background: '#2a1a14'}}>
    <Moment />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(30,14,8,0.92) 0%, rgba(30,14,8,0.78) 30%, rgba(30,14,8,0) 44%, rgba(30,14,8,0) 76%, rgba(30,14,8,0.7) 100%)'}} />
    <div style={{position: 'absolute', top: 262, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
      <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 44, letterSpacing: 6, color: '#1a1008', background: GOLD, borderRadius: 14, padding: '4px 26px'}}>EPISOD 19 · FINALE</div>
      <T text="YEH MEH MOKAT" size={128} rot={-2} />
      <T text="IDIP!" size={210} color={GOLD} rot={-2} />
      <div style={{fontFamily: 'Rubik', fontWeight: 800, fontStyle: 'italic', fontSize: 52, color: '#fff', textShadow: '0 4px 12px rgba(0,0,0,0.8)'}}>HE IS RISEN! · Mark 16</div>
    </div>
    <div style={{position: 'absolute', top: 1540, width: 1080, display: 'flex', justifyContent: 'center'}}>
      <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 50, color: '#1a1008', background: '#fff4d6', border: '7px solid #1a1008', borderRadius: 18, padding: '6px 28px', transform: 'rotate(-2deg)', boxShadow: '0 10px 0 rgba(0,0,0,0.35)'}}>KUBUR DO OSAN ✝️</div>
    </div>
  </AbsoluteFill>
);
