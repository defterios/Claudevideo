import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame} from 'remotion';
import {B, CAMP_DUR, CONTACT, EndCard, GROUPS, GREEN, HEAD, Kinetic, PH0, PH_LEN, PHOTOS, Trusted, END0, MOSAIC} from './Camp';

if (typeof document !== 'undefined') {
  const h = delayRender('ps2 fonts');
  Promise.all([
    new FontFace('Archivo', `url(${staticFile('fonts/Archivo-Variable.woff2')}) format('woff2')`, {weight: '100 900', stretch: '62% 125%'}).load(),
    new FontFace('Inter Tight', `url(${staticFile('fonts/InterTight-Variable.woff2')}) format('woff2')`, {weight: '100 900'}).load(),
  ]).then((l) => { l.forEach((f) => document.fonts.add(f)); continueRender(h); }).catch(() => continueRender(h));
}

const FPS = 30;
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const GOLD = '#F5C044', SKY = '#4FC3E8';
const WIDE: React.CSSProperties = {fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontStretch: '125%', fontVariationSettings: "'wdth' 125, 'wght' 900"};
const BODY = '"Inter Tight", sans-serif';
const sp = (t: number, at: number, damping = 16, stiffness = 170) => spring({frame: Math.round((t - at) * FPS), fps: FPS, config: {damping, stiffness}});
const eout = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.out(Easing.cubic)});
const eexp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.out(Easing.exp)});
const eio = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], {...cl, easing: Easing.bezier(0.65, 0, 0.35, 1)});
const GRADE = (b = 1.04) => `brightness(${b}) contrast(1.08) saturate(1.2)`;

type Act = {k: string; src: number; name: string; cat: string; cap: string; bright?: number};
type Scene = {a: number; b: number; kind: 'h' | 'v'; A: Act; B: Act; n: number};
const SC = (i: number) => [16 + i * 10, 26 + i * 10] as const;
const SCENES: Scene[] = [
  {kind: 'h', A: {k: '1d70c6dd', src: 3, name: 'GIANT BALL', cat: 'OUTDOOR CHALLENGE', cap: 'Coordinate. Pass. Win.'}, B: {k: 'b9d4469f', src: 0.5, name: 'GREAT WALL', cat: 'OUTDOOR CHALLENGE', cap: 'No one gets left behind.'}},
  {kind: 'v', A: {k: 'eb94ee74', src: 0.3, name: 'MONKEY BAR', cat: 'OBSTACLE', cap: 'Push your limits.'}, B: {k: '867ec0d7', src: 12, name: 'BALL HUNT', cat: 'TEAM GAME', cap: 'Speed meets strategy.'}},
  {kind: 'h', A: {k: '750b4c0f', src: 6, name: 'TUG OF WAR', cat: 'STRENGTH', cap: 'Pull as one.'}, B: {k: 'ba52eed6', src: 3, name: 'RELAY RACE', cat: 'SPEED', cap: 'Every second counts.'}},
  {kind: 'h', A: {k: '62cefff2', src: 0.5, name: 'WATER GAMES', cat: 'POOL', cap: 'Trust in the water.'}, B: {k: 'a8ce995b', src: 0.9, name: 'KAYAKING', cat: 'RIVER', cap: 'Paddle together.'}},
  {kind: 'h', A: {k: '32655631', src: 22, name: 'TRADITIONAL GAMES', cat: 'CULTURE', cap: 'Laughter guaranteed.'}, B: {k: 'de8eafee', src: 3, name: 'JUNGLE SURVIVAL', cat: 'SURVIVAL', cap: 'Cook. Survive. Bond.'}},
  {kind: 'v', A: {k: 'dbd5cce4', src: 12, name: 'TEAM PUZZLES', cat: 'MIND GAME', cap: 'Think together.'}, B: {k: '0d7f081f', src: 4, name: 'INDOOR GAMES', cat: 'HALL', cap: 'Fun, rain or shine.', bright: 1.1}},
  {kind: 'h', A: {k: '319ab637', src: 4, name: 'CAMPING', cat: 'OVERNIGHT', cap: 'Nights under the stars.', bright: 1.12}, B: {k: '4da8952c', src: 4, name: 'GALA NIGHT', cat: 'CELEBRATE', cap: 'End on a high.'}},
].map((s, i) => ({...s, a: SC(i)[0], b: SC(i)[1], n: i * 2 + 1})) as Scene[];
const HOOK: [string, number][] = [['c1ea9b25', 8], ['a8ce995b', 3.2], ['3a3cf674', 10], ['494eddbb', 6], ['13c01eb5', 5], ['4f0f80a5', 8], ['b8876bdd', 3], ['0786f58c', 12]];
const OVERLAP = 0.32;
/** frame height: 1920 for 9:16, 1350 for the Facebook 4:5 post (set by the top component before children render) */
let H = 1920;
let W = 1080;

