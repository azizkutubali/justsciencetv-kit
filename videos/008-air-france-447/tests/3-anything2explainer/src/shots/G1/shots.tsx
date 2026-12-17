// v2 (owner feedback 2026-12-16): pictures first. The only on-screen words are the clock digits and 228.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {kf, easeInOutPow, clamp01, FONT_ORB, rnd} from '../../common';
import {Svg, CText, PURPLE, PURPLE_LIGHT, WHITE, ORANGE, GREEN} from '../../ui';
import {EV} from './events';

const ramp = (N: number, a: number, len = 12) => clamp01((N - a) / len);
const ease = easeInOutPow(2);
const Full: React.FC<{children: React.ReactNode}> = ({children}) => <div style={{position: 'absolute', inset: 0}}>{children}</div>;
const Zoom: React.FC<{k: number; cx?: number; cy?: number; children: React.ReactNode}> = ({k, cx = 640, cy = 340, children}) => (
  <div style={{position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `scale(${k})`}}>{children}</div>
);

const Stars: React.FC<{N: number; h?: number}> = ({N, h = 470}) => (
  <g>{Array.from({length: 90}, (_, i) => <circle key={i} cx={rnd(i, 1) * 1280} cy={rnd(i, 2) * h} r={0.8 + rnd(i, 3) * 1.6} fill={WHITE} opacity={0.25 + 0.45 * Math.abs(Math.sin(N / 22 + i))} />)}</g>
);
const Sea: React.FC<{N: number; y?: number}> = ({N, y = 500}) => (
  <g>
    <rect x={0} y={y} width={1280} height={720 - y} fill="#0b1a3a" />
    <line x1={0} y1={y} x2={1280} y2={y} stroke={PURPLE_LIGHT} strokeWidth={3} />
    {[0, 1, 2, 3, 4].map((row) => (
      <path key={row} d={Array.from({length: 12}, (_, i) => `M ${((i * 130 + N * (1 + row * 0.5) + row * 47) % 1500) - 110} ${y + 24 + row * 34} q 28 -10 56 0`).join(' ')} fill="none" stroke="#3b5ea8" strokeWidth={3} strokeLinecap="round" />
    ))}
  </g>
);
const Plane: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} stroke="#10122a" strokeWidth={4} strokeLinejoin="round">
    <path d="M 20 -34 L 100 -92 L 134 -92 L 86 -34 Z" fill="#8d96ad" />
    <path d="M -168 -30 L -205 -128 L -160 -128 L -92 -40 Z" fill={PURPLE} />
    <path d="M -195 -6 C -195 -34 -160 -42 -120 -42 L 112 -42 C 180 -40 222 -16 228 2 C 214 26 170 36 112 36 L -122 36 C -170 36 -195 20 -195 -6 Z" fill="#f4f6fb" />
    <path d="M 176 -28 Q 208 -24 218 -6 L 180 -8 Z" fill="#26336a" />
    {Array.from({length: 12}, (_, i) => <circle key={i} cx={-130 + i * 24} cy={-12} r={6} fill="#ffe39a" strokeWidth={2} />)}
    <path d="M -20 20 L -128 118 L -78 118 L 76 20 Z" fill="#cfd6e8" />
    <rect x={-58} y={66} width={82} height={36} rx={18} fill="#9aa3ba" />
    <ellipse cx={22} cy={84} rx={10} ry={17} fill="#232844" />
  </g>
);
const Dial: React.FC<{x: number; y: number; r: number; min: number}> = ({x, y, r, min}) => {
  const hand = (deg: number, len: number, w: number, col: string) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return <line x1={x} y1={y} x2={x + len * Math.cos(a)} y2={y + len * Math.sin(a)} stroke={col} strokeWidth={w} strokeLinecap="round" />;
  };
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill="#10122a" stroke={WHITE} strokeWidth={6} />
      {Array.from({length: 12}, (_, i) => { const a = (i * Math.PI) / 6; return <line key={i} x1={x + (r - 18) * Math.sin(a)} y1={y - (r - 18) * Math.cos(a)} x2={x + (r - 7) * Math.sin(a)} y2={y - (r - 7) * Math.cos(a)} stroke={WHITE} strokeWidth={4} />; })}
      {hand(60 + min * 0.5, r * 0.5, 10, WHITE)}
      {hand(min * 6, r * 0.76, 6, ORANGE)}
      <circle cx={x} cy={y} r={9} fill={WHITE} />
    </g>
  );
};

