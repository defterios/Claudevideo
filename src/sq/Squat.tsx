import React from 'react';
import {AbsoluteFill, Audio, Easing, Loop, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import data from './data.json';
import introWords from './intro_words.json';

if (typeof document !== 'undefined') {
  const h = delayRender('sq fonts');
  Promise.all([
    new FontFace('Anton', `url(${staticFile('fonts/Anton-400.woff2')}) format('woff2')`, {weight: '400'}).load(),
    new FontFace('Inter Tight', `url(${staticFile('fonts/InterTight-Variable.woff2')}) format('woff2')`, {weight: '100 900'}).load(),
    new FontFace('Archivo', `url(${staticFile('fonts/Archivo-Variable.woff2')}) format('woff2')`, {weight: '100 900', stretch: '62% 125%'}).load(),
    new FontFace('Bodoni Moda', `url(${staticFile('fonts/BodoniModa-normal.woff2')}) format('woff2')`, {weight: '400 900'}).load(),
  ]).then((l) => { l.forEach((f) => document.fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
}

const FPS = 30;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const LIME = '#C8FF2E', RED = '#FF4545';
const FONT = '"Inter Tight", sans-serif', DISP = 'Archivo, sans-serif';
/** Druk Wide look-alike (Archivo, widest + black) and a Portia look-alike (condensed high-contrast Bodoni) */
const DRUK: React.CSSProperties = {fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontStretch: '125%', fontVariationSettings: "'wdth' 125, 'wght' 900", letterSpacing: '-0.02em'};
const Portia: React.FC<{children: React.ReactNode; size: number; color?: string; style?: React.CSSProperties}> = ({children, size, color = '#fff', style}) => (
  <span style={{display: 'inline-block', fontFamily: '"Bodoni Moda", serif', fontWeight: 600, fontSize: size, lineHeight: 1, color, letterSpacing: size * 0.16, textShadow: '0 4px 18px rgba(0,0,0,0.75)', transform: 'scaleX(0.55)', transformOrigin: 'center', whiteSpace: 'nowrap', ...style}}>{children}</span>
);
type Wd = {w: string; s: number; e: number};
type Pg = {s: number; e: number; words: {w: string; s: number}[]};
const D = data as unknown as {voiceDur: number; words: Wd[]; pages: Pg[]};
const INTRO = 5.6;
const END = 2.8;
export const SQUAT_DUR = INTRO + D.voiceDur + END;
const sp = (t: number, at: number, damping = 13) => spring({frame: Math.round((t - at) * FPS), fps: FPS, config: {damping, stiffness: 190}});
const eio = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.bezier(0.65, 0, 0.35, 1)});
const eout = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
/** absolute time of the n-th VO word */
const at = (w: string, n = 0) => {
  const k = w.toLowerCase();
  const hits = D.words.filter((x) => x.w.toLowerCase().replace(/[^a-z0-9-]/g, '') === k);
  return INTRO + ((hits[n] ?? hits[0])?.s ?? 0);
};

/* ── cinematic grade ── */
const LUMA: Record<string, number> = {'94397535': 74, '50dad61d': 99, '1468e698': 89, '7bb04432': 115, '20e8fc9c': 116, '44beb7f3': 125, '51cb0222': 116, '7c76539d': 130, '4eb0c166': 96, cf7f8a4a: 107, '59776fbc': 84, d9315db0: 98, '89efc56d': 109, '46185be7': 121, '2d05882f': 115, '41e7a0b5': 116};
const gradeFilter = (k: string) => {
  const e = Math.min(1.22, Math.max(0.86, Math.pow(100 / (LUMA[k] ?? 100), 0.6)));
  return `brightness(${e.toFixed(3)}) contrast(1.16) saturate(1.25)`;
};
/** teal shadows / warm skin split-tone, applied over footage only */
const Grade: React.FC = () => (
  <>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,70,85,0.55) 0%, rgba(10,60,80,0.45) 100%)', mixBlendMode: 'soft-light'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 42%, rgba(255,150,80,0.35) 0%, rgba(255,150,80,0) 70%)', mixBlendMode: 'soft-light'}} />
  </>
);
/** film grain + vignette over everything */
const FilmLook: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.09, mixBlendMode: 'overlay'}}>
        <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 97} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
    </AbsoluteFill>
  );
};

