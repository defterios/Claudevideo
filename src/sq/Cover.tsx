import React from 'react';
import {AbsoluteFill, Img, continueRender, delayRender, staticFile} from 'remotion';

if (typeof document !== 'undefined') {
  const h = delayRender('sq cover fonts');
  Promise.all([
    new FontFace('Archivo', `url(${staticFile('fonts/Archivo-Variable.woff2')}) format('woff2')`, {weight: '100 900', stretch: '62% 125%'}).load(),
    new FontFace('Bodoni Moda', `url(${staticFile('fonts/BodoniModa-normal.woff2')}) format('woff2')`, {weight: '400 900'}).load(),
    new FontFace('Inter Tight', `url(${staticFile('fonts/InterTight-Variable.woff2')}) format('woff2')`, {weight: '100 900'}).load(),
  ]).then((l) => { l.forEach((f) => document.fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
}
const LIME = '#C8FF2E';
const DRUK: React.CSSProperties = {fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontStretch: '125%', fontVariationSettings: "'wdth' 125, 'wght' 900", letterSpacing: '-0.02em'};
const Portia: React.FC<{children: React.ReactNode; size: number; color?: string}> = ({children, size, color = '#fff'}) => (
  <span style={{display: 'inline-block', fontFamily: '"Bodoni Moda", serif', fontWeight: 600, fontSize: size, lineHeight: 1, color, letterSpacing: size * 0.16, transform: 'scaleX(0.55)', whiteSpace: 'nowrap', textShadow: '0 4px 18px rgba(0,0,0,0.75)'}}>{children}</span>
);

/** TikTok / Reels cover 1080x1920 — title and subject kept inside the 3:4 (TikTok) and 4:5 (IG) grid crops */
export const SquatCover: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Img src={staticFile('sq/img/cover_squat.png')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 50%', filter: 'brightness(0.95) contrast(1.05) saturate(1.1)'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,60,80,0.25), rgba(10,60,80,0.15))', mixBlendMode: 'soft-light'}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.75) 22%, rgba(0,0,0,0) 42%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.8) 100%)'}} />
    {/* bar-path guide over the lifter */}
    <div style={{position: 'absolute', left: 560, top: 800, height: 880, borderLeft: `6px dashed ${LIME}`, filter: 'drop-shadow(0 0 10px rgba(200,255,46,0.9))', opacity: 0.9}} />
    <div style={{position: 'absolute', left: 585, top: 830, padding: '10px 20px', borderRadius: 14, background: 'rgba(10,10,12,0.8)', border: `3px solid ${LIME}`, ...DRUK, fontSize: 26, color: '#fff', whiteSpace: 'nowrap'}}><span style={{color: LIME}}>✓</span> BAR OVER MID-FOOT</div>
    {/* title */}
    <div style={{position: 'absolute', top: 300, left: 40, right: 40, textAlign: 'center'}}>
      <Portia size={110}>HOW TO</Portia>
      <div style={{...DRUK, fontSize: 168, lineHeight: 0.95, color: '#fff', textShadow: '0 10px 40px rgba(0,0,0,0.6)'}}>SQUAT</div>
      <div style={{display: 'inline-block', marginTop: 22, padding: '12px 30px', borderRadius: 60, background: LIME, ...DRUK, fontSize: 40, color: '#0b0b0d'}}>⏱ IN 60 SECONDS</div>
    </div>
    {/* host cut-out, bottom-left */}
    <Img src={staticFile('sq/img/cover_host_cut.png')} style={{position: 'absolute', left: 590, top: 930, width: 600, height: 1067, objectFit: 'cover', filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.6)) contrast(1.05)'}} />
    {/* checklist */}
    <div style={{position: 'absolute', top: 1180, left: 50, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14}}>
      {[['✓', 'SETUP', LIME], ['✓', 'BRACE', LIME], ['✗', '3 MISTAKES', '#FF4545']].map(([ic, t, c]) => (
        <div key={t} style={{padding: '12px 20px', borderRadius: 16, background: 'rgba(10,10,12,0.82)', border: `3px solid ${c}`, ...DRUK, fontSize: 28, color: '#fff', whiteSpace: 'nowrap'}}><span style={{color: c}}>{ic}</span> {t}</div>
      ))}
    </div>
  </AbsoluteFill>
);
