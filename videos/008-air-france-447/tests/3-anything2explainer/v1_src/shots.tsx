import React from 'react';
import {useCurrentFrame} from 'remotion';
import {kf, easeInOutPow, clamp01, FONT_ORB} from '../../common';
import {CText, Box, Pill, Svg, Check, Cross, SoftIn, MonoText, TechText, PURPLE, PURPLE_LIGHT, WHITE, GREY, GREEN, ORANGE, RED_DEEP, GLOW_RED, GLOW_PURPLE_S, exitOp} from '../../ui';
import {BigNumber, countTo, HeroGlow, CameraRig, Vignette} from '../../fx';
import {S} from '../../overlay/Overlay';

// 机体线稿（侧视，黑底白边）：以 (cx,cy) 为机身中心
const Plane: React.FC<{cx: number; cy: number; s?: number; rot?: number; sw?: number}> = ({cx, cy, s = 1, rot = 0, sw = 3}) => (
  <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${s})`} stroke={WHITE} strokeWidth={sw} strokeLinejoin="round" fill="#000">
    <path d="M -90 0 Q -90 -14 -60 -14 L 80 -14 Q 120 -12 132 0 Q 120 10 80 12 L -60 12 Q -90 12 -90 0 Z" />
    <path d="M -70 -14 L -98 -52 L -80 -52 L -40 -14 Z" />
    <path d="M -8 8 L -56 50 L -22 50 L 44 8 Z" />
    <rect x={-6} y={26} width={44} height={14} rx={7} />
    <line x1={90} y1={-4} x2={112} y2={-4} />
  </g>
);

const Fade: React.FC<{N: number; to: number; children: React.ReactNode}> = ({N, to, children}) => (
  <div style={{position: 'absolute', inset: 0, opacity: exitOp(N, to)}}>{children}</div>
);

// ---- A：02:10，速度读数消失（S01）----
export const ShotA: React.FC = () => {
  const F0 = S('S01').from;
  const TO = 272;
  const N = useCurrentFrame() + F0;
  const n = N - F0;
  const px = kf(n, [[0, 120], [190, 1150]], easeInOutPow(1.3));
  const fail = N >= 212;
  const spd = fail ? '---' : String(275 - Math.min(0, 0));
  return (
    <Fade N={N} to={TO}>
      <CameraRig N={N} keys={[{f: F0, x: 640, y: 360, s: 1}, {f: TO, x: 640, y: 360, s: 1.05}]}>
        <SoftIn N={N} f0={F0 + 2}>
          <BigNumber cx={640} cy={215} value="02:10" size={128} unit="UTC · IN THE MORNING" unitSize={24} />
        </SoftIn>
        <SoftIn N={N} f0={F0 + 30}>
          <Svg>
            <line x1={60} y1={420} x2={1220} y2={420} stroke={GREY} strokeWidth={2} strokeDasharray="2 12" strokeLinecap="round" />
            <Plane cx={px} cy={372} s={0.9} />
          </Svg>
        </SoftIn>
        <SoftIn N={N} f0={F0 + 134}>
          <Box x={440} y={470} w={400} h={96} r={12} stroke={fail ? RED_DEEP : WHITE} sw={3} glow={fail ? GLOW_RED : undefined} />
          <MonoText x={470} y={494} size={34} color={GREY}>AIRSPEED</MonoText>
          <MonoText x={700} y={494} size={44} color={fail ? ORANGE : WHITE} style={{fontWeight: 700}}>{fail ? '---' : '275 kt'}</MonoText>
          <Svg>
            <Cross cx={812} cy={518} size={28} sw={6} p={clamp01((N - 212) / 8)} />
          </Svg>
        </SoftIn>
      </CameraRig>
    </Fade>
  );
};

// ---- B：四分钟，228 人（S02–S03）----
export const ShotB: React.FC = () => {
  const F0 = 273;
  const TO = 438;
  const N = useCurrentFrame() + F0;
  const a = S('S02').from, b = a + 30;
  return (
    <Fade N={N} to={TO}>
      <CameraRig N={N} keys={[{f: F0, x: 640, y: 360, s: 1}, {f: TO, x: 640, y: 360, s: 1.05}]}>
        <SoftIn N={N} f0={a}>
          <BigNumber cx={380} cy={300} value={countTo(N - a, 0, 4, 18)} size={220} unit="MINUTES LATER" unitSize={26} />
        </SoftIn>
        <SoftIn N={N} f0={b}>
          <HeroGlow x={660} y={190} w={470} h={230} r={20} N={N} />
          <BigNumber cx={895} cy={300} value={countTo(N - b, 0, 228, 24)} size={170} unit="PEOPLE ON BOARD" unitSize={26} />
        </SoftIn>
        <SoftIn N={N} f0={S('S03').from + 4}>
          <Pill x={440} y={500} w={400} h={64} r={32} text="HARD TO BELIEVE" fontSize={30} stroke={PURPLE_LIGHT} sw={3} glow={GLOW_PURPLE_S} />
        </SoftIn>
      </CameraRig>
    </Fade>
  );
};

// ---- C：发动机没坏，机翼没断，风暴没撕碎飞机（S04–S05）----
const Card: React.FC<{N: number; f0: number; x: number; label: string; sub: string; ok: boolean}> = ({N, f0, x, label, sub, ok}) => (
  <SoftIn N={N} f0={f0}>
    <Box x={x} y={235} w={340} h={250} r={18} stroke={ok ? WHITE : ORANGE} sw={3} />
    <CText cx={x + 170} cy={310} size={44} weight={800} color={WHITE} letterSpacing={2}>{label}</CText>
    <CText cx={x + 170} cy={360} size={24} weight={500} color={GREY} letterSpacing={3}>{sub}</CText>
    <Svg>
      {ok ? <Check cx={x + 170} cy={430} size={72} p={clamp01((N - f0 - 6) / 10)} /> : <Cross cx={x + 170} cy={430} size={56} p={clamp01((N - f0 - 6) / 10)} />}
    </Svg>
  </SoftIn>
);
export const ShotC: React.FC = () => {
  const F0 = 439;
  const TO = 585;
  const N = useCurrentFrame() + F0;
  return (
    <Fade N={N} to={TO}>
      <CameraRig N={N} keys={[{f: F0, x: 640, y: 360, s: 1}, {f: TO, x: 640, y: 360, s: 1.05}]}>
        <Card N={N} f0={S('S04').from + 2} x={60} label="ENGINES" sub="NO FAILURE" ok />
        <Card N={N} f0={S('S04').from + 38} x={470} label="WINGS" sub="NO BREAK" ok />
        <Card N={N} f0={S('S05').from} x={880} label="STORM" sub="DID NOT TEAR IT APART" ok={false} />
      </CameraRig>
    </Fade>
  );
};

// ---- D：飞机没坏，为什么会掉下来？（S06）----
export const ShotD: React.FC = () => {
  const F0 = 586;
  const TO = 700;
  const N = useCurrentFrame() + F0;
  const n = N - F0;
  const y = kf(n, [[0, 200], [100, 560]], easeInOutPow(2));
  const rot = kf(n, [[0, 0], [100, 14]], easeInOutPow(2));
  return (
    <Fade N={N} to={TO}>
      <CameraRig N={N} keys={[{f: F0, x: 640, y: 360, s: 1}, {f: TO, x: 640, y: 360, s: 1.05}]}>
        <SoftIn N={N} f0={F0 + 6}>
          <HeroGlow x={470} y={110} w={340} h={290} r={30} N={N} />
          <CText cx={640} cy={262} size={290} weight={900} family={FONT_ORB} color={WHITE} shadow={`6px 6px 0 ${PURPLE}, 0 0 28px rgba(102,45,248,.45)`}>?</CText>
        </SoftIn>
        <SoftIn N={N} f0={F0 + 20}>
          <Svg>
            <Plane cx={230} cy={y} s={0.6} rot={rot} />
            <Plane cx={1050} cy={y} s={0.6} rot={rot} />
          </Svg>
        </SoftIn>
        <SoftIn N={N} f0={S('S06').from + 28}>
          <TechText cx={640} cy={470} text="WHY DID IT FALL?" fontSize={46} scaleX={1} />
        </SoftIn>
      </CameraRig>
      <Vignette k={clamp01((N - F0) / 18)} alpha={0.35} />
    </Fade>
  );
};