/* ── media ── */
const Clip: React.FC<{k: string; src: number; rate?: number; zoom?: number; ox?: number; oy?: number}> = ({k, src, rate = 1, zoom = 1.06, ox = 50, oy = 50}) => {
  const lt = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile(`sq/${k}.mp4`)} startFrom={Math.round(src * FPS)} playbackRate={rate} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${ox}% ${oy}%`, transform: `scale(${zoom + lt * 0.015})`, transformOrigin: `${ox}% ${oy}%`, filter: gradeFilter(k)}} />
      <Grade />
    </AbsoluteFill>
  );
};
/** shot block with a premium entrance (zoom-blur + light leak) */
const Block: React.FC<{a: number; b: number; children: React.ReactNode; flash?: boolean}> = ({a, b, children, flash}) => (
  <Sequence from={Math.round(a * FPS)} durationInFrames={Math.max(1, Math.round((b - a) * FPS)) + 8}>
    <BlockInner flash={flash}>{children}</BlockInner>
  </Sequence>
);
const BlockInner: React.FC<{children: React.ReactNode; flash?: boolean}> = ({children, flash}) => {
  const lt = useCurrentFrame() / FPS;
  const p = eout(lt, 0, 0.3);
  return (
    <AbsoluteFill style={{opacity: Math.min(1, p * 1.8), transform: `scale(${interpolate(p, [0, 1], [1.1, 1])})`, filter: p < 0.97 ? `blur(${(1 - p) * 16}px)` : undefined}}>
      {children}
      {flash && lt < 0.3 ? <AbsoluteFill style={{background: 'linear-gradient(120deg, rgba(255,255,255,0.9), rgba(200,255,46,0.35))', opacity: 0.7 * (1 - lt / 0.3), mixBlendMode: 'screen'}} /> : null}
    </AbsoluteFill>
  );
};

/* ── typography ── */
const KWords: React.FC<{text: string; lt: number; at0: number; size: number; color?: string; hi?: string; font?: string; stagger?: number}> = ({text, lt, at0, size, color = '#fff', hi, font = DISP, stagger = 0.06}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: size * 0.22, perspective: 800}}>
    {text.split(' ').map((w, i) => {
      const p = sp(lt, at0 + i * stagger, 11);
      const isHi = hi && w.toLowerCase().includes(hi.toLowerCase());
      return <span key={i} style={{display: 'inline-block', ...(font === DISP ? DRUK : {fontFamily: font}), fontSize: size, lineHeight: 1.02, color: isHi ? LIME : color, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * size * 0.8 + Math.sin(lt * 2.2 + i) * 2}px) rotateX(${(1 - p) * 70}deg)`, filter: p < 0.97 ? `blur(${(1 - p) * 9}px)` : undefined, textShadow: '0 6px 26px rgba(0,0,0,0.6)'}}>{w}</span>;
    })}
  </div>
);
const Shade: React.FC<{top?: boolean; bottom?: boolean}> = ({top = true, bottom = true}) => (
  <AbsoluteFill style={{background: `linear-gradient(180deg, ${top ? 'rgba(0,0,0,0.55)' : 'rgba(0,0,0,0)'} 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 60%, ${bottom ? 'rgba(0,0,0,0.6)' : 'rgba(0,0,0,0)'} 100%)`}} />
);