/* ── clip helper: muted video placed inside a rect, slow push-in ── */
const Vid: React.FC<{k: string; src: number; x: number; y: number; w: number; h: number; lt: number; bright?: number; z0?: number}> = ({k, src, x, y, w, h, lt, bright, z0 = 1.14}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden'}}>
    <OffthreadVideo src={staticFile(`ps/${k}.mp4`)} startFrom={Math.round(src * FPS)} volume={0} style={{width: '100%', height: '100%', objectFit: 'cover', filter: GRADE(bright), transform: `scale(${interpolate(eexp(lt, 0, 1.2), [0, 1], [z0, 1.04]) + lt * 0.012})`}} />
  </div>
);

/* ── premium activity label: index + rule + kicker, masked title reveal, caption ── */
const Label: React.FC<{act: Act; n: number; lt: number; at: number; align: 'left' | 'right'; x: number; y: number; maxW: number}> = ({act, n, lt, at, align, x, y, maxW}) => {
  const rule = eexp(lt, at, at + 0.6);
  const t = eexp(lt, at + 0.08, at + 0.65);
  const cap = eout(lt, at + 0.35, at + 0.8);
  const size = act.name.length > 12 ? 58 : 72;
  return (
    <div style={{position: 'absolute', top: y, [align]: x, width: maxW, textAlign: align} as React.CSSProperties}>
      <div style={{position: 'absolute', inset: '-60px -80px', background: `radial-gradient(ellipse at ${align === 'left' ? '30%' : '70%'} 50%, rgba(0,0,0,0.55), rgba(0,0,0,0) 70%)`}} />
      <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 14, flexDirection: align === 'left' ? 'row' : 'row-reverse', opacity: rule}}>
        <span style={{fontFamily: BODY, fontWeight: 300, fontSize: 34, color: GOLD, letterSpacing: 2}}>{String(n).padStart(2, '0')}</span>
        <span style={{display: 'block', height: 2, width: 70 * rule, background: GOLD}} />
        <span style={{fontFamily: BODY, fontWeight: 600, fontSize: 22, letterSpacing: 6, color: 'rgba(255,255,255,0.85)'}}>{act.cat}</span>
      </div>
      <div style={{position: 'relative', overflow: 'hidden', paddingBottom: 6, marginTop: 8}}>
        <div style={{...WIDE, fontSize: size, lineHeight: 1.02, color: '#fff', letterSpacing: interpolate(t, [0, 1], [12, -1]), transform: `translateY(${(1 - t) * 110}%)`, textShadow: '0 6px 24px rgba(0,0,0,0.55)'}}>{act.name}</div>
      </div>
      <div style={{position: 'relative', fontFamily: BODY, fontStyle: 'italic', fontWeight: 500, fontSize: 32, color: 'rgba(255,255,255,0.92)', opacity: cap, transform: `translateY(${(1 - cap) * 14}px)`, textShadow: '0 2px 12px rgba(0,0,0,0.7)'}}>{act.cap}</div>
    </div>
  );
};