// A1: night Atlantic, the aircraft, the clock at 02:10
export const Night: React.FC = () => {
  const N = useCurrentFrame() + 1;
  return (
    <Zoom k={kf(N, [[1, 1], [EV.over, 1.09]], ease)}>
      <Svg bloom={false}>
        <Stars N={N} />
        <circle cx={1110} cy={130} r={52} fill="#f3eec9" />
        <circle cx={1132} cy={116} r={46} fill="#05060f" />
        <Sea N={N} />
        <Plane x={kf(N, [[1, 570], [EV.over, 860]])} y={300 + 6 * Math.sin(N / 14)} s={1.15} />
        <g opacity={ramp(N, 6)}><Dial x={190} y={175} r={105} min={10} /></g>
      </Svg>
      <CText cx={190} cy={325} size={46} family={FONT_ORB} opacity={ramp(N, 10)}>02:10</CText>
    </Zoom>
  );
};

// A2: the speed sensor tube ices over
export const Pitot: React.FC = () => {
  const F0 = EV.over;
  const N = useCurrentFrame() + F0;
  const ice = clamp01((N - F0 - 14) / Math.max(1, EV.lost - F0 - 10));
  return (
    <Zoom k={kf(N, [[F0, 1], [EV.lost + 10, 1.16]], ease)} cx={800} cy={330}>
      <Svg bloom={false}>
        <path d="M -20 110 L 400 110 C 640 115 830 250 920 440 L -20 640 Z" fill="#e8ecf6" stroke="#10122a" strokeWidth={8} />
        <path d="M -20 470 L 920 440 L -20 640 Z" fill="#b9c1d6" />
        <path d="M 640 330 L 690 250 L 990 250 Q 1040 256 1040 280 Q 1040 304 990 310 L 735 310 L 720 340 Z" fill="#9aa3ba" stroke="#10122a" strokeWidth={8} strokeLinejoin="round" />
        <ellipse cx={1026} cy={280} rx={13} ry={24} fill="#141830" />
        {Array.from({length: 26}, (_, i) => {
          const x = 1230 - ((N * (9 + rnd(i, 4) * 8) + i * 83) % 260);
          return <line key={i} x1={x} y1={150 + rnd(i, 5) * 280} x2={x + 26} y2={150 + rnd(i, 5) * 280} stroke="#9fd8ff" strokeWidth={3} strokeLinecap="round" opacity={0.7} />;
        })}
        {Array.from({length: 34}, (_, i) => {
          const k = clamp01(ice * 34 - i);
          const x = 965 + rnd(i, 1) * 105, y = 238 + rnd(i, 2) * 86, r = (9 + rnd(i, 3) * 20) * k;
          return k <= 0 ? null : <path key={i} d={`M ${x - r} ${y} L ${x + r} ${y} M ${x - r / 2} ${y - r * 0.87} L ${x + r / 2} ${y + r * 0.87} M ${x + r / 2} ${y - r * 0.87} L ${x - r / 2} ${y + r * 0.87}`} stroke="#e4f6ff" strokeWidth={6} strokeLinecap="round" />;
        })}
      </Svg>
    </Zoom>
  );
};

