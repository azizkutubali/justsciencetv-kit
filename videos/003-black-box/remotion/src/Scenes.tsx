// Video 003: black box. NEW scene drawings for this video (2D cartoon cutaway, charcoal + safety orange).
// Every scene has its own camera move. Mechanisms are GENERIC (no brand, no specific model).
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { C } from "./theme";
import { wordF } from "./timing";

const W = 1080;
const H = 1920;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

type Cam = { s: number; x: number; y: number; r?: number };
// Camera: interpolates zoom / pan / roll across the scene, with optional shake at frame `shakeAt`.
const Camera: React.FC<{ dur: number; a: Cam; b: Cam; shakeAt?: number; children: React.ReactNode }> = ({
  dur, a, b, shakeAt, children,
}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: ease });
  const s = a.s + (b.s - a.s) * t;
  const x = a.x + (b.x - a.x) * t;
  const y = a.y + (b.y - a.y) * t;
  const r = (a.r ?? 0) + ((b.r ?? 0) - (a.r ?? 0)) * t;
  let sx = 0, sy = 0;
  if (shakeAt !== undefined && f >= shakeAt && f < shakeAt + 14) {
    const k = 1 - (f - shakeAt) / 14;
    sx = Math.sin(f * 2.7) * 26 * k;
    sy = Math.cos(f * 3.3) * 20 * k;
  }
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <g transform={`translate(${W / 2 + x + sx} ${H * 0.58 + y + sy}) rotate(${r}) scale(${s}) translate(${-W / 2} ${-H * 0.58})`}>
        {children}
      </g>
    </svg>
  );
};

const Backdrop: React.FC<{ tint?: string }> = ({ tint = C.bg }) => (
  <>
    <rect x={-2000} y={-2000} width={W + 4000} height={H + 4000} fill={tint} />
    {Array.from({ length: 30 }).map((_, i) => (
      <line key={i} x1={-1000} x2={W + 1000} y1={i * 90 - 300} y2={i * 90 - 300} stroke={C.line} strokeWidth={2} opacity={0.35} />
    ))}
  </>
);

const Label: React.FC<{ x: number; y: number; text: string; color?: string; size?: number; o?: number }> = ({
  x, y, text, color = C.white, size = 46, o = 1,
}) => (
  <text x={x} y={y} fill={color} fontSize={size} fontWeight={800} fontFamily="Fira Sans, DejaVu Sans, sans-serif"
    textAnchor="middle" opacity={o} stroke={C.bg} strokeWidth={8} paintOrder="stroke">
    {text}
  </text>
);

// Generic orange recorder: chassis with stripes, memory cylinder on top, beacon on the front.
const Recorder: React.FC<{ x: number; y: number; s?: number; open?: number; dimBody?: number; glow?: number }> = ({
  x, y, s = 1, open = 0, dimBody = 0, glow = 0,
}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {glow > 0 && <circle cx={0} cy={-170} r={170} fill={C.orange} opacity={0.25 * glow} />}
    <g opacity={1 - dimBody * 0.75}>
      <rect x={-260} y={-60} width={520} height={240} rx={22} fill={C.orange} stroke={C.orangeDark} strokeWidth={10} />
      {[-200, -120, -40, 40, 120, 200].map((sx) => (
        <rect key={sx} x={sx - 18} y={-60} width={36} height={240} fill={C.white} opacity={0.22} />
      ))}
      <rect x={-260} y={150} width={520} height={30} fill={C.orangeDark} />
      {open > 0 && (
        <g opacity={open}>
          <rect x={-230} y={-40} width={460} height={190} fill="#232a22" />
          <rect x={-210} y={-20} width={180} height={150} fill={C.board} />
          <rect x={10} y={-20} width={200} height={70} fill={C.board} />
          <rect x={10} y={65} width={200} height={65} fill={C.steelDark} />
          {[-180, -140, -100, -60].map((cx) => <rect key={cx} x={cx} y={10} width={24} height={24} fill="#111" />)}
          <path d="M -30 60 C 0 100 20 20 60 60" stroke={C.fire} strokeWidth={6} fill="none" />
        </g>
      )}
      <rect x={-300} y={20} width={50} height={90} rx={10} fill={C.steel} />
    </g>
    {/* memory cylinder */}
    <rect x={-140} y={-300} width={280} height={250} rx={40} fill={C.orange} stroke={C.orangeDark} strokeWidth={10} />
    <rect x={-140} y={-250} width={280} height={34} fill={C.white} opacity={0.6} />
    <rect x={-140} y={-140} width={280} height={34} fill={C.white} opacity={0.6} />
    <rect x={-160} y={-60} width={320} height={22} rx={8} fill={C.orangeDark} />
  </g>
);

