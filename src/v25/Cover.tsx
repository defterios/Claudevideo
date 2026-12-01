import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C3, Cam, Defs, Glow} from '../v8/scenes';
import {RDEFS} from '../v11/room';
import '../v8/Episode'; // fonts

/** Episode 18 cover: three crosses on the hill, silhouetted against breaking light. */
type Lang = 'en' | 'bdy';
const T: Record<Lang, {ep: string; title: string[]; tag: string}> = {
  en: {ep: 'EPISODE 18', title: ['SON', 'OF GOD'], tag: 'SURELY THIS MAN WAS'},
  bdy: {ep: 'EPISOD 18', title: ['ONAK', 'TOPA'], tag: 'TOK-TOK ONAK TOPA'},
};
const Cross: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <g transform={`translate(${x} ${y}) scale(${s})`}><rect x={-16} y={-420} width={32} height={420} fill="#140E12" /><rect x={-130} y={-340} width={260} height={30} fill="#140E12" /></g>;
export const Ep18Cover: React.FC<{lang: Lang}> = ({lang}) => {
  const W = 1080, H = 1920; const X = T[lang];
  const p = {t: 0.3, dur: 1, w: () => 0, segs: [0], wide: false, W, H};
  const c: C3 = {x: 0, y: 160, z: 1.1};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Cam c={c} p={p}>
          <Defs />{RDEFS}
          <defs><linearGradient id="dawn18" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1A30" /><stop offset="0.55" stopColor="#8A3A3A" /><stop offset="1" stopColor="#F2A85A" /></linearGradient></defs>
          <rect x={-3000} y={-3000} width={6000} height={3700} fill="url(#dawn18)" />
          <Glow x={0} y={300} r={900} o={0.9} id="gWhite" />
          {Array.from({length: 11}).map((_, i) => <polygon key={i} points={`${-10 + i * 3},260 ${10 + i * 3},260 ${(i - 5) * 260 + 80},-1400 ${(i - 5) * 260 - 80},-1400`} fill="#FFF0C8" opacity={0.08} />)}
          <path d="M -3000 700 Q -600 520 0 400 Q 600 520 3000 700 L 3000 3000 L -3000 3000 Z" fill="#140E12" />
          <Cross x={-360} y={560} s={0.7} /><Cross x={360} y={560} s={0.7} /><Cross x={0} y={440} s={1.0} />
        </Cam>
      </svg>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', flexDirection: 'column', paddingTop: 170}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 62, letterSpacing: 14, color: '#FFDD33', textShadow: '0 5px 0 #140e12'}}>{X.ep}</div>
        <div style={{fontFamily: 'Anton', fontSize: 190, lineHeight: 0.98, color: '#FFF4E4', textAlign: 'center', letterSpacing: 3, textShadow: '0 12px 0 #140e12, 0 0 90px rgba(255,200,140,0.7)'}}>{X.title[0]}<br />{X.title[1]}</div>
        <div style={{marginTop: 22, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 44, color: '#1c0d16', background: '#FFDD33', padding: '10px 34px', borderRadius: 50, border: '6px solid #140e12', transform: 'rotate(-2deg)'}}>{X.tag}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