// A3: the cockpit speed tape drops out
export const Tape: React.FC = () => {
  const F0 = EV.lost;
  const N = useCurrentFrame() + F0;
  const dead = N >= F0 + 7;
  const scroll = dead ? 0 : (N - F0) * 22;
  return (
    <Zoom k={kf(N, [[F0, 1.02], [EV.s2, 1.1]])}>
      <Svg bloom={false}>
        <rect x={180} y={25} width={920} height={560} rx={40} fill="#1a1e38" stroke={WHITE} strokeWidth={6} />
        <circle cx={790} cy={305} r={215} fill="#3f7fd0" stroke="#10122a" strokeWidth={8} />
        <path d="M 575 305 A 215 215 0 0 0 1005 305 Z" fill="#8a5a34" />
        <path d="M 670 305 L 750 305 L 790 330 L 830 305 L 910 305" fill="none" stroke="#ffd34d" strokeWidth={10} />
        <rect x={270} y={65} width={190} height={480} rx={14} fill={dead ? '#3a0d16' : '#10122a'} stroke={dead ? ORANGE : WHITE} strokeWidth={6} />
        {!dead && Array.from({length: 14}, (_, i) => { const y = 95 + ((i * 40 + scroll) % 470); return <line key={i} x1={300} y1={y} x2={i % 2 ? 350 : 385} y2={y} stroke={WHITE} strokeWidth={5} />; })}
        {!dead && <path d="M 460 330 L 400 300 L 400 360 Z" fill={GREEN} />}
        {dead && <path d="M 300 130 L 430 530 M 430 130 L 300 530" stroke={ORANGE} strokeWidth={22} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(N)} />}
      </Svg>
    </Zoom>
  );
};

// B: four minutes later; 228 lit windows go dark
export const Gone: React.FC = () => {
  const F0 = EV.s2;
  const N = useCurrentFrame() + F0;
  const min = kf(N, [[EV.four, 10], [EV.two, 14]], ease);
  const out = kf(N, [[EV.gone - 6, 0], [EV.s4 - 20, 1]]);
  return (
    <Zoom k={kf(N, [[F0, 1], [EV.s4, 1.07]])}>
      <Svg bloom={false}>
        <Dial x={265} y={240} r={160} min={min} />
        {Array.from({length: 228}, (_, i) => {
          const off = rnd(i, 7) < out;
          return <rect key={i} x={530 + (i % 19) * 37} y={110 + Math.floor(i / 19) * 34} width={23} height={24} rx={9} fill={off ? '#232746' : '#ffe39a'} opacity={ramp(N, EV.two - 4 + (i % 19), 8)} />;
        })}
      </Svg>
      <CText cx={265} cy={455} size={62} family={FONT_ORB}>{min < 13.5 ? (min < 11 ? '02:10' : '02:12') : '02:14'}</CText>
      <CText cx={866} cy={565} size={64} family={FONT_ORB} opacity={ramp(N, EV.two, 14)}>228</CText>
    </Zoom>
  );
};

// C: engine still turning, wing still whole
export const Whole: React.FC = () => {
  const F0 = EV.s4;
  const N = useCurrentFrame() + F0;
  const tick = (x: number, y: number, a: number) => (
    <g opacity={ramp(N, a, 6)}><circle cx={x} cy={y} r={52} fill={GREEN} /><path d={`M ${x - 24} ${y} L ${x - 6} ${y + 20} L ${x + 28} ${y - 20}`} fill="none" stroke="#10122a" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" /></g>
  );
  return (
    <Zoom k={kf(N, [[F0, 1], [EV.s5, 1.06]])}>
      <Svg bloom={false}>
        <Stars N={N} h={620} />
        <circle cx={330} cy={300} r={215} fill="#cfd6e8" stroke="#10122a" strokeWidth={8} />
        <circle cx={330} cy={300} r={172} fill="#141830" />
        <g transform={`rotate(${(N - F0) * 17} 330 300)`}>
          {Array.from({length: 18}, (_, i) => <path key={i} d="M 330 300 Q 372 222 340 130 L 368 135 Q 410 225 330 300 Z" fill="#8d96ad" transform={`rotate(${i * 20} 330 300)`} />)}
        </g>
        <circle cx={330} cy={300} r={52} fill="#e8ecf6" stroke="#10122a" strokeWidth={6} />
        <path d="M 620 430 L 1220 130 L 1250 150 L 1180 215 L 760 500 L 620 500 Z" fill="#e8ecf6" stroke="#10122a" strokeWidth={8} strokeLinejoin="round" />
        {[[780, 440], [920, 355], [1050, 275]].map(([x, y]) => <path key={x} d={`M ${x} ${y} q 40 14 92 40 q -52 8 -100 -14 Z`} fill="#9aa3ba" stroke="#10122a" strokeWidth={5} />)}
        {tick(500, 500, EV.engine + 6)}
        {tick(1110, 430, EV.wing + 6)}
      </Svg>
    </Zoom>
  );
};