const appear = (f: number, at: number, len = 10) => interpolate(f, [at, at + len], [0, 1], clamp);

// ---------------- scenes ----------------

export const S01: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const drop = spring({ frame: f, fps, config: { damping: 9 } });
  const flipAt = wordF("S01_hook", "black") || Math.round(dur * 0.7);
  const flip = interpolate(f, [flipAt, flipAt + 8], [0, 1], clamp);
  return (
    <Camera dur={dur} a={{ s: 0.9, x: 0, y: 0 }} b={{ s: 1.35, x: 0, y: 60 }} shakeAt={6}>
      <Backdrop />
      <g transform={`translate(0 ${(1 - drop) * -900})`}>
        <g transform={`translate(540 1150) scale(${Math.abs(1 - 2 * flip) + 0.02} 1) translate(-540 -1150)`}>
          {flip < 0.5 ? (
            <g>
              <rect x={280} y={900} width={520} height={420} rx={20} fill="#0c0d0f" stroke="#333" strokeWidth={8} />
              <Label x={540} y={1130} text="?" size={160} color="#444" />
            </g>
          ) : (
            <Recorder x={540} y={1200} s={1} />
          )}
        </g>
      </g>
      <Label x={540} y={1500} text={flip > 0.5 ? "NOT BLACK" : "BLACK BOX"} color={flip > 0.5 ? C.orange : C.white} size={80} />
    </Camera>
  );
};

export const S02: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const hit = (f % 40) / 40;
  const hy = interpolate(hit, [0, 0.4, 0.5, 1], [-260, 0, -40, -260]);
  const xAt = wordF("S02_myth", "real") || Math.round(dur * 0.65);
  const x = appear(f, xAt, 12);
  return (
    <Camera dur={dur} a={{ s: 1.2, x: -80, y: 0, r: -3 }} b={{ s: 1.0, x: 80, y: -40, r: 3 }}>
      <Backdrop tint="#22262c" />
      <polygon points="300,1000 720,940 840,1020 420,1090" fill={C.steel} />
      <polygon points="300,1000 420,1090 420,1300 300,1210" fill={C.steelDark} />
      <polygon points="420,1090 840,1020 840,1230 420,1300" fill="#7c8590" />
      <Label x={630} y={1180} text="MYTH" color={C.red} size={70} />
      <g transform={`translate(700 ${880 + hy}) rotate(-30)`}>
        <rect x={-15} y={-200} width={30} height={220} fill="#8a5a2b" />
        <rect x={-70} y={-240} width={140} height={60} rx={10} fill={C.steel} />
      </g>
      <g opacity={x} stroke={C.red} strokeWidth={40} strokeLinecap="round">
        <line x1={260} y1={900} x2={880} y2={1360} />
        <line x1={880} y1={900} x2={260} y2={1360} />
      </g>
    </Camera>
  );
};

