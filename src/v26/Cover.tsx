import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C3, Cam, Defs, Glow} from '../v8/scenes';
import {RDEFS} from '../v11/room';
import {Dawn, Tomb} from './scenes';
import '../v8/Episode'; // fonts

/** Episode 19 cover: the open tomb at sunrise, light pouring out, the stone rolled away. */
type Lang = 'en' | 'bdy';
const T: Record<Lang, {ep: string; title: string[]; tag: string}> = {
  en: {ep: 'EPISODE 19 · FINALE', title: ['HE IS', 'RISEN!'], tag: 'HE IS NOT HERE'},
  bdy: {ep: 'EPISOD 19 · PIOBUO', title: ['MOKAT', 'IDIP BAUH!'], tag: 'YEH MEH DOI DATI TIA'},
};
export const Ep19Cover: React.FC<{lang: Lang}> = ({lang}) => {
  const W = 1080, H = 1920; const X = T[lang];
  const p = {t: 0.3, dur: 1, w: () => 0, segs: [0], wide: false, W, H};
  const c: C3 = {x: -60, y: 60, z: 1.05};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Cam c={c} p={p}>
          <Defs />{RDEFS}
          <Dawn d={1} sunX={-120} sunY={-200} />
          <Glow x={-120} y={-200} r={1100} o={0.9} id="gWhite" />
          <g transform="translate(0 180)"><Tomb open={1} light={1} t={0.3} dawn={1} /></g>
        </Cam>
      </svg>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', flexDirection: 'column', paddingTop: 170}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 58, letterSpacing: 10, color: '#FFDD33', textShadow: '0 5px 0 #140e12'}}>{X.ep}</div>
        <div style={{fontFamily: 'Anton', fontSize: 190, lineHeight: 0.98, color: '#FFF4E4', textAlign: 'center', letterSpacing: 3, textShadow: '0 12px 0 #140e12, 0 0 90px rgba(255,200,140,0.7)'}}>{X.title[0]}<br />{X.title[1]}</div>
        <div style={{marginTop: 22, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 44, color: '#1c0d16', background: '#FFDD33', padding: '10px 34px', borderRadius: 50, border: '6px solid #140e12', transform: 'rotate(-2deg)'}}>{X.tag}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