/** chapter card: big outlined number + title sweep */
const Chapter: React.FC<{n: string; title: string; from: number; dur?: number}> = ({n, title, from, dur = 1.5}) => {
  const t = useCurrentFrame() / FPS;
  const lt = t - from;
  if (lt < 0 || lt > dur) return null;
  const o = 1 - eio(lt, dur - 0.3, dur);
  const bar = eout(lt, 0.05, 0.4);
  return (
    <div style={{position: 'absolute', top: 210, left: 60, right: 140, opacity: o}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <div style={{transform: `translateX(${(1 - sp(lt, 0)) * -120}px)`, width: 150, display: 'flex', justifyContent: 'center'}}><Portia size={170} color={LIME}>{n}</Portia></div>
        <div>
          <div style={{height: 10, width: 220 * bar, background: LIME, marginBottom: 12}} />
          <KWords text={title} lt={lt} at0={0.12} size={62} />
        </div>
      </div>
    </div>
  );
};

/** label pill (✓ green / ✗ red) */
const Tag: React.FC<{lt: number; at0: number; ok: boolean; text: string; style?: React.CSSProperties}> = ({lt, at0, ok, text, style}) => {
  const p = sp(lt, at0, 12);
  return (
    <div style={{position: 'absolute', display: 'flex', alignItems: 'center', gap: 12, padding: '12px 22px', borderRadius: 18, background: 'rgba(10,10,12,0.78)', border: `3px solid ${ok ? LIME : RED}`, boxShadow: `0 0 30px ${ok ? 'rgba(200,255,46,0.35)' : 'rgba(255,69,69,0.4)'}`, ...DRUK, fontSize: 30, color: '#fff', transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 1.5), ...style}}>
      <span style={{color: ok ? LIME : RED, fontSize: 36}}>{ok ? '✓' : '✗'}</span>{text}
    </div>
  );
};

