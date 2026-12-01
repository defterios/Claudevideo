import React from 'react';
import {AbsoluteFill} from 'remotion';
import {JESUS} from '../v8/fig';
import {C3, Cam, Defs, Glow, rnd} from '../v8/scenes';
import {Bean, RDEFS} from '../v11/room';
import '../v8/Episode'; // fonts

/** Episode 17 cover: Gethsemane — Jesus kneeling in prayer under the moon. */
type Lang = 'en' | 'bdy';
const T: Record<Lang, {ep: string; title: string[]; tag: string}> = {
  en: {ep: 'EPISODE 17', title: ['NOT', 'MY WILL'], tag: 'BUT WHAT YOU WILL'},
  bdy: {ep: 'EPISOD 17', title: ['DE RAAN', 'INGAN'], tag: 'IDEH DI DE RAAN OKU'},
};
export const Ep17Cover: React.FC<{lang: Lang}> = ({lang}) => {
  const W = 1080, H = 1920; const X = T[lang];
  const p = {t: 0.3, dur: 1, w: () => 0, segs: [0], wide: false, W, H};
  const c: C3 = {x: 0, y: 200, z: 1.2};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute'}}>
        <Cam c={c} p={p}>
          <Defs />{RDEFS}<rect x={-3000} y={-3000} width={6000} height={6000} fill="#1A1E33" />
          {Array.from({length: 50}).map((_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 2000} cy={-900 + rnd(i + 7) * 1100} r={2 + rnd(i) * 3} fill="#FFFBEA" opacity={0.5 + 0.4 * rnd(i + 3)} />)}
          <circle cx={-260} cy={-280} r={110} fill="#F4F0E2" /><Glow x={-260} y={-280} r={450} o={0.5} id="gWhite" />
          {Array.from({length: 7}).map((_, i) => <polygon key={i} points={`${-280 + i * 12},-300 ${-240 + i * 12},-300 ${120 + (i - 3) * 90 + 40},800 ${120 + (i - 3) * 90 - 40},800`} fill="#E8ECFF" opacity={0.09} />)}
          <rect x={-3000} y={330} width={6000} height={3000} fill="#22263A" />
          <g transform="translate(-520 720) scale(1.2)"><path d="M -16 0 Q -30 -120 -4 -200 M 14 0 Q 10 -100 40 -190" stroke="#2a1e1e" strokeWidth={22} fill="none" strokeLinecap="round" />{[[-80, -230, 90], [40, -250, 100], [-10, -300, 90], [90, -200, 70]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#26303A" stroke="#141a20" strokeWidth={5} />)}</g>
          <path d="M 0 770 Q 120 640 320 700 Q 400 740 400 770 Z" fill="#3A3E54" stroke="#141a20" strokeWidth={6} />
          <Glow x={160} y={520} r={420} o={0.55} id="gWhite" />
          <Bean x={160} y={760} s={1.15} sit look={JESUS} t={0.3} arms="up" face={{eyes: 'closed', mouth: 'flat', brow: -0.6, look: [0, -1]}} />
        </Cam>
      </svg>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 52%, rgba(0,0,0,0) 50%, rgba(6,8,20,0.7) 100%)'}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', flexDirection: 'column', paddingTop: 170}}>
        <div style={{fontFamily: 'Fredoka', fontWeight: 700, fontSize: 62, letterSpacing: 14, color: '#FFDD33', textShadow: '0 5px 0 #0c0a1a'}}>{X.ep}</div>
        <div style={{fontFamily: 'Anton', fontSize: 180, lineHeight: 0.98, color: '#F2F0FF', textAlign: 'center', letterSpacing: 3, textShadow: '0 12px 0 #0c0a1a, 0 0 90px rgba(170,190,255,0.6)'}}>{X.title[0]}<br />{X.title[1]}</div>
        <div style={{marginTop: 22, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 44, color: '#1c0d16', background: '#FFDD33', padding: '10px 34px', borderRadius: 50, border: '6px solid #0c0a1a', transform: 'rotate(-2deg)'}}>{X.tag}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