export const S03: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const vAt = wordF("S03_what", "voices");
  const mAt = wordF("S03_what", "measurements");
  return (
    <Camera dur={dur} a={{ s: 1.2, x: 120, y: 0 }} b={{ s: 1.2, x: -120, y: 0 }}>
      <Backdrop />
      <g opacity={appear(f, 0)}>
        <Recorder x={300} y={1200} s={0.55} />
        <Label x={300} y={1400} text="VOICE" color={C.orange} />
        <g opacity={appear(f, vAt)}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <rect key={i} x={170 + i * 38} y={900 - Math.abs(Math.sin(f / 4 + i)) * 90} width={22}
              height={Math.abs(Math.sin(f / 4 + i)) * 180 + 10} rx={10} fill={C.white} />
          ))}
        </g>
      </g>
      <g opacity={appear(f, mAt || 20)}>
        <Recorder x={780} y={1200} s={0.55} />
        <Label x={780} y={1400} text="DATA" color={C.orange} />
        {["SPEED", "HEIGHT", "ENGINE"].map((t, i) => (
          <g key={t}>
            <polyline fill="none" stroke={[C.white, C.orangeLight, C.steel][i]} strokeWidth={6}
              points={Array.from({ length: 10 }).map((_, k) => `${640 + k * 30},${820 + i * 50 + Math.sin(f / 6 + k + i) * 18}`).join(" ")} />
          </g>
        ))}
      </g>
    </Camera>
  );
};

export const S04: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const open = appear(f, 8, 20);
  const brk = wordF("S04_break", "allowed") || Math.round(dur * 0.75);
  const crack = appear(f, brk, 6);
  return (
    <Camera dur={dur} a={{ s: 1.0, x: 0, y: 0 }} b={{ s: 1.7, x: 0, y: 260 }} shakeAt={brk}>
      <Backdrop />
      <g transform={`translate(${crack * -40} ${crack * 30}) rotate(${crack * -6} 540 1100)`}>
        <Recorder x={540} y={1100} open={open} />
      </g>
      {crack > 0 && (
        <g stroke={C.white} strokeWidth={8} fill="none" opacity={crack}>
          <path d="M 340 1080 L 400 1140 L 370 1200 L 430 1240" />
          <path d="M 640 1060 L 600 1130 L 660 1170" />
        </g>
      )}
      <Label x={540} y={1450} text="ALLOWED TO BREAK" color={C.red} o={crack} size={56} />
    </Camera>
  );
};

export const S05: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const g = appear(f, wordF("S05_module", "cylinder"), 15);
  return (
    <Camera dur={dur} a={{ s: 1.0, x: 0, y: 0 }} b={{ s: 1.9, x: 0, y: 520 }}>
      <Backdrop />
      <Recorder x={540} y={1250} dimBody={g} glow={g} open={1} />
      <circle cx={540} cy={1075} r={200 + Math.sin(f / 5) * 10} fill="none" stroke={C.white} strokeWidth={8}
        strokeDasharray="30 20" opacity={g} />
      <Label x={540} y={830} text="MEMORY UNIT" color={C.orange} o={g} size={52} />
    </Camera>
  );
};

export const S06: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const l1 = appear(f, wordF("S06_layers", "shell"), 12);
  const l2 = appear(f, wordF("S06_layers", "insulation"), 12);
  const l3 = appear(f, wordF("S06_layers", "memory"), 12);
  const zoom = 1 + l1 * 0.15 + l2 * 0.25 + l3 * 0.5;
  return (
    <Camera dur={dur} a={{ s: 1, x: 0, y: 0 }} b={{ s: 1, x: 0, y: 0 }}>
      <Backdrop />
      <g transform={`translate(540 1100) scale(${zoom})`}>
        <circle r={380} fill={C.steel} opacity={0.3 + l1 * 0.7} stroke={C.steelDark} strokeWidth={12} />
        <circle r={320} fill="#e8dcc2" opacity={l2} />
        {Array.from({ length: 40 }).map((_, i) => (
          <circle key={i} cx={Math.cos(i * 2.4) * (180 + (i % 5) * 25)} cy={Math.sin(i * 2.4) * (180 + (i % 5) * 25)} r={8} fill="#cdbf9f" opacity={l2} />
        ))}
        <g opacity={l3}>
          <rect x={-120} y={-80} width={240} height={160} rx={10} fill={C.board} />
          {[-80, -20, 40].map((x) => <rect key={x} x={x} y={-45} width={45} height={90} fill="#111" />)}
        </g>
      </g>
      <Label x={540} y={620} text={l3 > 0.5 ? "MEMORY CHIPS" : l2 > 0.5 ? "INSULATION" : "STEEL / TITANIUM"} color={C.orange} size={60} />
      <Label x={540} y={1650} text="generic" color={C.steel} size={34} />
    </Camera>
  );
};

