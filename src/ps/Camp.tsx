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
const P = 0.3879, PH = 0.024; // music beat grid (Rocket, ~155 BPM)
const B = (b: number) => PH + b * P;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const GREEN = '#12A05A', SKY = '#4FC3E8', GOLD = '#F5C044';
const HEAD: React.CSSProperties = {fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontStretch: '125%', fontVariationSettings: "'wdth' 125, 'wght' 900", letterSpacing: '-0.01em'};
const BODY = '"Inter Tight", sans-serif';
const sp = (t: number, at: number, damping = 13, stiffness = 180) => spring({frame: Math.round((t - at) * FPS), fps: FPS, config: {damping, stiffness}});
const eout = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
const eio = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.bezier(0.65, 0, 0.35, 1)});

type Clip = {k: string; src: number};
type Shot = {a: number; b: number; layout: 'full' | 'stack' | 'side'; c: Clip[]; word?: string; section?: string; bright?: number; title?: boolean};
const S8 = (i: number) => [20 + i * 8, 28 + i * 8] as const;
const sh = (i: number, layout: Shot['layout'], c: [string, number][], word: string, section?: string, bright?: number): Shot => ({a: S8(i)[0], b: S8(i)[1], layout, c: c.map(([k, src]) => ({k, src})), word, section, bright});
const SHOTS: Shot[] = [
  {a: 0, b: 12, layout: 'full', c: [{k: 'c1ea9b25', src: 3}]},
  {a: 12, b: 20, layout: 'stack', c: [{k: '1d70c6dd', src: 0.2}, {k: 'bbebbe2c', src: 0}], title: true},
  sh(0, 'stack', [['3a3cf674', 6], ['ba52eed6', 3]], 'TEAMWORK', 'OUTDOOR CHALLENGES'),
  sh(1, 'full', [['eb94ee74', 0.3]], 'COURAGE'),
  sh(2, 'full', [['867ec0d7', 12]], 'STRATEGY'),
  sh(3, 'stack', [['750b4c0f', 6], ['3b8905d5', 1]], 'STRENGTH'),
  sh(4, 'stack', [['b9d4469f', 0.5], ['db08368c', 2]], 'SUPPORT'),
  sh(5, 'side', [['dbd5cce4', 12], ['13c01eb5', 3]], 'FOCUS'),
  sh(6, 'stack', [['62cefff2', 0.2], ['62cefff2', 6.5]], 'TRUST', 'WATER GAMES'),
  sh(7, 'stack', [['32655631', 22], ['c78f206f', 6]], 'FUN', 'TRADITIONAL GAMES'),
  sh(8, 'stack', [['32655631', 48], ['c78f206f', 20]], 'LAUGHTER'),
  sh(9, 'stack', [['de8eafee', 3], ['de8eafee', 18]], 'SURVIVAL', 'JUNGLE & CAMPING'),
  sh(10, 'stack', [['319ab637', 0.5], ['319ab637', 6.5]], 'ADVENTURE', undefined, 1.12),
  sh(11, 'side', [['0d7f081f', 4], ['4f0f80a5', 1]], 'COMMUNICATION', 'INDOOR ACTIVITIES', 1.1),
  sh(12, 'stack', [['cbb11463', 0.3], ['b8876bdd', 0.5]], 'CREATIVITY'),
  sh(13, 'stack', [['196a14ef', 1], ['4da8952c', 4]], 'TOGETHER', 'DINNER & EVENTS'),
  sh(14, 'side', [['494eddbb', 2], ['0786f58c', 10]], 'SPIRIT', 'NIGHT ACTIVITIES', 1.25),
];
const PHOTOS: [string, string][] = [
  ['g1', 'SARAWAK VOLUNTEERS'], ['g2', 'ADTEC JTM KOTA SAMARAHAN'], ['g3', 'SK EMPILA'], ['g4', 'SMK LINGGA'], ['g5', 'YSIS KUCHING'],
  ['g6', 'JABATAN MUFTI SARAWAK'], ['g7', 'MAJLIS DAERAH LUNDU'], ['g8', 'SM AL-AMIN'], ['g9', 'FACA UNIMAS'], ['g10', 'TM SARAWAK'],
  ['g11', 'TOASTMASTERS KUCHING'], ['g12', 'BEL-AIR TRAVEL GROUP'], ['g13', 'ZURICH KUCHING'], ['g14', 'JKKK TAMAN IMPIAN'], ['g15', 'SMK TEBAKANG'],
  ['g16', 'ANGKATAN PERTAHANAN AWAM'], ['g17', 'JABATAN PREMIER SARAWAK'], ['g18', 'SUKMA SARAWAK 2024'], ['g19', 'PEJABAT MARA SRI AMAN'], ['g20', 'IADA SAMARAHAN'],
  ['g21', 'ST. JOSEPH PRIVATE SCHOOL'], ['g22', 'BNI EMINENCE KUCHING'], ['g23', 'HOSPITAL SENTOSA KUCHING'],
];
const GROUPS: [string, string][][] = [];
for (let i = 0; i < PHOTOS.length; i += 3) GROUPS.push(PHOTOS.slice(i, i + 3));
const PH0 = 140, PH_LEN = 6, MOSAIC = PH0 + GROUPS.length * PH_LEN, END0 = MOSAIC + 10, END1 = END0 + 26;
export const CAMP_DUR = B(END1);