/** side-by-side comparison; each panel plays in real time (looped if the clip is shorter than the shot) */
type Pan = {k: string; src: number; len: number; ox?: number};
const Panel: React.FC<{c: Pan}> = ({c}) => (
  <Loop durationInFrames={Math.max(1, Math.round(c.len * FPS))}>
    <OffthreadVideo src={staticFile(`sq/${c.k}.mp4`)} startFrom={Math.round(c.src * FPS)} muted style={{position: 'absolute', left: -272, top: 0, width: 1080, height: 1920, objectFit: 'cover', objectPosition: `${c.ox ?? 50}% 50%`, filter: gradeFilter(c.k)}} />
    <Grade />
  </Loop>
);
const Split: React.FC<{L: Pan; R: Pan; lText: string; rText: string; lOk?: boolean; rOk?: boolean; children?: (lt: number) => React.ReactNode}> = ({L, R, lText, rText, lOk = false, rOk = true, children}) => {
  const lt = useCurrentFrame() / FPS;
  const wipe = eio(lt, 0, 0.45);
  return (
    <AbsoluteFill style={{background: '#0b0b0d'}}>
      {[{c: L, x: 0, ok: lOk, txt: lText, d: 0.25}, {c: R, x: 545, ok: rOk, txt: rText, d: 0.45}].map(({c, x, ok, txt, d}, i) => (
        <div key={i} style={{position: 'absolute', top: 0, left: x, width: 535, height: 1920, overflow: 'hidden', clipPath: `inset(${(1 - wipe) * (i ? 100 : 0)}% 0 ${(1 - wipe) * (i ? 0 : 100)}% 0)`}}>
          <Panel c={c} />
          <div style={{position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 6px ${ok ? LIME : RED}`, opacity: 0.85}} />
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.55) 100%)'}} />
          <div style={{position: 'absolute', top: 330, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
            <div style={{...DRUK, fontSize: 130, color: ok ? LIME : RED, textShadow: '0 6px 30px rgba(0,0,0,0.6)', transform: `scale(${sp(lt, d, 10)})`}}>{ok ? '✓' : '✗'}</div>
          </div>
          <div style={{position: 'absolute', top: 500, left: 20, right: 20, textAlign: 'center'}}><KWords text={txt} lt={lt} at0={d + 0.1} size={40} color={'#fff'} /></div>
        </div>
      ))}
      <div style={{position: 'absolute', top: 0, bottom: 0, left: 535, width: 10, background: '#fff', transform: `scaleY(${wipe})`}} />
      {children ? children(lt) : null}
    </AbsoluteFill>
  );
};

/* ── word-by-word subtitles ── */
type SubPage = {s: number; e: number; words: {w: string; s: number}[]};
const introPages = (): SubPage[] => {
  const W = introWords as {w: string; s: number; e: number}[];
  const groups = [[0, 6], [6, 14], [14, 17], [17, 19]];
  return groups.map(([a, b], i) => ({s: W[a].s, e: i + 1 < groups.length ? W[groups[i + 1][0]].s : INTRO, words: W.slice(a, b).map((x) => ({w: x.w, s: x.s}))}));
};
const PAGES: SubPage[] = [...introPages(), ...D.pages.map((p) => ({s: p.s + INTRO, e: p.e + INTRO, words: p.words.map((w) => ({w: w.w, s: w.s + INTRO}))}))];
const KEY = /^(stronger|safer|squat|60|setup|mid-chest|traps|neck|squeeze|blades|2-3|steps|breath|belly|core|punch|hold|exhale|hips|knees|chest|toes|mid-foot|drive|stance|quads|glutes|wider|inner|thighs|mistakes|cave|heels|forward|planted|tracking|locked)$/i;
const Subtitles: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const p = PAGES.find((x) => t >= x.s - 0.05 && t < x.e);
  if (!p) return null;
  const pp = sp(t, p.s - 0.05, 18);
  return (
    <div style={{position: 'absolute', top: 1340, left: 60, right: 140, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', columnGap: 16, rowGap: 4, transform: `scale(${0.92 + 0.08 * pp})`}}>
      {p.words.map((w, i) => {
        const nx = p.words[i + 1]?.s ?? p.e;
        const active = t >= w.s - 0.03 && t < nx;
        const key = KEY.test(w.w.replace(/[.,?!]/g, ''));
        return <span key={i} style={{...DRUK, fontSize: 54, textTransform: 'uppercase', color: active ? LIME : key ? '#fff' : 'rgba(255,255,255,0.92)', opacity: t >= w.s - 0.03 ? 1 : 0.5, WebkitTextStroke: '9px rgba(0,0,0,0.85)', paintOrder: 'stroke fill', textShadow: '0 6px 18px rgba(0,0,0,0.5)', transform: active ? 'translateY(-5px) scale(1.06)' : undefined, display: 'inline-block'}}>{w.w}</span>;
      })}
    </div>
  );
};

/* ── scene overlays ── */
const Over: React.FC<{a: number; b: number; children: (lt: number) => React.ReactNode}> = ({a, b, children}) => {
  const t = useCurrentFrame() / FPS;
  if (t < a || t > b) return null;
  return <>{children(t - a)}</>;
};

export const Squat: React.FC<{music: number}> = ({music}) => {
  const t = useCurrentFrame() / FPS;
  // block times
  const T = {
    rest: at('rest') - 0.1, traps: at('upper') - 0.25, squeeze: at('squeeze') - 0.1, steps: at('take') - 0.05, before: at('before') - 0.1,
    hold: at('hold') - 0.1, bend: at('bend') - 0.1, chest: at('keep') - 0.1, knees: at('push') - 0.1, then: at('then', 1) - 0.1, stance: at('stance') - 0.3,
    standard: at('standard') - 0.3, now: at('now') - 0.1, cave: at('letting') - 0.15, heels: at('letting', 1) - 0.15, dropping: at('dropping') - 0.15, recap: at('keep', 2) - 0.1, end: INTRO + D.voiceDur,
  };
  const shake = Math.max(0, 1 - Math.abs(t - at('punch') - 0.05) * 6) * Math.sin(t * 90) * 14;
  const duck = (() => { let v = 0; for (const p of PAGES) if (t >= p.s - 0.4 && t <= p.e + 0.4) v = 1; return v; })();
  return (
    <AbsoluteFill style={{background: '#000', transform: `translateX(${shake}px)`}}>
      {/* INTRO */}
      <Block a={0} b={INTRO}><Clip k="94397535" src={0} zoom={1.04} /><Shade /></Block>
      <Over a={0.15} b={INTRO - 0.1}>{(lt) => (
        <div style={{position: 'absolute', top: 200, left: 60, right: 140, textAlign: 'center'}}>
          <div style={{opacity: eout(lt, 0, 0.5), transform: `translateY(${(1 - eout(lt, 0, 0.5)) * 30}px)`}}><Portia size={150}>BARBELL</Portia></div>
          <KWords text="SQUAT" lt={lt} at0={0.15} size={150} hi="SQUAT" />
          <div style={{display: 'inline-block', marginTop: 18, padding: '10px 26px', borderRadius: 40, background: LIME, ...DRUK, fontSize: 30, color: '#0b0b0d', transform: `scale(${sp(lt, 0.5)})`}}>⏱ UNDER 60 SECONDS</div>
        </div>
      )}</Over>

      {/* 01 SETUP */}
      <Block a={INTRO} b={at('set') - 0.05} flash><Clip k="50dad61d" src={0.3} /><Shade bottom={false} /></Block>
      <Block a={at('set') - 0.05} b={T.rest}><Clip k="1468e698" src={0.2} /><Shade bottom={false} /></Block>
      <Over a={at('mid-chest') - 0.1} b={T.rest}>{(lt) => (
        <>
          <div style={{position: 'absolute', top: 955, left: 40, right: 40, height: 0, borderTop: `6px dashed ${LIME}`, transform: `scaleX(${eout(lt, 0, 0.4)})`, filter: 'drop-shadow(0 0 10px rgba(200,255,46,0.8))'}} />
          <Tag lt={lt} at0={0.2} ok text="MID-CHEST HEIGHT" style={{top: 860, left: 60}} />
        </>
      )}</Over>
      <Block a={T.rest} b={T.rest + 0.8}><Clip k="7bb04432" src={0.5} /></Block>
      <Block a={T.rest + 0.8} b={T.traps}><Clip k="20e8fc9c" src={1.4} /></Block>
      <Block a={T.traps} b={T.squeeze}><Clip k="44beb7f3" src={0.9} rate={0.85} /><Shade bottom={false} /></Block>
      <Over a={T.traps + 0.1} b={T.squeeze}>{(lt) => (
        <>
          <div style={{position: 'absolute', left: 330, top: 990, width: 420, height: 150, borderRadius: '50%', border: `6px solid ${LIME}`, boxShadow: '0 0 30px rgba(200,255,46,0.7)', transform: `scale(${sp(lt, 0.05)})`}} />
          <Tag lt={lt} at0={0.15} ok text="UPPER TRAPS" style={{top: 1130, left: 330}} />
          <Tag lt={lt} at0={at('neck') - T.traps - 0.15} ok={false} text="NOT THE NECK" style={{top: 700, left: 300}} />
        </>
      )}</Over>
      <Block a={T.squeeze} b={T.steps}><Clip k="51cb0222" src={2.4} /><Shade bottom={false} /></Block>
      <Over a={T.squeeze + 0.15} b={T.steps}>{(lt) => <Tag lt={lt} at0={0} ok text="SQUEEZE SHOULDER BLADES" style={{top: 300, left: 60}} />}</Over>
      <Block a={T.steps} b={T.before}><Clip k="7c76539d" src={0} rate={0.95} /><Shade bottom={false} /></Block>
      <Over a={T.steps + 0.2} b={T.before}>{(lt) => (
        <div style={{position: 'absolute', top: 300, left: 60, right: 140, display: 'flex', justifyContent: 'center', gap: 20}}>
          {['STEP 1', 'STEP 2', 'STEP 3'].map((s, i) => <div key={s} style={{padding: '12px 24px', borderRadius: 16, background: i < 2 ? LIME : 'rgba(255,255,255,0.15)', color: i < 2 ? '#0b0b0d' : '#fff', ...DRUK, fontSize: 32, transform: `scale(${sp(lt, 0.3 + i * 0.45)})`}}>{s}</div>)}
        </div>
      )}</Over>
      <Chapter n="01" title="SETUP" from={INTRO + 0.05} />

      {/* 02 BRACE */}
      <Block a={T.before} b={T.hold} flash><Clip k="4eb0c166" src={0.2} rate={0.8} zoom={1.1} /><Shade bottom={false} /></Block>
      <Over a={at('breath') - 0.2} b={T.hold}>{(lt) => {
        const inh = eio(lt, 0, 1.4);
        const punch = at('punch') - (at('breath') - 0.2);
        return (
          <>
            <div style={{position: 'absolute', left: 390, top: 1040, width: 300, height: 300, borderRadius: '50%', border: `5px solid ${LIME}`, transform: `scale(${0.5 + 0.5 * inh + (lt > punch ? 0.08 * Math.sin((lt - punch) * 20) * Math.exp(-(lt - punch) * 4) : 0)})`, boxShadow: '0 0 40px rgba(200,255,46,0.5), inset 0 0 40px rgba(200,255,46,0.35)'}} />
            <Tag lt={lt} at0={0.1} ok text="BREATHE INTO BELLY" style={{top: 300, left: 60}} />
            <Tag lt={lt} at0={at('chest') - (at('breath') - 0.2) - 0.2} ok={false} text="NOT CHEST" style={{top: 420, left: 60}} />
            {lt > punch - 0.1 ? <div style={{position: 'absolute', top: 560, left: 0, right: 140, textAlign: 'center', ...DRUK, fontSize: 92, color: LIME, transform: `scale(${sp(lt, punch - 0.05, 8)}) rotate(-4deg)`, textShadow: '0 8px 40px rgba(0,0,0,0.6)'}}>BRACE 👊</div> : null}
          </>
        );
      }}</Over>
      <Block a={T.hold} b={T.bend}><Clip k="cf7f8a4a" src={7.2} rate={0.9} /><Shade bottom={false} /></Block>
      <Over a={T.hold} b={T.bend}>{(lt) => {
        const ex = at('exhale') - T.hold;
        const holdP = eio(lt, 0, ex);
        return (
          <div style={{position: 'absolute', top: 300, left: 60, right: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
            <div style={{...DRUK, fontSize: 44, color: lt < ex ? '#fff' : LIME}}>{lt < ex ? 'HOLD THE BREATH' : 'EXHALE AT THE TOP'}</div>
            <div style={{width: 640, height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.18)', overflow: 'hidden'}}><div style={{height: '100%', width: `${(lt < ex ? holdP : 1 - eio(lt, ex, ex + 0.8)) * 100}%`, background: LIME, boxShadow: '0 0 20px rgba(200,255,46,0.8)'}} /></div>
          </div>
        );
      }}</Over>
      <Chapter n="02" title="BRACE" from={T.before + 0.05} />

      {/* 03 THE SQUAT */}
      <Block a={T.bend} b={T.chest} flash><Split L={{k: '46185be7', src: 1.0, len: 6.2}} R={{k: 'cf7f8a4a', src: 7.3, len: 5.7, ox: 55}} lText="HIPS ONLY" rText="HIPS + KNEES TOGETHER" /></Block>
      <Block a={T.chest} b={T.knees}><Clip k="4eb0c166" src={2.2} zoom={1.12} /><Shade bottom={false} /></Block>
      <Over a={T.chest + 0.1} b={T.knees}>{(lt) => <Tag lt={lt} at0={0.1} ok text="CHEST PROUD" style={{top: 300, left: 60}} />}</Over>
      <Block a={T.knees} b={T.then}><Clip k="59776fbc" src={0.6} /><Shade bottom={false} /></Block>
      <Over a={T.knees + 0.1} b={T.then}>{(lt) => (
        <>
          <Tag lt={lt} at0={0.1} ok text="KNEES OUT · IN LINE WITH TOES" style={{top: 300, left: 50}} />
          <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}><path d="M 470 1050 L 640 1520" stroke={LIME} strokeWidth={10} strokeDasharray="26 16" strokeDashoffset={-lt * 80} fill="none" opacity={eout(lt, 0.2, 0.6)} style={{filter: 'drop-shadow(0 0 10px rgba(200,255,46,0.9))'}} /></svg>
        </>
      )}</Over>
      <Block a={T.then} b={T.stance}><Clip k="cf7f8a4a" src={9.4} rate={0.9} /><Shade bottom={false} /></Block>
      <Over a={T.then + 0.1} b={T.stance}>{(lt) => {
        const drive = at('drive') - T.then - 0.1;
        return (
          <>
            <div style={{position: 'absolute', left: 560, top: 380, width: 0, height: 1250, borderLeft: `6px dashed ${LIME}`, transform: `scaleY(${eout(lt, 0, 0.5)})`, transformOrigin: 'bottom', filter: 'drop-shadow(0 0 10px rgba(200,255,46,0.8))'}} />
            <Tag lt={lt} at0={0.2} ok text="BAR OVER MID-FOOT" style={{top: 300, left: 60}} />
            {lt > drive ? <div style={{position: 'absolute', top: 430, left: 0, right: 140, textAlign: 'center', ...DRUK, fontSize: 80, color: '#fff', transform: `translateY(${(1 - sp(lt, drive, 10)) * 120}px)`, opacity: Math.min(1, sp(lt, drive) * 1.4), textShadow: '0 8px 40px rgba(0,0,0,0.6)'}}>DRIVE UP ⬆</div> : null}
          </>
        );
      }}</Over>
      <Chapter n="03" title="THE SQUAT" from={T.bend + 0.05} />

      {/* 04 STANCE */}
      <Block a={T.stance} b={T.standard} flash><Clip k="41e7a0b5" src={0.2} /><Shade bottom={false} /></Block>
      <Block a={T.standard} b={T.now}>
        <Split L={{k: '41e7a0b5', src: 1.9, len: 1.7}} R={{k: '41e7a0b5', src: 4.2, len: 3.7}} lText="SHOULDER-WIDTH" rText="WIDE STANCE" lOk rOk>{(lt) => (
          <>
            <div style={{position: 'absolute', top: 1180, left: 0, width: 535, textAlign: 'center', opacity: eout(lt, 0.8, 1.1)}}><Portia size={80} color={LIME}>QUADS + GLUTES</Portia></div>
            <div style={{position: 'absolute', top: 1180, left: 545, width: 535, textAlign: 'center', opacity: eout(lt, at('wider') - T.standard, at('wider') - T.standard + 0.3)}}><Portia size={80} color={LIME}>GLUTES + INNER THIGHS</Portia></div>
          </>
        )}</Split>
      </Block>
      <Chapter n="04" title="STANCE" from={T.stance + 0.05} />

      {/* 05 BIG 3 MISTAKES */}
      <Block a={T.now} b={T.cave} flash><Clip k="d9315db0" src={0.8} /><AbsoluteFill style={{background: 'rgba(60,0,0,0.35)'}} /></Block>
      <Block a={T.cave} b={T.heels}><Split L={{k: '2d05882f', src: 0.0, len: 4.4}} R={{k: '59776fbc', src: 4.4, len: 4.0}} lText="KNEES CAVE IN" rText="KNEES OUT" /></Block>
      <Block a={T.heels} b={T.dropping}><Split L={{k: '89efc56d', src: 2.2, len: 3.6}} R={{k: '59776fbc', src: 0.6, len: 3.8}} lText="HEELS LIFT" rText="FEET PLANTED" /></Block>
      <Block a={T.dropping} b={T.recap}><Split L={{k: 'd9315db0', src: 1.0, len: 3.4}} R={{k: 'cf7f8a4a', src: 7.3, len: 5.7}} lText="CHEST DROPS" rText="CHEST PROUD" /></Block>
      <Chapter n="05" title="BIG 3 MISTAKES" from={T.now + 0.05} dur={1.8} />

      {/* RECAP */}
      <Block a={T.recap} b={T.end + END} flash><Clip k="cf7f8a4a" src={7.3} rate={0.75} /><AbsoluteFill style={{background: 'rgba(0,0,0,0.35)'}} /></Block>
      <Over a={T.recap} b={T.end + 0.3}>{(lt) => (
        <div style={{position: 'absolute', top: 320, left: 80, right: 160, display: 'flex', flexDirection: 'column', gap: 26, opacity: 1 - eio(lt, T.end - T.recap, T.end - T.recap + 0.3)}}>
          {[['FEET PLANTED', 'feet'], ['KNEES TRACKING OUT', 'tracking'], ['CORE LOCKED IN', 'core']].map(([s, w], i) => {
            const a0 = at(w, w === 'core' ? 1 : 0) - T.recap - 0.15;
            const p = sp(lt, a0, 12);
            return <div key={s} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '18px 28px', borderRadius: 22, background: 'rgba(10,10,12,0.75)', border: `3px solid ${LIME}`, ...DRUK, fontSize: 40, color: '#fff', transform: `translateX(${(1 - p) * -200}px)`, opacity: Math.min(1, p * 1.5)}}><span style={{color: LIME}}>✓</span>{s}</div>;
          })}
        </div>
      )}</Over>
      {/* END CARD */}
      <Over a={T.end} b={T.end + END + 0.1}>{(lt) => (
        <AbsoluteFill style={{background: `rgba(0,0,0,${0.55 * eout(lt, 0, 0.4)})`}}>
          <div style={{position: 'absolute', top: 760, left: 60, right: 140, textAlign: 'center'}}>
            <KWords text="SAVE THIS FOR LEG DAY" lt={lt} at0={0.1} size={76} hi="LEG" />
            <div style={{marginTop: 34, opacity: eout(lt, 0.6, 1.0)}}><Portia size={84}>FOLLOW FOR MORE</Portia></div>
          </div>
        </AbsoluteFill>
      )}</Over>

      <FilmLook />
      <Subtitles />

      {/* AUDIO */}
      <Audio src={staticFile('sq/intro_voice.wav')} endAt={Math.round(INTRO * FPS)} />
      <Sequence from={Math.round(INTRO * FPS)} layout="none"><Audio src={staticFile('sq/voice.wav')} /></Sequence>
      <Audio src={staticFile('music/raving_energy.mp3')} volume={(f) => music * (duck ? 1 : 1.9) * interpolate(f / FPS, [0, 0.5, SQUAT_DUR - 1.5, SQUAT_DUR], [0.5, 1, 1, 0], cl)} />
      {SFX(T).map((x, i) => <Sequence key={i} from={Math.max(0, Math.round(x.t * FPS))} layout="none"><Audio src={staticFile(`sfx/${x.s}.mp3`)} volume={x.v} /></Sequence>)}
    </AbsoluteFill>
  );
};

const SFX = (T: Record<string, number>) => [
  ...[INTRO, T.before, T.bend, T.stance, T.now].flatMap((a) => [{t: a - 0.15, s: 'whoosh_fast', v: 0.3}, {t: a + 0.05, s: 'boom', v: 0.16}]),
  ...[T.rest, T.traps, T.squeeze, T.steps, T.hold, T.chest, T.knees, T.then, T.recap].map((a, i) => ({t: a - 0.08, s: i % 2 ? 'whoosh_short_a' : 'whoosh_short_b', v: 0.18})),
  {t: at('mid-chest') + 0.05, s: 'ui_blip', v: 0.3},
  {t: T.traps + 0.2, s: 'snap_glassy', v: 0.3},
  {t: at('neck') - 0.1, s: 'glitch', v: 0.25},
  {t: T.squeeze + 0.15, s: 'ui_blip', v: 0.28},
  {t: T.steps + 0.5, s: 'tick', v: 0.35}, {t: T.steps + 0.95, s: 'tick', v: 0.35},
  {t: at('breath') - 0.1, s: 'ui_blip', v: 0.28},
  {t: at('punch') - 0.02, s: 'punch_deep', v: 0.5},
  {t: at('exhale') - 0.05, s: 'snap_glassy', v: 0.25},
  {t: at('drive') - 0.05, s: 'whoosh_slide', v: 0.25},
  {t: T.standard + 0.05, s: 'whoosh_organic', v: 0.25},
  {t: T.now - 1.0, s: 'riser', v: 0.18},
  ...[T.cave, T.heels, T.dropping].flatMap((a) => [{t: a + 0.2, s: 'thud', v: 0.3}, {t: a + 0.45, s: 'snap_glassy', v: 0.28}]),
  ...['feet', 'tracking'].map((w) => ({t: at(w) - 0.1, s: 'ping', v: 0.25})), {t: at('core', 1) - 0.1, s: 'ping', v: 0.25},
  {t: T.end + 0.05, s: 'whoosh_slide', v: 0.3},
];