export const S07: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const chipAt = wordF("S07_chips", "today's") || Math.round(dur / 2);
  const smoke = appear(f, 20, 30);
  return (
    <Camera dur={dur} a={{ s: 1.15, x: 90, y: 0 }} b={{ s: 1.15, x: -90, y: 0 }}>
      <Backdrop />
      <g transform="translate(270 1100)">
        {[-90, 90].map((cx) => (
          <g key={cx} transform={`translate(${cx} 0) rotate(${f * 6})`}>
            <circle r={80} fill="#333" stroke={C.steel} strokeWidth={8} />
            <circle r={18} fill={C.steel} />
          </g>
        ))}
        <path d={`M -90 80 C -40 ${160 + Math.sin(f / 3) * 40} 40 ${40 + Math.cos(f / 3) * 40} 90 80`} stroke="#6b4a2a" strokeWidth={10} fill="none" />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={-20 + i * 30} cy={-120 - ((f + i * 15) % 45) * 3} r={30} fill="#777" opacity={smoke * 0.5} />
        ))}
        <Label x={0} y={260} text="TAPE" color={C.red} />
      </g>
      <g transform="translate(810 1100)" opacity={appear(f, chipAt - 10, 15)}>
        <rect x={-130} y={-90} width={260} height={180} rx={14} fill={C.board} />
        {[-90, -20, 50].map((x) => <rect key={x} x={x} y={-50} width={50} height={100} fill="#111" />)}
        <Label x={0} y={260} text="SOLID STATE" color={C.orange} />
      </g>
    </Camera>
  );
};

export const S08: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const blink = Math.floor(f / 10) % 2;
  return (
    <Camera dur={dur} a={{ s: 0.95, x: 60, y: 40 }} b={{ s: 1.1, x: -40, y: 0 }}>
      <Backdrop tint="#20242a" />
      <rect x={-200} y={1380} width={1500} height={40} fill={C.steelDark} />
      <rect x={480} y={1200} width={120} height={180} fill={C.steel} />
      <Recorder x={540} y={1100} s={0.35} />
      {[180, 900].map((x) => <circle key={x} cx={x} cy={760} r={36} fill={blink ? C.red : "#4a1612"} />)}
      <g transform="translate(120 820)">
        <rect width={300} height={380} rx={18} fill={C.white} />
        {["IMPACT", "PIN", "CRUSH", "FIRE", "WATER"].map((t, i) => (
          <g key={t}>
            <rect x={30} y={40 + i * 66} width={40} height={40} fill="none" stroke={C.bg} strokeWidth={6} />
            <text x={90} y={74 + i * 66} fontSize={34} fontWeight={800} fill={C.bg} fontFamily="DejaVu Sans">{t}</text>
          </g>
        ))}
      </g>
    </Camera>
  );
};