/* ── media layer: 'full' = one vertical clip; 'stack' = two clips top/bottom; 'side' = two vertical clips side by side ── */
const vid = (c: Clip, style: React.CSSProperties) => <OffthreadVideo src={staticFile(`ps/${c.k}.mp4`)} startFrom={Math.round(c.src * FPS)} volume={0} style={style} />;
const Panel: React.FC<{c: Clip; x: number; y: number; w: number; h: number; lt: number; delay: number; dir: [number, number]; grade: string}> = ({c, x, y, w, h, lt, delay, dir, grade}) => {
  const p = sp(lt, delay, 16, 170);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', borderRadius: 26, boxShadow: '0 20px 50px rgba(0,0,0,0.45)', transform: `translate(${(1 - p) * dir[0]}px, ${(1 - p) * dir[1]}px)`}}>
      {vid(c, {width: '100%', height: '100%', objectFit: 'cover', filter: grade, transform: `scale(${1.06 + 0.05 * Math.min(1, lt / 3)})`})}
    </div>
  );
};
const Media: React.FC<{s: Shot}> = ({s}) => {
  const lt = useCurrentFrame() / FPS;
  const d = B(s.b) - B(s.a);
  const p = eout(lt, 0, 0.3);
  const grade = `brightness(${s.bright ?? 1.04}) contrast(1.06) saturate(1.22)`;
  const G = 18;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 50% 40%, #1d5a48 0%, #08140f 75%)', overflow: 'hidden'}}>
      {s.layout === 'full' ? (
        <AbsoluteFill style={{transform: `scale(${interpolate(p, [0, 1], [1.22, 1]) * (1 + 0.05 * (lt / d))}) rotate(${(1 - p) * -2}deg)`, filter: p < 0.98 ? `blur(${(1 - p) * 18}px)` : undefined}}>
          {vid(s.c[0], {width: '100%', height: '100%', objectFit: 'cover', filter: grade})}
        </AbsoluteFill>
      ) : s.layout === 'stack' ? (
        <>
          <Panel c={s.c[0]} x={G} y={G} w={1080 - 2 * G} h={942 - G} lt={lt} delay={0} dir={[-1100, 0]} grade={grade} />
          <Panel c={s.c[1]} x={G} y={960 + G / 2} w={1080 - 2 * G} h={942 - G} lt={lt} delay={0.08} dir={[1100, 0]} grade={grade} />
        </>
      ) : (
        <>
          <Panel c={s.c[0]} x={G} y={G} w={540 - G * 1.5} h={1920 - 2 * G} lt={lt} delay={0} dir={[0, -1950]} grade={grade} />
          <Panel c={s.c[1]} x={540 + G / 2} y={G} w={540 - G * 1.5} h={1920 - 2 * G} lt={lt} delay={0.08} dir={[0, 1950]} grade={grade} />
        </>
      )}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0) 22%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.45) 100%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 40% at 85% 15%, rgba(255,190,110,0.9), rgba(255,190,110,0) 70%)', mixBlendMode: 'screen', opacity: 0.7 * (1 - eout(lt, 0, 0.45))}} />
      {s.section && lt < 0.2 ? <AbsoluteFill style={{background: '#fff', opacity: 0.85 * (1 - lt / 0.2)}} /> : null}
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
        <div style={{position: 'absolute', top: s.layout === 'stack' ? 900 : 1450, left: 0, right: 0}}>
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