// D: through the storm, still in one piece
export const Storm: React.FC = () => {
  const F0 = EV.s5;
  const N = useCurrentFrame() + F0;
  const flash = (a: number) => (N >= a && N < a + 9 ? 1 - (N - a) / 9 : 0);
  const f = Math.max(flash(EV.storm), flash(EV.tear + 4));
  const cloud = (x: number, y: number, s: number, c: string, v: number) => (
    <g transform={`translate(${x - (N - F0) * v} ${y}) scale(${s})`} fill={c}>
      <circle cx={0} cy={0} r={80} /><circle cx={85} cy={-40} r={95} /><circle cx={185} cy={-5} r={105} /><circle cx={275} cy={15} r={80} /><circle cx={140} cy={50} r={100} />
    </g>
  );
  return (
    <Zoom k={kf(N, [[F0, 1], [EV.s6, 1.08]])}>
      <Svg bloom={false}>
        <rect x={0} y={0} width={1280} height={720} fill={WHITE} opacity={0.16 * f} />
        {cloud(120, 190, 1.35, '#2c3060', 2.2)}
        {cloud(780, 140, 1.5, '#262a55', 2.2)}
        <Sea N={N} y={545} />
        {f > 0 && <g fill="#fff3a8" stroke="#10122a" strokeWidth={4} opacity={Math.min(1, f * 2)}><path d="M 1090 170 L 1025 335 L 1085 335 L 1000 525 L 1160 300 L 1095 300 L 1170 170 Z" /><path d="M 215 190 L 165 320 L 210 320 L 150 460 L 265 295 L 220 295 L 275 190 Z" /></g>}
        <Plane x={kf(N, [[F0, 470], [EV.s6, 720]])} y={330 + 14 * Math.sin((N - F0) / 5)} s={1.15} rot={3 * Math.sin((N - F0) / 9)} />
        {cloud(-60, 520, 0.9, '#3a3f78', 5)}
        {cloud(960, 500, 0.8, '#3a3f78', 5)}
      </Svg>
    </Zoom>
  );
};

// E: level, then nose up and sinking
export const Falling: React.FC = () => {
  const F0 = EV.s6;
  const N = useCurrentFrame() + F0;
  const x = kf(N, [[F0, 280], [EV.total, 700]]);
  const y = kf(N, [[F0, 205], [EV.fall - 14, 190], [EV.total - 12, 385]], ease);
  const rot = kf(N, [[F0, 0], [F0 + 24, -2], [EV.fall, -16]], ease);
  return (
    <Full>
      <Svg bloom={false}>
        <Stars N={N} />
        <Sea N={N} y={540} />
        <path d={`M 100 205 Q ${x - 140} 190 ${x - 200} ${y - 10}`} fill="none" stroke={PURPLE_LIGHT} strokeWidth={5} strokeDasharray="4 18" strokeLinecap="round" />
        <Plane x={x} y={y} s={1.1} rot={rot} />
      </Svg>
      <CText cx={1050} cy={250} size={260} weight={900} family={FONT_ORB} opacity={ramp(N, EV.fall, 10)} shadow={`8px 8px 0 ${PURPLE}`}>?</CText>
    </Full>
  );
};