export const S09: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const hitAt = Math.max(10, wordF("S09_impact", "shock"));
  const travel = interpolate(f, [0, hitAt], [-700, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const sAt = wordF("S09_impact", "ten") || Math.round(dur * 0.6);
  const sc = appear(f, sAt, 12);
  return (
    <Camera dur={dur} a={{ s: 1.2, x: 300, y: 0 }} b={{ s: 1.0, x: 0, y: 0 }} shakeAt={hitAt}>
      <Backdrop />
      <rect x={60} y={1010} width={200} height={140} rx={20} fill={C.steelDark} />
      <rect x={-600} y={1040} width={680} height={80} fill={C.steel} />
      <rect x={860} y={880} width={120} height={400} fill="#555" />
      <g transform={`translate(${760 + travel} 1080)`} opacity={1 - sc * 0.8}>
        <rect x={-90} y={-70} width={180} height={140} rx={30} fill={C.orange} stroke={C.orangeDark} strokeWidth={8} />
      </g>
      {f >= hitAt && f < hitAt + 10 && <circle cx={850} cy={1080} r={60 + (f - hitAt) * 25} fill={C.fire} opacity={0.6} />}
      <Label x={540} y={760} text="≈ 3,400 g" color={C.orange} size={90} o={appear(f, hitAt)} />
      <g opacity={sc}>
        <rect x={160} y={1250} width={300} height={20} fill={C.steel} />
        <rect x={280} y={1220} width={60} height={30} fill={C.board} />
        <Label x={310} y={1340} text="10 g chip" size={40} />
        <text x={540} y={1260} fontSize={80} fill={C.white} textAnchor="middle">→</text>
        <rect x={640} y={1130} width={240} height={160} rx={20} fill={C.orangeDark} />
        <rect x={720} y={1100} width={80} height={36} rx={10} fill="none" stroke={C.orangeDark} strokeWidth={12} />
        <Label x={760} y={1340} text="feels 34 kg" size={40} color={C.orange} />
      </g>
    </Camera>
  );
};

export const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const pinEnd = Math.max(15, Math.round(dur * 0.3));
  const py = interpolate(f, [0, pinEnd], [-700, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const cAt = wordF("S10_crush", "squeezed") || Math.round(dur * 0.5);
  const sq = interpolate(f, [cAt, cAt + 30], [0, 1], clamp);
  return (
    <Camera dur={dur} a={{ s: 1.1, x: 0, y: -260 }} b={{ s: 1.3, x: 0, y: 120 }} shakeAt={pinEnd}>
      <Backdrop />
      <rect x={-200} y={1300} width={1500} height={60} fill={C.steelDark} />
      <rect x={400} y={1060} width={280} height={240} rx={40} fill={C.orange} stroke={C.orangeDark} strokeWidth={10} />
      <g transform={`translate(540 ${880 + py})`} opacity={1 - sq}>
        <rect x={-40} y={-300} width={80} height={260} fill={C.steel} />
        <polygon points="-40,-40 40,-40 0,40" fill={C.steel} />
      </g>
      <g opacity={sq}>
        <rect x={400 - 260 + sq * 220} y={980} width={60} height={400} fill={C.steel} />
        <rect x={680 + 200 - sq * 220} y={980} width={60} height={400} fill={C.steel} />
        <Label x={540} y={880} text="≈ 5,000 lb" color={C.orange} size={80} />
        <Label x={540} y={1460} text="≈ a big SUV" size={48} />
      </g>
    </Camera>
  );
};

const Flames: React.FC<{ f: number; cx: number; base: number; n?: number; scale?: number }> = ({ f, cx, base, n = 9, scale = 1 }) => (
  <g>
    {Array.from({ length: n }).map((_, i) => {
      const x = cx + (i - (n - 1) / 2) * 70 * scale;
      const h = (220 + Math.sin(f / 3 + i * 1.7) * 80) * scale;
      return (
        <g key={i}>
          <path d={`M ${x - 45 * scale} ${base} Q ${x} ${base - h * 1.3} ${x + 45 * scale} ${base} Z`} fill={C.red} opacity={0.8} />
          <path d={`M ${x - 25 * scale} ${base} Q ${x} ${base - h} ${x + 25 * scale} ${base} Z`} fill={C.fire} />
        </g>
      );
    })}
  </g>
);

export const S11: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const temp = interpolate(f, [0, dur * 0.45], [20, 1100], clamp);
  const mAt = wordF("S11_fire", "melt") || Math.round(dur * 0.7);
  const melt = appear(f, mAt, 40);
  return (
    <Camera dur={dur} a={{ s: 1.0, x: 0, y: 0 }} b={{ s: 1.45, x: -80, y: 100 }}>
      <Backdrop tint="#2b1d17" />
      <rect x={420} y={1000} width={260} height={220} rx={40} fill={C.orange} stroke={C.orangeDark} strokeWidth={10} />
      <Flames f={f} cx={540} base={1300} />
      <g transform="translate(830 1300)">
        <path d={`M -80 0 L -80 ${-200 + melt * 180} Q 0 ${-230 + melt * 220} 80 ${-200 + melt * 180} L 80 0 Z`} fill="#c9ced4" />
        <Label x={0} y={70} text="aluminium" size={36} />
      </g>
      <g transform="translate(150 900)">
        <rect x={-30} y={0} width={60} height={360} rx={30} fill={C.white} />
        <rect x={-18} y={360 - (temp / 1100) * 340} width={36} height={(temp / 1100) * 340} fill={C.red} />
        <circle cx={0} cy={380} r={50} fill={C.red} />
      </g>
      <Label x={540} y={780} text={`${Math.round(temp)} °C · 1 hour`} color={C.fire} size={74} />
    </Camera>
  );
};

export const S12: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const hours = Math.min(10, Math.floor(interpolate(f, [0, dur * 0.85], [0, 10], clamp)));
  return (
    <Camera dur={dur} a={{ s: 1.2, x: 120, y: 0 }} b={{ s: 1.2, x: -120, y: -40 }}>
      <Backdrop tint="#241a16" />
      <rect x={420} y={1060} width={260} height={220} rx={40} fill={C.orange} stroke={C.orangeDark} strokeWidth={10} />
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx={400 + i * 22} cy={1300 + Math.sin(i) * 10} r={18} fill={C.red} opacity={0.4 + 0.4 * Math.abs(Math.sin(f / 8 + i))} />
      ))}
      <g transform="translate(540 820)">
        <circle r={150} fill={C.white} />
        <line x1={0} y1={0} x2={0} y2={-120} stroke={C.bg} strokeWidth={12} transform={`rotate(${f * 12})`} strokeLinecap="round" />
        <line x1={0} y1={0} x2={80} y2={0} stroke={C.orangeDark} strokeWidth={14} transform={`rotate(${f})`} strokeLinecap="round" />
      </g>
      <Label x={540} y={1460} text={`260 °C · ${hours} h / 10 h`} color={C.orangeLight} size={64} />
    </Camera>
  );
};

