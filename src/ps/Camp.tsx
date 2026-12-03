import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';

if (typeof document !== 'undefined') {
  const h = delayRender('ps fonts');
  Promise.all([
    new FontFace('Archivo', `url(${staticFile('fonts/Archivo-Variable.woff2')}) format('woff2')`, {weight: '100 900', stretch: '62% 125%'}).load(),
    new FontFace('Inter Tight', `url(${staticFile('fonts/InterTight-Variable.woff2')}) format('woff2')`, {weight: '100 900'}).load(),
  ]).then((l) => { l.forEach((f) => document.fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
}

const FPS = 30;
const P = 0.4415, PH = 0.02; // music beat grid (136 BPM)
const B = (b: number) => PH + b * P;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const GREEN = '#12A05A', SKY = '#4FC3E8', GOLD = '#F5C044';
const HEAD: React.CSSProperties = {fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontStretch: '125%', fontVariationSettings: "'wdth' 125, 'wght' 900", letterSpacing: '-0.01em'};
const BODY = '"Inter Tight", sans-serif';
const sp = (t: number, at: number, damping = 13, stiffness = 180) => spring({frame: Math.round((t - at) * FPS), fps: FPS, config: {damping, stiffness}});
const eout = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
const eio = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.bezier(0.65, 0, 0.35, 1)});

type Shot = {a: number; b: number; k: string; src: number; wide?: boolean; word?: string; section?: string; bright?: number; title?: boolean};
const SHOTS: Shot[] = [
  {a: 0, b: 8, k: 'bbebbe2c', src: 0, wide: true},
  {a: 8, b: 12, k: '1d70c6dd', src: 0.2, wide: true, title: true},
  {a: 12, b: 16, k: '3a3cf674', src: 6, section: 'OUTDOOR CHALLENGES', word: 'TEAMWORK'},
  {a: 16, b: 20, k: 'ba52eed6', src: 3, wide: true, word: 'STRATEGY'},
  {a: 20, b: 24, k: '867ec0d7', src: 12, word: 'FOCUS'},
  {a: 24, b: 28, k: '1d70c6dd', src: 6, wide: true, word: 'ENERGY'},
  {a: 28, b: 32, k: '62cefff2', src: 0.2, wide: true, section: 'WATER GAMES', word: 'TRUST'},
  {a: 32, b: 36, k: '62cefff2', src: 6.5, wide: true, word: 'COURAGE'},
  {a: 36, b: 40, k: '32655631', src: 22, wide: true, section: 'TRADITIONAL GAMES', word: 'FUN'},
  {a: 40, b: 44, k: 'c78f206f', src: 6, wide: true, word: 'TOGETHER'},
  {a: 44, b: 48, k: '32655631', src: 48, wide: true, word: 'LAUGHTER'},
  {a: 48, b: 52, k: 'cbb11463', src: 0.3, wide: true, section: 'INDOOR ACTIVITIES', word: 'COMMUNICATION'},
  {a: 52, b: 56, k: '4f0f80a5', src: 1, word: 'CREATIVITY', bright: 1.15},
  {a: 56, b: 60, k: 'b8876bdd', src: 0.5, word: 'IDEAS'},
  {a: 60, b: 64, k: '0786f58c', src: 10, word: 'SPIRIT', bright: 1.35},
];
const PHOTOS = [['g1', 'SARAWAK VOLUNTEERS'], ['g2', 'ADTEC JTM KOTA SAMARAHAN'], ['g3', 'SK EMPILA'], ['g4', 'SMK LINGGA'], ['g5', 'YSIS KUCHING']];
const PH0 = 64, PH_LEN = 4, END0 = PH0 + PHOTOS.length * PH_LEN, END1 = END0 + 22;
export const CAMP_DUR = B(END1);

/* ── media layer: vertical clips fill the frame; wide clips sit on a blurred copy of themselves ── */
const Media: React.FC<{s: Shot}> = ({s}) => {
  const lt = useCurrentFrame() / FPS;
  const d = B(s.b) - B(s.a);
  const p = eout(lt, 0, 0.32);
  const zoom = interpolate(p, [0, 1], [1.22, 1]) * (1 + 0.05 * (lt / d));
  const blur = (1 - p) * 18;
  const grade = `brightness(${s.bright ?? 1.04}) contrast(1.06) saturate(1.22)`;
  const vid = (style: React.CSSProperties) => <OffthreadVideo src={staticFile(`ps/${s.k}.mp4`)} startFrom={Math.round(s.src * FPS)} volume={0} style={style} />;
  return (
    <AbsoluteFill style={{background: '#0d1210', overflow: 'hidden'}}>
      {s.wide ? (
        <>
          {vid({position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `blur(40px) brightness(0.55) saturate(1.3)`, transform: 'scale(1.2)'})}
          <div style={{position: 'absolute', left: (1080 - 1500) / 2, top: 960 - 422, width: 1500, height: 844, transform: `scale(${zoom}) rotate(${(1 - p) * -2}deg)`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined}}>
            {vid({width: '100%', height: '100%', objectFit: 'cover', filter: grade})}
          </div>
        </>
      ) : (
        <AbsoluteFill style={{transform: `scale(${zoom}) rotate(${(1 - p) * -2}deg)`, filter: blur > 0.4 ? `blur(${blur}px)` : undefined}}>
          {vid({width: '100%', height: '100%', objectFit: 'cover', filter: grade})}
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.6) 100%)'}} />
      {/* light leak on each cut */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 40% at 85% 15%, rgba(255,190,110,0.9), rgba(255,190,110,0) 70%)', mixBlendMode: 'screen', opacity: 0.8 * (1 - eout(lt, 0, 0.5))}} />
      {s.section && lt < 0.22 ? <AbsoluteFill style={{background: '#fff', opacity: 0.85 * (1 - lt / 0.22)}} /> : null}
    </AbsoluteFill>
  );
};

/* ── typography ── */
const Kinetic: React.FC<{text: string; lt: number; at0: number; size: number; color?: string; stagger?: number; style?: React.CSSProperties}> = ({text, lt, at0, size, color = '#fff', stagger = 0.035, style}) => {
  let n = 0;
  return (
    <div style={{display: 'flex', justifyContent: 'center', flexWrap: 'wrap', columnGap: size * 0.28, ...style}}>
      {text.split(' ').map((word, wi) => (
        <span key={wi} style={{display: 'inline-flex', whiteSpace: 'nowrap'}}>
          {word.split('').map((ch, i) => {
            const p = sp(lt, at0 + n++ * stagger, 12, 200);
            return <span key={i} style={{...HEAD, display: 'inline-block', fontSize: size, lineHeight: 1.05, color, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * size * 0.7}px) scale(${0.6 + 0.4 * p})`, filter: p < 0.97 ? `blur(${(1 - p) * 8}px)` : undefined, textShadow: '0 8px 30px rgba(0,0,0,0.45)'}}>{ch}</span>;
          })}
        </span>
      ))}
    </div>
  );
};

const ShotText: React.FC<{s: Shot}> = ({s}) => {
  const lt = useCurrentFrame() / FPS;
  const d = B(s.b) - B(s.a);
  const out = eio(lt, d - 0.18, d);
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      {s.title ? (
        <div style={{position: 'absolute', top: 170, left: 0, right: 0, textAlign: 'center'}}>
          <Kinetic text="TEAM" lt={lt} at0={0.02} size={190} />
          <Kinetic text="BUILDING" lt={lt} at0={0.2} size={150} color={GOLD} />
          <div style={{marginTop: 26, fontFamily: BODY, fontWeight: 600, fontSize: 40, letterSpacing: 10, color: '#fff', opacity: eout(lt, 0.7, 1.1)}}>AT PUTRA SENTOSA</div>
        </div>
      ) : null}
      {s.section ? (
        <div style={{position: 'absolute', top: 230, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
          <div style={{position: 'relative', overflow: 'hidden', padding: '16px 34px', borderRadius: 60, background: 'rgba(10,20,16,0.55)', border: '2px solid rgba(255,255,255,0.35)', backdropFilter: 'blur(10px)', transform: `translateY(${(1 - sp(lt, 0.05)) * -80}px)`, opacity: Math.min(1, sp(lt, 0.05) * 1.6)}}>
            <div style={{position: 'absolute', top: 0, bottom: 0, width: 120, left: interpolate(lt, [0.3, 1.1], [-150, 900], cl), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)', transform: 'skewX(-20deg)'}} />
            <div style={{...HEAD, fontSize: 46, color: '#fff'}}><span style={{color: SKY}}>●</span> {s.section}</div>
          </div>
        </div>
      ) : null}
      {s.word ? (
        <div style={{position: 'absolute', top: 1450, left: 0, right: 0}}>
          <Kinetic text={s.word} lt={lt} at0={0.12} size={s.word.length > 10 ? 84 : 110} />
          <div style={{margin: '18px auto 0', width: 180 * eout(lt, 0.35, 0.7), height: 8, background: GREEN, borderRadius: 4}} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/* ── intro: logo reveal ── */
const Intro: React.FC = () => {
  const lt = useCurrentFrame() / FPS;
  const p = sp(lt, 0.15, 14, 120);
  const mask = eio(lt, 0.2, 1.3);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(0,0,0,${0.45 * (1 - eio(lt, 2.6, 3.4))})`}} />
      <div style={{position: 'absolute', top: 640, left: 70, right: 70, display: 'flex', justifyContent: 'center', opacity: 1 - eio(lt, 3.1, 3.5)}}>
        <div style={{padding: '40px 40px', borderRadius: 40, background: 'rgba(255,255,255,0.92)', boxShadow: '0 30px 80px rgba(0,0,0,0.45)', transform: `scale(${0.7 + 0.3 * p})`, opacity: Math.min(1, p * 1.5), clipPath: `inset(0 ${100 - mask * 100}% 0 0 round 40px)`}}>
          <Img src={staticFile('ps/img/logo.png')} style={{width: 860, display: 'block'}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: 1060, left: 0, right: 0, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 40, letterSpacing: 12, color: '#fff', opacity: eout(lt, 1.2, 1.7) * (1 - eio(lt, 3.1, 3.5)), textShadow: '0 4px 20px rgba(0,0,0,0.6)'}}>SEMATAN · SARAWAK</div>
    </AbsoluteFill>
  );
};

/* ── trusted by: framed group photos ── */
const Photo: React.FC<{i: number}> = ({i}) => {
  const lt = useCurrentFrame() / FPS;
  const [f, name] = PHOTOS[i];
  const side = i % 2 ? 1 : -1;
  const p = sp(lt, 0, 15, 150);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: 560, left: 60, width: 960, height: 640, padding: 14, background: '#fff', borderRadius: 18, boxShadow: '0 40px 90px rgba(0,0,0,0.5)', transform: `translateX(${(1 - p) * side * 900}px) rotate(${(1 - p) * side * 8 + side * -1.2}deg)`}}>
        <div style={{width: '100%', height: '100%', overflow: 'hidden', borderRadius: 8}}>
          <Img src={staticFile(`ps/img/${f}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 + lt * 0.04})`}} />
        </div>
      </div>
      {lt < 0.12 ? <AbsoluteFill style={{background: '#fff', opacity: 0.6 * (1 - lt / 0.12)}} /> : null}
      <div style={{position: 'absolute', top: 1260, left: 40, right: 40}}><Kinetic text={name} lt={lt} at0={0.25} size={name.length > 18 ? 56 : 70} stagger={0.02} /></div>
    </AbsoluteFill>
  );
};
const Trusted: React.FC = () => {
  const lt = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 50% 40%, #1d5a48 0%, #0a1d17 70%)'}}>
      <div style={{position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 44, letterSpacing: 14, color: SKY, opacity: eout(lt, 0.1, 0.5), marginBottom: 10}}>TRUSTED BY</div>
        <Kinetic text="SCHOOLS & ORGANISATIONS" lt={lt} at0={0.2} size={58} stagger={0.02} />
      </div>
      {PHOTOS.map((_, i) => (
        <Sequence key={i} from={Math.round((B(PH0 + i * PH_LEN) - B(PH0)) * FPS)} durationInFrames={Math.round(PH_LEN * P * FPS) + 2}>
          <Photo i={i} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/* ── end card ── */
const CONTACT: [string, string, string][] = [
  ['☎', '011-5414 2798', GREEN],
  ['f', 'Putra Sentosa Retreat Camp', '#1877F2'],
  ['@', 'putrasentosaretreatcamp@gmail.com', '#D9473B'],
  ['A', 'Also on Agoda · Sematan, Sarawak', '#5A3DB8'],
];
const EndCard: React.FC = () => {
  const lt = useCurrentFrame() / FPS;
  const lines = ['BOND.', 'PLAY.', 'GROW.'];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 100% 70% at 50% 35%, #ffffff 0%, #eaf6f1 60%, #cfe9df 100%)'}}>
      <div style={{position: 'absolute', top: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 26}}>
        {lines.map((w, i) => <Kinetic key={w} text={w} lt={lt} at0={0.1 + i * 0.35} size={64} color={[GREEN, SKY, '#16352b'][i]} stagger={0.03} style={{textShadow: 'none'}} />)}
      </div>
      <div style={{position: 'absolute', top: 380, left: 0, right: 0, display: 'flex', justifyContent: 'center', transform: `scale(${0.75 + 0.25 * sp(lt, 1.0, 14, 120)})`, opacity: eout(lt, 1.0, 1.5)}}>
        <Img src={staticFile('ps/img/logo.png')} style={{width: 820}} />
      </div>
      <div style={{position: 'absolute', top: 720, left: 80, right: 80, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 46, lineHeight: 1.35, color: '#16352b', opacity: eout(lt, 1.8, 2.3)}}>
        Team building · Leadership camps<br />School & corporate retreats
      </div>
      <div style={{position: 'absolute', top: 920, left: 0, right: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 70}}>
        {['hrdcorp', 'putra'].map((f, i) => <Img key={f} src={staticFile(`ps/img/${f}.png`)} style={{height: 210, transform: `scale(${sp(lt, 2.4 + i * 0.25, 11)})`}} />)}
      </div>
      <div style={{position: 'absolute', top: 1140, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{...HEAD, fontSize: 44, color: '#fff', padding: '22px 44px', borderRadius: 60, background: `linear-gradient(90deg, ${GREEN}, #0e7f63)`, boxShadow: '0 16px 40px rgba(18,160,90,0.4)', transform: `scale(${sp(lt, 3.1, 10) * (1 + 0.03 * Math.sin(lt * 6))})`}}>BOOK YOUR CAMP NOW</div>
      </div>
      <div style={{position: 'absolute', top: 1275, left: 150, right: 120, display: 'flex', flexDirection: 'column', gap: 14}}>
        {CONTACT.map(([icon, txt, col], i) => {
          const q = sp(lt, 3.5 + i * 0.18, 14);
          return (
            <div key={txt} style={{display: 'flex', alignItems: 'center', gap: 18, transform: `translateX(${(1 - q) * -120}px)`, opacity: Math.min(1, q * 1.5)}}>
              <div style={{width: 52, height: 52, borderRadius: 26, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BODY, fontWeight: 800, fontSize: icon.length > 1 ? 24 : 30, flexShrink: 0}}>{icon}</div>
              <div style={{fontFamily: BODY, fontWeight: 650, fontSize: txt.length > 30 ? 31 : 36, color: '#16352b', whiteSpace: 'nowrap'}}>{txt}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const CampPromo: React.FC<{music: number}> = ({music}) => {
  const t = useCurrentFrame() / FPS;
  // gentle beat pulse on downbeats during the montage
  const beatK = (t - PH) / P;
  const pulse = t > B(8) && t < B(PH0) ? 1 + 0.012 * Math.exp(-((beatK % 4) * P) * 8) : 1;
  const sfx: {t: number; s: string; v: number}[] = [
    {t: B(0) + 0.1, s: 'whoosh_organic', v: 0.35}, {t: B(0) + 0.35, s: 'heaven_bells', v: 0.18},
    {t: B(8) - 0.08, s: 'whoosh_fast', v: 0.4}, {t: B(8), s: 'boom', v: 0.35},
    ...SHOTS.slice(2).map((s, i) => ({t: B(s.a) - 0.08, s: s.section ? 'whoosh_fast' : i % 2 ? 'whoosh_short_a' : 'whoosh_short_b', v: s.section ? 0.35 : 0.22})),
    ...SHOTS.filter((s) => s.section).map((s) => ({t: B(s.a) + 0.02, s: 'boom', v: 0.2})),
    ...SHOTS.filter((s) => s.word).map((s) => ({t: B(s.a) + 0.18, s: 'pop', v: 0.16})),
    {t: B(PH0) - 1.6, s: 'riser', v: 0.25},
    ...PHOTOS.map((_, i) => ({t: B(PH0 + i * PH_LEN), s: 'shutter', v: 0.4})),
    {t: B(END0) - 0.1, s: 'whoosh_slide', v: 0.35},
    {t: B(END0) + 2.4, s: 'ping', v: 0.3}, {t: B(END0) + 2.65, s: 'ping', v: 0.28},
    {t: B(END0) + 3.1, s: 'snap_glassy', v: 0.3},
    ...[0, 1, 2, 3].map((i) => ({t: B(END0) + 3.5 + i * 0.18, s: 'click', v: 0.22})),
  ];
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${pulse})`}}>
        {SHOTS.map((s, i) => (
          <Sequence key={i} from={Math.round(B(s.a) * FPS)} durationInFrames={Math.round((B(s.b) - B(s.a)) * FPS) + 1}>
            <Media s={s} />
            <ShotText s={s} />
            {/* natural sound of the activity, low under the music */}
            <Audio src={staticFile(`ps/${s.k}.mp4`)} startFrom={Math.round(s.src * FPS)} volume={0.16} />
          </Sequence>
        ))}
      </AbsoluteFill>
      <Sequence from={0} durationInFrames={Math.round(B(8) * FPS)}><Intro /></Sequence>
      <Sequence from={Math.round(B(PH0) * FPS)} durationInFrames={Math.round((B(END0) - B(PH0)) * FPS) + 1}><Trusted /></Sequence>
      <Sequence from={Math.round(B(END0) * FPS)}><EndCard /></Sequence>
      {/* film grain + vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.35) 100%)', pointerEvents: 'none'}} />
      <Audio src={staticFile('music/life_of_riley.mp3')} volume={(f) => music * interpolate(f / FPS, [0, 0.4, CAMP_DUR - 2.2, CAMP_DUR], [0.6, 1, 1, 0], cl)} />
      {sfx.map((x, i) => <Sequence key={i} from={Math.max(0, Math.round(x.t * FPS))} layout="none"><Audio src={staticFile(`sfx/${x.s}.mp3`)} volume={x.v} /></Sequence>)}
    </AbsoluteFill>
  );
};