/* ── split scene with angled divider, glowing seam, staggered slide-ins ── */
const SplitScene: React.FC<{s: Scene; nat: number}> = ({s, nat}) => {
  const f = useCurrentFrame();
  const lt = f / FPS - OVERLAP; // 0 at the beat
  const d = B(s.b) - B(s.a);
  const reveal = eio(lt, -OVERLAP, 0.05); // diagonal wipe in over the previous scene
  const sa = eexp(lt, -0.1, 0.55), sb = eexp(lt, 0.05, 0.7);
  const seam = eexp(lt, 0.15, 0.75);
  const out = eio(lt, d - 0.25, d);
  const HZ = s.kind === 'h' && W < H; // landscape always splits left/right
  // divider geometry
  const y1 = Math.round(H * 0.526), y2 = Math.round(H * 0.469), x1 = Math.round(W * 0.565), x2 = Math.round(W * 0.435);
  const polyA = HZ ? `polygon(0 0, ${W}px 0, ${W}px ${y2}px, 0 ${y1}px)` : `polygon(0 0, ${x1}px 0, ${x2}px ${H}px, 0 ${H}px)`;
  const polyB = HZ ? `polygon(0 ${y1}px, ${W}px ${y2}px, ${W}px ${H}px, 0 ${H}px)` : `polygon(${x1}px 0, ${W}px 0, ${W}px ${H}px, ${x2}px ${H}px)`;
  const wipe = `polygon(0 ${H + 2200 - reveal * (H + 2480)}px, ${W}px ${H - reveal * (H + 2480)}px, ${W}px ${H}px, 0 ${H}px)`;
  const offA = HZ ? `translateX(${(1 - sa) * -260}px)` : `translateY(${(1 - sa) * -320}px)`;
  const offB = HZ ? `translateX(${(1 - sb) * 260}px)` : `translateY(${(1 - sb) * 320}px)`;
  const blurA = (1 - sa) * 14, blurB = (1 - sb) * 14;
  const seamLen = HZ ? Math.hypot(W, y1 - y2) : Math.hypot(x1 - x2, H);
  return (
    <AbsoluteFill style={{clipPath: reveal < 1 ? wipe : undefined, background: '#000'}}>
      <AbsoluteFill style={{clipPath: polyA, transform: offA, filter: blurA > 0.3 ? `blur(${blurA}px)` : undefined}}>
        {HZ ? <Vid k={s.A.k} src={s.A.src} x={0} y={0} w={W} h={y1} lt={lt} bright={s.A.bright} /> : <Vid k={s.A.k} src={s.A.src} x={0} y={0} w={x1} h={H} lt={lt} bright={s.A.bright} />}
      </AbsoluteFill>
      <AbsoluteFill style={{clipPath: polyB, transform: offB, filter: blurB > 0.3 ? `blur(${blurB}px)` : undefined}}>
        {HZ ? <Vid k={s.B.k} src={s.B.src} x={0} y={y2} w={W} h={H - y2} lt={lt} bright={s.B.bright} /> : <Vid k={s.B.k} src={s.B.src} x={x2} y={0} w={W - x2} h={H} lt={lt} bright={s.B.bright} />}
      </AbsoluteFill>
      {/* cinematic shading */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 72%, rgba(0,0,0,0.55) 100%)'}} />
      {/* glowing seam */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id={`sg${s.n}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.2" /><stop offset="0.5" stopColor="#fff" /><stop offset="1" stopColor={GOLD} stopOpacity="0.6" /></linearGradient>
          <filter id={`gl${s.n}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" /></filter>
        </defs>
        {HZ ? (
          <>
            <line x1={0} y1={y1} x2={W} y2={y2} stroke={GOLD} strokeWidth={14} opacity={0.55 * seam} filter={`url(#gl${s.n})`} strokeDasharray={seamLen} strokeDashoffset={seamLen * (1 - seam)} />
            <line x1={0} y1={y1} x2={W} y2={y2} stroke={`url(#sg${s.n})`} strokeWidth={5} strokeDasharray={seamLen} strokeDashoffset={seamLen * (1 - seam)} />
          </>
        ) : (
          <>
            <line x1={x1} y1={0} x2={x2} y2={H} stroke={GOLD} strokeWidth={14} opacity={0.55 * seam} filter={`url(#gl${s.n})`} strokeDasharray={seamLen} strokeDashoffset={seamLen * (1 - seam)} />
            <line x1={x1} y1={0} x2={x2} y2={H} stroke={`url(#sg${s.n})`} strokeWidth={5} strokeDasharray={seamLen} strokeDashoffset={seamLen * (1 - seam)} />
          </>
        )}
      </svg>
      {/* labels */}
      {HZ ? (
        <>
          <Label act={s.A} n={s.n} lt={lt} at={0.25} align="left" x={60} y={H > 1500 ? 230 : 90} maxW={900} />
          <Label act={s.B} n={s.n + 1} lt={lt} at={0.55} align="left" x={60} y={H - (H > 1500 ? 560 : 290)} maxW={820} />
        </>
      ) : (
        <>
          <Label act={s.A} n={s.n} lt={lt} at={0.25} align="left" x={W > H ? 80 : 50} y={H > 1500 ? 230 : W > H ? 70 : 90} maxW={W > H ? 760 : 520} />
          <Label act={s.B} n={s.n + 1} lt={lt} at={0.55} align="right" x={H > 1500 ? 170 : W > H ? 80 : 60} y={H - (H > 1500 ? 590 : W > H ? 270 : 330)} maxW={W > H ? 760 : 560} />
        </>
      )}
      {/* light streak riding the wipe edge */}
      {reveal > 0 && reveal < 1 ? <div style={{position: 'absolute', left: -300, width: W + 620, top: H + 1100 - reveal * (H + 2480) - 40, height: 80, background: 'linear-gradient(180deg, rgba(255,240,200,0), rgba(255,240,200,0.85), rgba(255,240,200,0))', transform: `rotate(${(-Math.atan2(2200, W) * 180) / Math.PI}deg)`, transformOrigin: '50% 50%', filter: 'blur(6px)'}} /> : null}
      {out > 0 ? <AbsoluteFill style={{background: '#fff', opacity: 0}} /> : null}
      <Audio src={staticFile(`ps/${s.A.k}.mp4`)} startFrom={Math.round(s.A.src * FPS)} volume={nat} />
      <Audio src={staticFile(`ps/${s.B.k}.mp4`)} startFrom={Math.round(s.B.src * FPS)} volume={nat * 0.7} />
    </AbsoluteFill>
  );
};

/* ── opening: logo reveal over cheering crowd ── */
const Opening: React.FC = () => {
  const lt = useCurrentFrame() / FPS;
  const p = eexp(lt, 0.2, 1.4);
  const sweep = interpolate(lt, [1.0, 2.0], [-30, 130], cl);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{opacity: eout(lt, 0, 0.8)}}>
        <Vid k="bbebbe2c" src={0} x={0} y={0} w={W} h={H} lt={lt} z0={1.25} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(0,0,0,${0.62 - 0.2 * eout(lt, 2.2, 3.1)})`}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 30% at 50% 47%, rgba(79,195,232,0.28), rgba(0,0,0,0) 70%)', opacity: p}} />
      <div style={{position: 'absolute', top: H / 2 - 270, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
        <div style={{position: 'relative', transform: `scale(${0.88 + 0.12 * p})`, opacity: p, filter: `blur(${(1 - p) * 12}px)`, WebkitMaskImage: `linear-gradient(100deg, #000 ${sweep - 20}%, rgba(0,0,0,0.75) ${sweep}%, #000 ${sweep + 20}%)`}}>
          <Img src={staticFile('ps/img/logo.png')} style={{width: 880, display: 'block', filter: 'drop-shadow(0 0 2px #fff) drop-shadow(0 0 3px #fff) drop-shadow(0 8px 30px rgba(0,0,0,0.6))'}} />
          <div style={{position: 'absolute', inset: 0, background: `linear-gradient(100deg, rgba(255,255,255,0) ${sweep - 8}%, rgba(255,255,255,0.75) ${sweep}%, rgba(255,255,255,0) ${sweep + 8}%)`, mixBlendMode: 'overlay', pointerEvents: 'none'}} />
        </div>
      </div>
      <div style={{position: 'absolute', top: H / 2 + 90, left: 0, right: 0, textAlign: 'center', fontFamily: BODY, fontWeight: 500, fontSize: 34, color: '#fff', letterSpacing: interpolate(eexp(lt, 1.0, 2.2), [0, 1], [4, 18]), opacity: eout(lt, 1.0, 1.6)}}>SEMATAN · SARAWAK</div>
      <div style={{position: 'absolute', top: H / 2 + 150, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}><div style={{height: 2, width: 260 * eexp(lt, 1.2, 2.0), background: GOLD}} /></div>
    </AbsoluteFill>
  );
};

/* ── hook: 8 one-beat flash cuts with the title building on top ── */
const Hook: React.FC = () => {
  const lt = useCurrentFrame() / FPS;
  const i = Math.min(HOOK.length - 1, Math.floor(lt / (B(1) - B(0))));
  const cutT = lt - i * (B(1) - B(0));
  const [k, src] = HOOK[i];
  const title = lt - (B(10) - B(8));
  const t1 = eexp(title, 0, 0.5), t2 = eexp(title, 0.15, 0.7), t3 = eout(title, 0.4, 0.9);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${1.18 - 0.1 * eexp(cutT, 0, 0.35)})`}}>
        <OffthreadVideo key={i} src={staticFile(`ps/${k}.mp4`)} startFrom={Math.round(src * FPS)} volume={0} style={{width: '100%', height: '100%', objectFit: 'cover', filter: GRADE(1.06)}} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: 0.55 * (1 - eout(cutT, 0, 0.12))}} />
      <AbsoluteFill style={{background: `rgba(0,0,0,${title > 0 ? 0.42 : 0.15})`}} />
      {title > 0 ? (
        <div style={{position: 'absolute', top: H / 2 - 260, left: 0, right: 0, textAlign: 'center'}}>
          <div style={{overflow: 'hidden'}}><div style={{...WIDE, fontSize: 150, lineHeight: 1, color: '#fff', transform: `translateY(${(1 - t1) * 105}%)`, letterSpacing: interpolate(t1, [0, 1], [30, 0])}}>TEAM</div></div>
          <div style={{overflow: 'hidden'}}><div style={{...WIDE, fontSize: 150, lineHeight: 1, color: GOLD, transform: `translateY(${(1 - t2) * 105}%)`, letterSpacing: interpolate(t2, [0, 1], [30, 0])}}>BUILDING</div></div>
          <div style={{marginTop: 22, fontFamily: BODY, fontWeight: 500, fontSize: 34, letterSpacing: 10, color: '#fff', opacity: t3}}>14 ACTIVITIES · ONE TEAM</div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 75% at 50% 48%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.35) 100%)'}} />
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay'}}>
        <filter id="gr"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 89} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#gr)" />
      </svg>
    </AbsoluteFill>
  );
};

export const CAMP2_DUR = CAMP_DUR;

/* ── landscape (16:9) versions of the client gallery and the ending: same design, laid out for 1920x1080 ── */
const GalleryWide: React.FC = () => {
  const lt = useCurrentFrame() / FPS;
  const mos = B(MOSAIC) - B(PH0);
  const page = Math.min(GROUPS.length - 1, Math.floor(lt / (B(PH0 + PH_LEN) - B(PH0))));
  const pt = lt - page * (B(PH0 + PH_LEN) - B(PH0));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 80% at 50% 40%, #1d5a48 0%, #0a1d17 75%)'}}>
      <div style={{position: 'absolute', top: 50, left: 0, right: 0, textAlign: 'center'}}>
        <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 32, letterSpacing: 14, color: SKY, opacity: eout(lt, 0.1, 0.5), marginBottom: 6}}>TRUSTED BY</div>
        <Kinetic text={lt < mos ? 'SCHOOLS & ORGANISATIONS' : '20+ ORGANISATIONS'} lt={lt < mos ? lt : lt - mos} at0={0.15} size={46} stagger={0.02} />
      </div>
      {lt < mos ? (
        <>
          {GROUPS[page].map(([f, name], i) => {
            const col = i % 3, row = Math.floor(i / 3), side = col === 1 ? (row ? 1 : -1) : col ? 1 : -1;
            const p = sp(pt, i * 0.06, 15, 170);
            return (
              <div key={f} style={{position: 'absolute', top: 210 + row * 425, left: 150 + col * 550, width: 520, height: 395, transform: `translate(${col === 1 ? 0 : (1 - p) * side * 900}px, ${col === 1 ? (1 - p) * side * 700 : 0}px) rotate(${(1 - p) * side * 6 + side * 0.8}deg)`}}>
                <div style={{position: 'absolute', inset: 0, padding: 9, background: '#fff', borderRadius: 14, boxShadow: '0 20px 44px rgba(0,0,0,0.5)'}}>
                  <div style={{width: '100%', height: '100%', overflow: 'hidden', borderRadius: 8, position: 'relative'}}>
                    <Img src={staticFile(`ps/img/${f}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 + pt * 0.03})`}} />
                    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, padding: '36px 10px 12px', background: 'linear-gradient(transparent, rgba(0,0,0,0.85))'}}>
                      <div style={{...HEAD, fontSize: name.length > 20 ? 23 : 27, color: '#fff', textAlign: 'center', opacity: eout(pt, 0.2 + i * 0.06, 0.5 + i * 0.06)}}>{name}</div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          {pt < 0.1 ? <AbsoluteFill style={{background: '#fff', opacity: 0.5 * (1 - pt / 0.1)}} /> : null}
        </>
      ) : (
        <div style={{position: 'absolute', left: (1920 - (6 * 260 + 5 * 14)) / 2, top: 220, display: 'grid', gridTemplateColumns: 'repeat(6, 260px)', gap: 14, transform: `scale(${interpolate(eio(lt - mos, 0, 2.2), [0, 1], [1.5, 1])})`, transformOrigin: '50% 40%'}}>
          {PHOTOS.map(([f], i) => (
            <div key={f} style={{width: 260, height: 180, borderRadius: 10, overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 10px 24px rgba(0,0,0,0.4)', transform: `scale(${sp(lt - mos, i * 0.03, 14, 200)})`}}><Img src={staticFile(`ps/img/${f}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></div>
          ))}
          <div style={{width: 260, height: 180, borderRadius: 10, background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center', ...HEAD, fontSize: 44, color: '#fff', transform: `scale(${sp(lt - mos, 0.8, 10)})`}}>+ YOU?</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
const EndWide: React.FC = () => {
  const lt = useCurrentFrame() / FPS;
  const lines = ['BOND.', 'PLAY.', 'GROW.'];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 90% at 35% 40%, #ffffff 0%, #eaf6f1 60%, #cfe9df 100%)'}}>
      <div style={{position: 'absolute', left: 90, top: 130, width: 900, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{display: 'flex', gap: 24}}>{lines.map((w, i) => <Kinetic key={w} text={w} lt={lt} at0={0.1 + i * 0.35} size={64} color={[GREEN, SKY, '#16352b'][i]} stagger={0.03} style={{textShadow: 'none'}} />)}</div>
        <Img src={staticFile('ps/img/logo.png')} style={{width: 820, marginTop: 50, transform: `scale(${0.75 + 0.25 * sp(lt, 1.0, 14, 120)})`, opacity: eout(lt, 1.0, 1.5)}} />
        <div style={{marginTop: 40, textAlign: 'center', fontFamily: BODY, fontWeight: 600, fontSize: 42, lineHeight: 1.35, color: '#16352b', opacity: eout(lt, 1.8, 2.3)}}>Team building · Leadership camps<br />School & corporate retreats</div>
      </div>
      <div style={{position: 'absolute', left: 1060, top: 120, bottom: 120, width: 2, background: 'rgba(22,53,43,0.18)', transform: `scaleY(${eout(lt, 1.2, 2.0)})`}} />
      <div style={{position: 'absolute', left: 1140, top: 150, width: 700, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 26}}>
        <Img src={staticFile('ps/img/hrdcorp.png')} style={{height: 200, transform: `scale(${sp(lt, 2.4, 11)})`, transformOrigin: 'left center'}} />
        <div style={{...HEAD, fontSize: 40, color: '#fff', padding: '20px 40px', borderRadius: 60, background: `linear-gradient(90deg, ${GREEN}, #0e7f63)`, boxShadow: '0 16px 40px rgba(18,160,90,0.4)', transform: `scale(${sp(lt, 3.1, 10) * (1 + 0.03 * Math.sin(lt * 6))})`, transformOrigin: 'left center'}}>BOOK YOUR CAMP NOW</div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 16, marginTop: 10}}>
          {CONTACT.map(([icon, txt, col], i) => {
            const q = sp(lt, 3.5 + i * 0.18, 14);
            return (
              <div key={txt} style={{display: 'flex', alignItems: 'center', gap: 18, transform: `translateX(${(1 - q) * 120}px)`, opacity: Math.min(1, q * 1.5)}}>
                <div style={{width: 52, height: 52, borderRadius: 26, background: col, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: BODY, fontWeight: 800, fontSize: 30, flexShrink: 0}}>{icon}</div>
                <div style={{fontFamily: BODY, fontWeight: 650, fontSize: 34, color: '#16352b', whiteSpace: 'nowrap'}}>{txt}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};
/** fit a 1080x1920 card's content band [y0, y1] into the current frame height (no-op at 9:16) */
const Fit: React.FC<{bg: string; y0: number; y1: number; children: React.ReactNode}> = ({bg, y0, y1, children}) => {
  if (H >= 1920 && W <= 1080) return <>{children}</>;
  const k = Math.min(1, (H - 40) / (y1 - y0));
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: (W - 1080 * k) / 2, top: 20 + ((H - 40) - (y1 - y0) * k) / 2 - y0 * k, width: 1080, height: 1920, transform: `scale(${k})`, transformOrigin: '0 0'}}>{children}</div>
    </AbsoluteFill>
  );
};
export const CampPremium: React.FC<{music: number; nat: number; h?: number; w?: number}> = ({music, nat, h = 1920, w = 1080}) => {
  H = h;
  W = w;
  const t = useCurrentFrame() / FPS;
  const sfx: {t: number; s: string; v: number}[] = [
    {t: 0.15, s: 'riser_long', v: 0.22}, {t: 1.0, s: 'whoosh_organic', v: 0.3}, {t: 1.3, s: 'heaven_bells', v: 0.14},
    ...HOOK.map((_, i) => ({t: B(8 + i) - 0.02, s: i % 2 ? 'whoosh_short_a' : 'whoosh_short_b', v: 0.26})),
    {t: B(8), s: 'boom', v: 0.38}, {t: B(10), s: 'boom', v: 0.3},
    ...SCENES.flatMap((s) => [{t: B(s.a) - OVERLAP - 0.05, s: 'whoosh_fast', v: 0.34}, {t: B(s.a), s: 'thud', v: 0.22}, {t: B(s.a) + 0.25, s: 'whoosh_slide', v: 0.14}, {t: B(s.a) + 0.55, s: 'whoosh_slide', v: 0.12}]),
    {t: B(PH0) - 1.6, s: 'riser', v: 0.25},
    ...GROUPS.flatMap((_, i) => [{t: B(PH0 + i * PH_LEN), s: 'shutter', v: 0.35}, {t: B(PH0 + i * PH_LEN) + 0.05, s: 'whoosh_fast', v: 0.22}]),
    {t: B(MOSAIC) - 0.05, s: 'boom', v: 0.3}, {t: B(MOSAIC) + 0.1, s: 'riser', v: 0.15},
    {t: B(END0) - 0.1, s: 'whoosh_slide', v: 0.35}, {t: B(END0) + 2.4, s: 'ping', v: 0.3}, {t: B(END0) + 3.1, s: 'snap_glassy', v: 0.3},
    ...[0, 1, 2, 3].map((i) => ({t: B(END0) + 3.5 + i * 0.18, s: 'click', v: 0.22})),
  ];
  // beat pulse during activity scenes
  const k = (t - B(0)) / (B(1) - B(0));
  const pulse = t > B(16) && t < B(PH0) ? 1 + 0.01 * Math.exp(-((k % 2) * (B(1) - B(0))) * 9) : 1;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Sequence from={0} durationInFrames={Math.round(B(8) * FPS) + 1}><Opening /></Sequence>
      <Sequence from={Math.round(B(8) * FPS)} durationInFrames={Math.round((B(16) - B(8)) * FPS) + 1}><Hook /></Sequence>
      <AbsoluteFill style={{transform: `scale(${pulse})`}}>
        {SCENES.map((s) => (
          <Sequence key={s.n} from={Math.round((B(s.a) - OVERLAP) * FPS)} durationInFrames={Math.round((B(s.b) - B(s.a) + OVERLAP) * FPS) + 1}>
            <SplitScene s={s} nat={nat} />
          </Sequence>
        ))}
      </AbsoluteFill>
      {/* clients gallery + ending: unchanged */}
      <Sequence from={Math.round(B(PH0) * FPS)} durationInFrames={Math.round((B(END0) - B(PH0)) * FPS) + 1}>
        {W > H ? <GalleryWide /> : <Fit bg="radial-gradient(ellipse 90% 70% at 50% 40%, #1d5a48 0%, #0a1d17 70%)" y0={120} y1={1560}><Trusted /></Fit>}
      </Sequence>
      <Sequence from={Math.round(B(END0) * FPS)}>
        {W > H ? <EndWide /> : <Fit bg="radial-gradient(ellipse 100% 70% at 50% 35%, #ffffff 0%, #eaf6f1 60%, #cfe9df 100%)" y0={170} y1={1580}><EndCard /></Fit>}
      </Sequence>
      <Grain />
      {music > 0 ? <Audio src={staticFile('music/rocket.mp3')} volume={(f) => music * interpolate(f / FPS, [0, 0.4, CAMP_DUR - 2.2, CAMP_DUR], [0.5, 1, 1, 0], cl)} /> : null}
      {sfx.map((x, i) => <Sequence key={i} from={Math.max(0, Math.round(x.t * FPS))} layout="none"><Audio src={staticFile(`sfx/${x.s}.mp3`)} volume={x.v} /></Sequence>)}
    </AbsoluteFill>
  );
};