export const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const sink = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: ease });
  const depth = Math.round(sink * 20000);
  return (
    <Camera dur={dur} a={{ s: 1, x: 0, y: 0 }} b={{ s: 1, x: 0, y: 0 }}>
      <rect x={0} y={0} width={W} height={H} fill={sink > 0.5 ? C.seaDeep : C.sea} />
      <rect x={0} y={0} width={W} height={H} fill={C.seaDeep} opacity={sink} />
      {Array.from({ length: 12 }).map((_, i) => {
        const y = ((i * 200 - sink * 2400) % 2400 + 2400) % 2400 - 200;
        return (
          <g key={i}>
            <line x1={60} x2={140} y1={y} y2={y} stroke={C.white} strokeWidth={6} opacity={0.6} />
          </g>
        );
      })}
      <path d={`M 0 ${900 - sink * 1400} Q 540 ${860 - sink * 1400} 1080 ${920 - sink * 1400}`} stroke="#5b6b55" strokeWidth={30} fill="none" opacity={sink > 0.35 ? 1 : 0} />
      <Label x={540} y={Math.max(120, 880 - sink * 1400) - 40} text="most of the ocean floor" size={36} o={sink > 0.35 && sink < 0.9 ? 1 : 0} />
      {Array.from({ length: 8 }).map((_, i) => (
        <circle key={i} cx={500 + (i % 3) * 40} cy={1000 - ((f * 6 + i * 70) % 500)} r={10} fill={C.white} opacity={0.4} />
      ))}
      <g transform={`translate(540 1100) rotate(${Math.sin(f / 15) * 8})`}>
        <rect x={-120} y={-100} width={240} height={200} rx={40} fill={C.orange} stroke={C.orangeDark} strokeWidth={10} />
        {[-1, 1].map((d) => <polygon key={d} points={`${d * 260},-60 ${d * 160},0 ${d * 260},60`} fill={C.white} opacity={0.5} />)}
      </g>
      <Label x={540} y={1440} text={`${depth.toLocaleString("en-US")} ft`} color={C.orange} size={84} />
    </Camera>
  );
};

