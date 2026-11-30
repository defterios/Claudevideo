import React from 'react';
import {AbsoluteFill} from 'remotion';
import {rnd} from '../v8/scenes';
import '../v8/Episode'; // fonts

/** Special 3 cover: Christmas red/green/gold — star, glowing line-art tree, gift, snow. */
type Lang = 'en' | 'bdy';
const T = {
  en: {ep: 'SPECIAL 3', t1: 'WHY', t2: 'DEC 25?', tag: 'THE TRUE STORY OF CHRISTMAS'},
  bdy: {ep: 'SPECIAL 3', t1: 'ONI WAT', t2: '25/12?', tag: 'SRITA KRISMAS DE SIBONAR'},
};
const GD = '#F4B942', RED = '#E8483C', GREEN = '#3FAE5E';
export const XmasCover: React.FC<{lang: Lang}> = ({lang}) => {
  const X = T[lang];
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #2a0d10 0%, #0B0A0C 45%, #0c1f14 100%)'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <defs>
          <filter id="cg" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
          <radialGradient id="cr"><stop offset="0" stopColor="#FFD873" stopOpacity="0.85" /><stop offset="0.4" stopColor="#F4B942" stopOpacity="0.3" /><stop offset="1" stopColor="#F4B942" stopOpacity="0" /></radialGradient>
        </defs>
        {Array.from({length: 70}).map((_, i) => <circle key={i} cx={rnd(i) * 1080} cy={rnd(i + 99) * 1920} r={2 + rnd(i + 7) * 4} fill="#FFFFFF" opacity={0.35 + 0.4 * rnd(i + 3)} />)}
        <circle cx={540} cy={1250} r={520} fill="url(#cr)" opacity={0.5} />
        <path d="M 540 820 L 300 1500 L 780 1500 Z" fill={GREEN} opacity={0.3} />
        <path d="M 540 820 L 300 1500 L 780 1500 Z M 350 1360 Q 540 1310 730 1380 M 390 1230 Q 540 1190 690 1240 M 430 1100 Q 540 1070 650 1110 M 470 980 Q 540 965 610 990" fill="none" stroke={GREEN} strokeWidth={6} filter="url(#cg)" />
        {Array.from({length: 26}).map((_, i) => { const yy = 940 + rnd(i + 3) * 540; const half = (yy - 820) * 0.35; return <circle key={i} cx={540 + (rnd(i + 7) - 0.5) * 2 * half} cy={yy} r={11} fill={[RED, GD, '#FFFFFF'][i % 3]} filter="url(#cg)" />; })}
        <path d="M 540 740 L 560 795 L 618 800 L 572 835 L 588 892 L 540 860 L 492 892 L 508 835 L 462 800 L 520 795 Z" fill={GD} filter="url(#cg)" />
        <circle cx={540} cy={815} r={140} fill="url(#cr)" />
        <path d="M 515 1500 L 515 1570 L 565 1570 L 565 1500" fill="none" stroke={GD} strokeWidth={6} />
        <g transform="translate(800 1620)"><rect x={-110} y={-110} width={220} height={170} rx={12} fill={RED} stroke={GD} strokeWidth={6} /><rect x={-16} y={-110} width={32} height={170} fill={GREEN} /><rect x={-125} y={-150} width={250} height={50} rx={10} fill={RED} stroke={GD} strokeWidth={6} /><path d="M 0 -150 C -60 -220 -100 -165 0 -150 C 100 -165 60 -220 0 -150 Z" fill={GREEN} stroke={GD} strokeWidth={5} /></g>
        <g transform="translate(270 1650) scale(0.7)"><rect x={-110} y={-110} width={220} height={170} rx={12} fill={GREEN} stroke={GD} strokeWidth={6} /><rect x={-16} y={-110} width={32} height={170} fill={RED} /><rect x={-125} y={-150} width={250} height={50} rx={10} fill={GREEN} stroke={GD} strokeWidth={6} /><path d="M 0 -150 C -60 -220 -100 -165 0 -150 C 100 -165 60 -220 0 -150 Z" fill={RED} stroke={GD} strokeWidth={5} /></g>
      </svg>
      <AbsoluteFill style={{alignItems: 'center', flexDirection: 'column', paddingTop: 150}}>
        <div style={{fontFamily: 'JetBrains Mono', fontWeight: 700, fontSize: 46, letterSpacing: 16, color: GD}}>{X.ep}</div>
        <div style={{fontFamily: 'Anton', fontSize: 150, lineHeight: 1, color: '#FBEFD9', marginTop: 16, letterSpacing: 3, textShadow: '0 10px 0 #000'}}>{X.t1}</div>
        <div style={{fontFamily: 'Anton', fontSize: 210, lineHeight: 1, color: RED, textShadow: '0 0 50px rgba(232,72,60,0.7), 0 12px 0 #000'}}>{X.t2}</div>
        <div style={{marginTop: 14, fontFamily: 'Fredoka', fontWeight: 700, fontSize: 38, color: '#1c0d16', background: '#FFDD33', padding: '10px 32px', borderRadius: 50, border: '5px solid #000', transform: 'rotate(-2deg)'}}>{X.tag}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
