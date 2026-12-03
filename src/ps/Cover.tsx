import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';

if (typeof document !== 'undefined') {
  const h = delayRender('ps cover fonts');
  Promise.all([
    new FontFace('Archivo', `url(${staticFile('fonts/Archivo-Variable.woff2')}) format('woff2')`, {weight: '100 900', stretch: '62% 125%'}).load(),
    new FontFace('Inter Tight', `url(${staticFile('fonts/InterTight-Variable.woff2')}) format('woff2')`, {weight: '100 900'}).load(),
  ]).then((l) => { l.forEach((f) => document.fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
}
const GREEN = '#12A05A', GOLD = '#F5C044', SKY = '#4FC3E8';
const HEAD: React.CSSProperties = {fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontStretch: '125%', fontVariationSettings: "'wdth' 125, 'wght' 900"};
const TILES: [string, string][] = [['f_1d70c6dd', 'GIANT BALL'], ['f_62cefff2', 'WATER GAMES'], ['f_b9d4469f', 'GREAT WALL'], ['f_32655631', 'TRADITIONAL'], ['f_de8eafee', 'JUNGLE SURVIVAL'], ['f_eb94ee74', 'MONKEY BAR']];

/** TikTok / Reels / Facebook cover 1080x1920 — key content inside the 3:4 and 4:5 grid crops */
export const CampCover: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 100% 70% at 50% 45%, #1f6a52 0%, #0a1d17 75%)'}}>
    <div style={{position: 'absolute', top: 250, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div style={{padding: '18px 30px', borderRadius: 26, background: 'rgba(255,255,255,0.95)', boxShadow: '0 16px 40px rgba(0,0,0,0.4)'}}>
        <Img src={staticFile('ps/img/logo.png')} style={{width: 520, display: 'block'}} />
      </div>
    </div>
    <div style={{position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', lineHeight: 0.95}}>
      <div style={{...HEAD, fontSize: 132, color: '#fff', textShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>TEAM</div>
      <div style={{...HEAD, fontSize: 132, color: GOLD, textShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>BUILDING</div>
    </div>
    <div style={{position: 'absolute', top: 760, left: 50, right: 50, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16}}>
      {TILES.map(([f, label], i) => (
        <div key={f} style={{position: 'relative', height: 330, borderRadius: 20, overflow: 'hidden', border: '5px solid #fff', boxShadow: '0 16px 34px rgba(0,0,0,0.45)', transform: `rotate(${[-2, 1.5, -1, 1, -1.5, 2][i]}deg)`}}>
          <Img src={staticFile(`ps/img/${f}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '30px 8px 10px', background: 'linear-gradient(transparent, rgba(0,0,0,0.8))', ...HEAD, fontSize: 24, color: '#fff', textAlign: 'center'}}>{label}</div>
        </div>
      ))}
    </div>
    <div style={{position: 'absolute', top: 1470, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 22, alignItems: 'center'}}>
      <div style={{...HEAD, fontSize: 38, color: '#0a1d17', background: GOLD, padding: '16px 30px', borderRadius: 50, boxShadow: '0 10px 30px rgba(0,0,0,0.35)'}}>TRUSTED BY 20+ ORGANISATIONS</div>
    </div>
    <div style={{position: 'absolute', top: 1580, left: 0, right: 0, textAlign: 'center', fontFamily: '"Inter Tight", sans-serif', fontWeight: 700, fontSize: 38, letterSpacing: 8, color: SKY}}>SEMATAN · SARAWAK</div>
  </AbsoluteFill>
);