const Plane: React.FC<{ glow: number; f: number }> = ({ glow, f }) => (
  <g>
    <path d="M 100 1000 Q 60 1060 100 1120 L 1700 1120 L 1950 1010 L 1900 780 L 1820 780 L 1700 1000 Z" fill={C.white} />
    <rect x={180} y={1030} width={1400} height={14} fill={C.orange} />
    {Array.from({ length: 18 }).map((_, i) => <rect key={i} x={260 + i * 70} y={1010} width={30} height={30} rx={8} fill={C.steelDark} />)}
    <path d="M 800 1100 L 1100 1100 L 900 1330 L 760 1330 Z" fill={C.steel} />
    <g transform="translate(1680 1060)">
      <circle r={70} fill={C.orange} opacity={0.3 + 0.4 * glow * Math.abs(Math.sin(f / 6))} />
      <rect x={-40} y={-26} width={80} height={52} rx={8} fill={C.orange} />
    </g>
  </g>
);

export const S14: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const g = appear(f, wordF("S14_tail", "tail"), 12);
  return (
    <Camera dur={dur} a={{ s: 1.1, x: 500, y: 0 }} b={{ s: 1.5, x: -1600, y: 60 }}>
      <rect x={-3000} y={-2000} width={8000} height={6000} fill="#3a2f3a" />
      <rect x={-3000} y={1300} width={8000} height={2000} fill="#2a2228" />
      <Plane glow={g} f={f} />
      <Label x={1560} y={880} text="RECORDERS" color={C.orange} o={g} size={52} />
      <Label x={300} y={900} text="nose" color={C.steel} size={44} />
    </Camera>
  );
};

export const S15: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const nAt = wordF("S15_beacon", "ninety") || Math.round(dur * 0.8);
  const days = f < nAt ? 30 : 90;
  return (
    <Camera dur={dur} a={{ s: 1.6, x: 0, y: 200 }} b={{ s: 1.0, x: 0, y: 0 }}>
      <rect x={-2000} y={-2000} width={W + 4000} height={H + 4000} fill={C.seaDeep} />
      <path d="M -1000 1250 Q 300 1200 540 1240 T 2100 1230 L 2100 3000 L -1000 3000 Z" fill="#2b2a22" />
      {[0, 1, 2, 3].map((i) => {
        const r = ((f + i * 30) % 120) * 7;
        return <circle key={i} cx={560} cy={1190} r={r} fill="none" stroke={C.orangeLight} strokeWidth={6} opacity={1 - r / 840} />;
      })}
      <g transform="translate(540 1190) rotate(-12)">
        <rect x={-110} y={-60} width={220} height={120} rx={20} fill={C.orange} />
        <rect x={110} y={-20} width={50} height={40} rx={8} fill={C.steel} />
      </g>
      <Label x={540} y={1460} text={`pings for ${days} days`} color={C.orange} size={70} />
      <Label x={540} y={1530} text="1 ping / second" color={C.white} size={40} />
    </Camera>
  );
};