/* ── trusted by: 3 framed photos per screen, then a mosaic of all of them ── */
const PhotoTrio: React.FC<{g: [string, string][]}> = ({g}) => {
  const lt = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      {g.map(([f, name], i) => {
        const side = i % 2 ? 1 : -1;
        const p = sp(lt, i * 0.1, 15, 160);
        return (
          <div key={f} style={{position: 'absolute', top: 360 + i * 500, left: 90, width: 900, height: 470, transform: `translateX(${(1 - p) * side * 1100}px) rotate(${(1 - p) * side * 6 + side * 0.8}deg)`}}>
            <div style={{position: 'absolute', inset: 0, padding: 10, background: '#fff', borderRadius: 16, boxShadow: '0 26px 60px rgba(0,0,0,0.5)'}}>
              <div style={{width: '100%', height: '100%', overflow: 'hidden', borderRadius: 8, position: 'relative'}}>
                <Img src={staticFile(`ps/img/${f}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 + lt * 0.03})`}} />
                <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '40px 20px 14px', background: 'linear-gradient(transparent, rgba(0,0,0,0.8))'}}>
                  <div style={{...HEAD, fontSize: name.length > 20 ? 34 : 40, color: '#fff', textAlign: 'center', opacity: eout(lt, 0.25 + i * 0.1, 0.55 + i * 0.1)}}>{name}</div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
      {lt < 0.1 ? <AbsoluteFill style={{background: '#fff', opacity: 0.5 * (1 - lt / 0.1)}} /> : null}
    </AbsoluteFill>
  );
};
const Mosaic: React.FC = () => {
  const lt = useCurrentFrame() / FPS;
  const cols = 4, w = 250, h = 160, gap = 12;
  const z = interpolate(eio(lt, 0, 2.2), [0, 1], [1.6, 1]);
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: (1080 - (cols * w + (cols - 1) * gap)) / 2, top: 520, display: 'grid', gridTemplateColumns: `repeat(${cols}, ${w}px)`, gap, transform: `scale(${z})`, transformOrigin: '50% 40%'}}>
        {PHOTOS.map(([f], i) => {
          const p = sp(lt, i * 0.03, 14, 200);
          return <div key={f} style={{width: w, height: h, borderRadius: 10, overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,0.4)', transform: `scale(${p})`}}><Img src={staticFile(`ps/img/${f}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>;
        })}
        <div style={{width: w, height: h, borderRadius: 10, background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center', ...HEAD, fontSize: 44, color: '#fff', transform: `scale(${sp(lt, 0.8, 10)})`}}>+ YOU?</div>
      </div>
    </AbsoluteFill>
  );
};
const Trusted: React.FC = () => {
  const lt = useCurrentFrame() / FPS;
  const mos = B(MOSAIC) - B(PH0);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 50% 40%, #1d5a48 0%, #0a1d17 70%)'}}>
      <div style={{position: 'absolute', top: 150, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 40, letterSpacing: 14, color: SKY, opacity: eout(lt, 0.1, 0.5), marginBottom: 8}}>TRUSTED BY</div>
        <Kinetic text={lt < mos ? 'SCHOOLS & ORGANISATIONS' : '20+ ORGANISATIONS'} lt={lt < mos ? lt : lt - mos} at0={0.15} size={52} stagger={0.02} />
      </div>
      {GROUPS.map((g, i) => (
        <Sequence key={i} from={Math.round((B(PH0 + i * PH_LEN) - B(PH0)) * FPS)} durationInFrames={Math.round(PH_LEN * P * FPS) + 2}>
          <PhotoTrio g={g} />
        </Sequence>
      ))}
      <Sequence from={Math.round(mos * FPS)}><Mosaic /></Sequence>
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
        {['hrdcorp'].map((f, i) => <Img key={f} src={staticFile(`ps/img/${f}.png`)} style={{height: 210, transform: `scale(${sp(lt, 2.4 + i * 0.25, 11)})`}} />)}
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
  const pulse = t > B(12) && t < B(PH0) ? 1 + 0.015 * Math.exp(-((beatK % 2) * P) * 9) : 1;
  const sfx: {t: number; s: string; v: number}[] = [
    {t: B(0) + 0.1, s: 'whoosh_organic', v: 0.35}, {t: B(0) + 0.35, s: 'heaven_bells', v: 0.18},
    {t: B(12) - 0.08, s: 'whoosh_fast', v: 0.4}, {t: B(12), s: 'boom', v: 0.35},
    ...SHOTS.slice(2).map((s, i) => ({t: B(s.a) - 0.08, s: s.section ? 'whoosh_fast' : i % 2 ? 'whoosh_short_a' : 'whoosh_short_b', v: s.section ? 0.35 : 0.22})),
    ...SHOTS.filter((s) => s.section).map((s) => ({t: B(s.a) + 0.02, s: 'boom', v: 0.2})),
    ...SHOTS.filter((s) => s.word).map((s) => ({t: B(s.a) + 0.18, s: 'pop', v: 0.16})),
    {t: B(PH0) - 1.6, s: 'riser', v: 0.25},
    ...GROUPS.flatMap((g, i) => g.map((_, j) => ({t: B(PH0 + i * PH_LEN) + j * 0.1, s: j ? 'whoosh_short_a' : 'shutter', v: j ? 0.18 : 0.35}))),
    {t: B(MOSAIC) - 0.05, s: 'boom', v: 0.3}, {t: B(MOSAIC) + 0.1, s: 'riser', v: 0.15},
    {t: B(END0) - 0.1, s: 'whoosh_slide', v: 0.35},
    {t: B(END0) + 2.4, s: 'ping', v: 0.3},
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
            <Audio src={staticFile(`ps/${s.c[0].k}.mp4`)} startFrom={Math.round(s.c[0].src * FPS)} volume={0.12} />
          </Sequence>
        ))}
      </AbsoluteFill>
      <Sequence from={0} durationInFrames={Math.round(B(12) * FPS)}><Intro /></Sequence>
      <Sequence from={Math.round(B(PH0) * FPS)} durationInFrames={Math.round((B(END0) - B(PH0)) * FPS) + 1}><Trusted /></Sequence>
      <Sequence from={Math.round(B(END0) * FPS)}><EndCard /></Sequence>
      {/* film grain + vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.35) 100%)', pointerEvents: 'none'}} />
      <Audio src={staticFile('music/rocket.mp3')} volume={(f) => music * interpolate(f / FPS, [0, 0.4, CAMP_DUR - 2.2, CAMP_DUR], [0.6, 1, 1, 0], cl)} />
      {sfx.map((x, i) => <Sequence key={i} from={Math.max(0, Math.round(x.t * FPS))} layout="none"><Audio src={staticFile(`sfx/${x.s}.mp3`)} volume={x.v} /></Sequence>)}
    </AbsoluteFill>
  );
};