export const S16: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const beam = interpolate(f, [0, dur * 0.6], [-35, 12], clamp);
  return (
    <Camera dur={dur} a={{ s: 1.0, x: 0, y: 0 }} b={{ s: 1.4, x: 0, y: 160 }}>
      <rect x={-2000} y={-2000} width={W + 4000} height={H + 4000} fill="#0e0f11" />
      {Array.from({ length: 16 }).map((_, i) => (
        <polygon key={i} points={`${(i * 137) % 1000},${1150 + (i % 4) * 60} ${(i * 137) % 1000 + 140},${1100 + (i % 3) * 70} ${(i * 137) % 1000 + 90},${1260 + (i % 2) * 40}`} fill="#1f1f22" />
      ))}
      <g transform={`rotate(${beam} 540 200)`}>
        <polygon points="500,200 580,200 760,1500 320,1500" fill={C.white} opacity={0.12} />
      </g>
      <g transform="translate(560 1220)">
        <rect x={-110} y={-70} width={220} height={140} rx={18} fill={beam > 0 ? C.orange : "#4a2a10"} />
        {beam > 0 && [-60, 0, 60].map((x) => <rect key={x} x={x - 12} y={-70} width={24} height={140} fill={C.white} opacity={0.8} />)}
      </g>
      <Label x={540} y={1440} text="SAFETY ORANGE" color={C.orange} o={beam > 0 ? 1 : 0} size={64} />
    </Camera>
  );
};

export const S17: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const scr = appear(f, wordF("S17_lab", "connect") || Math.round(dur * 0.6), 12);
  return (
    <Camera dur={dur} a={{ s: 1.0, x: 0, y: 0 }} b={{ s: 1.8, x: -160, y: 260 }}>
      <Backdrop tint="#23272d" />
      <rect x={-500} y={1260} width={2200} height={50} fill={C.steelDark} />
      <rect x={140} y={1150} width={220} height={110} rx={20} fill={C.orange} />
      <rect x={180} y={1100} width={140} height={60} fill={C.board} />
      <path d="M 330 1130 C 420 1060 480 1200 560 1110" stroke={C.white} strokeWidth={8} fill="none" />
      <rect x={560} y={860} width={420} height={280} rx={16} fill="#111" stroke={C.steel} strokeWidth={10} />
      <rect x={520} y={1140} width={500} height={40} rx={10} fill={C.steel} />
      <g opacity={scr}>
        <polyline fill="none" stroke={C.orange} strokeWidth={6}
          points={Array.from({ length: 20 }).map((_, k) => `${590 + k * 19},${940 + Math.sin(k + f / 3) * 30}`).join(" ")} />
        <polyline fill="none" stroke={C.white} strokeWidth={6}
          points={Array.from({ length: 20 }).map((_, k) => `${590 + k * 19},${1060 - k * 5 + Math.cos(k / 2) * 12}`).join(" ")} />
      </g>
    </Camera>
  );
};

export const S18: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], { ...clamp, easing: ease });
  const core = interpolate(t, [0, 0.5], [3, 0.15], clamp);
  const planeO = appear(f, Math.round(dur * 0.45), 25);
  return (
    <Camera dur={dur} a={{ s: 1, x: 0, y: 0 }} b={{ s: 1, x: 0, y: 0 }}>
      <rect x={0} y={0} width={W} height={H} fill="#2a1d24" />
      <rect x={0} y={0} width={W} height={H} fill={C.sky} opacity={planeO * 0.6} />
      <circle cx={540} cy={1300} r={220} fill={C.fire} opacity={planeO * 0.7} />
      <g transform={`translate(540 1050) scale(${core})`} opacity={1 - planeO}>
        <circle r={380} fill={C.steel} />
        <circle r={320} fill="#e8dcc2" />
        <rect x={-120} y={-80} width={240} height={160} rx={10} fill={C.board} />
        <circle r={140} fill={C.orange} opacity={0.4 + 0.3 * Math.sin(f / 5)} />
      </g>
      <g opacity={planeO} transform={`translate(${-300 + t * 300} ${-60}) scale(0.55)`}>
        <Plane glow={1} f={f} />
      </g>
    </Camera>
  );
};
