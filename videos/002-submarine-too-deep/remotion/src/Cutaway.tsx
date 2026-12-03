// Video 002 visuals: CARTOON CUTAWAY (house style): ink outlines, flat colours. New drawings for this video.
// One main submarine (side view) is reused across scenes so the viewer always knows what they are looking at.
// All diagrams are simplified / generic. No real people, no logos.
import React from "react";
import { AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, Easing } from "remotion";
import { C, FONT } from "./theme";
import { wordF } from "./timing";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
type P = [number, number];

// ---------- low-poly helpers ----------
const shade = (hex: string, amt: number) => {
  const n = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const m = n.map((v) => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt)))));
  return `rgb(${m.join(",")})`;
};
const SHADES = [0.14, -0.1, 0.22, -0.16, 0.06, -0.04, 0.17, -0.12];

const INK = "#06101f";
// Flat-coloured shape with an ink outline.
const Facets: React.FC<{ pts: P[]; color: string; center?: P; seed?: number; stroke?: boolean }> = ({ pts, color }) => (
  <polygon points={pts.map((p) => p.join(",")).join(" ")} fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
);

// Ring: outer shape filled, inner hole cut out, both inked.
const Band: React.FC<{ outer: P[]; inner: P[]; color: string }> = ({ outer, inner, color }) => (
  <path
    d={`M${outer.map((p) => p.join(",")).join(" L")} Z M${[...inner].reverse().map((p) => p.join(",")).join(" L")} Z`}
    fill={color}
    stroke={INK}
    strokeWidth={6}
    strokeLinejoin="round"
    fillRule="evenodd"
  />
);

const Label: React.FC<{ x: number; y: number; children: React.ReactNode; color?: string; size?: number; opacity?: number; center?: boolean }> = ({ x, y, children, color = "#fff", size = 44, opacity = 1, center }) => (
  <div style={{ position: "absolute", left: center ? x - 400 : x, top: y, width: center ? 800 : undefined, textAlign: center ? "center" : "left", color, fontSize: size, fontWeight: 900, fontFamily: FONT, opacity, letterSpacing: 1, textShadow: "0 3px 0 #061226" }}>
    {children}
  </div>
);

const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
    {children}
  </svg>
);

// ---------- the main submarine: CUTAWAY side view. Local box ~ 600 x 170, nose to the right ----------
// Outer skin cut open to show: ballast tanks at both ends (with water level), the round pressure hull in the middle,
// and two compressed-air bottles. Generic layout.
const smooth = (pts: P[]) => pts.map((p) => p.join(",")).join(" ");
export const Sub: React.FC<{ x: number; y: number; s?: number; tilt?: number; ghost?: boolean; color?: string; water?: number; air?: boolean; inside?: boolean }> = ({ x, y, s = 1, tilt = 0, ghost, color = C.steel, water = 0, air, inside = true }) => {
  const hull = "M20,95 C20,60 70,48 140,48 L470,48 C540,48 600,70 600,95 C600,120 540,142 470,142 L140,142 C70,142 20,130 20,95 Z";
  return (
    <g transform={`translate(${x},${y}) rotate(${tilt}) scale(${s}) translate(-300,-80)`} opacity={ghost ? 0.35 : 1}>
      <polygon points={smooth([[24, 95], [-28, 50], [-12, 95], [-28, 140]])} fill={C.coral} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M330,48 L342,4 L432,4 L446,48 Z" fill={shade(color, -0.2)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={hull} fill={color} stroke={INK} strokeWidth={6} />
      {inside && (
        <g>
          {/* ballast tanks, aft and fore */}
          {[[48, 150], [470, 572]].map(([a, b], i) => (
            <g key={i}>
              <rect x={a} y={62} width={b - a} height={66} rx={26} fill="#16294a" stroke={INK} strokeWidth={4} />
              <rect x={a + 4} y={124 - 58 * water} width={b - a - 8} height={58 * water} rx={20} fill="#3f8fc4" />
            </g>
          ))}
          {/* pressure hull */}
          <rect x={170} y={58} width={280} height={74} rx={37} fill="#d9e3ec" stroke={INK} strokeWidth={5} />
          {/* air bottles */}
          {[220, 330].map((bx) => (
            <rect key={bx} x={bx} y={78} width={70} height={34} rx={16} fill={air ? C.frost : "#9fb4c8"} stroke={INK} strokeWidth={4} />
          ))}
        </g>
      )}
    </g>
  );
};

// Water background that darkens with depth (0 surface .. 1 abyss), with a few drifting facets.
export const Water: React.FC<{ depth: number }> = ({ depth }) => {
  const f = useCurrentFrame();
  const top = shade("#3f86b8", -0.7 * depth);
  const bottom = shade("#1c4a73", -0.75 * depth);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${top} 0%, ${bottom} 100%)` }}>
      <Svg>
        {Array.from({ length: 9 }, (_, i) => {
          const x = (i * 137) % 1000;
          const y = (((i * 263 - f * (0.6 + (i % 3) * 0.3)) % 1900) + 1900) % 1900;
          return <polygon key={i} points={`${x},${y} ${x + 18},${y + 30} ${x - 14},${y + 26}`} fill={C.cyan} opacity={0.12} />;
        })}
      </Svg>
    </AbsoluteFill>
  );
};

// Depth gauge, left side.
const Gauge: React.FC<{ v: number; line?: number }> = ({ v, line }) => (
  <Svg>
    <rect x={80} y={640} width={10} height={720} fill="#ffffff30" />
    {Array.from({ length: 9 }, (_, i) => <rect key={i} x={70} y={640 + i * 90} width={30} height={4} fill="#ffffff55" />)}
    {line !== undefined && <rect x={60} y={640 + line * 720} width={60} height={8} fill={C.coral} />}
    <polygon points={`${105},${640 + v * 720} ${140},${625 + v * 720} ${140},${655 + v * 720}`} fill={C.coral} />
  </Svg>
);

// ================= SCENES =================

// S01: the sub sinking; gauge needle creeping down.
export const S01: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const y = interpolate(f, [0, dur], [880, 1080]);
  return (
    <>
      <Svg>
        <Sub x={520} y={y} s={1.4} tilt={6} />
      </Svg>
      <Gauge v={interpolate(f, [0, dur], [0.1, 0.75])} />
      <Label x={60} y={590} size={28} color="#ffffff99">DEPTH</Label>
    </>
  );
};

// S02: 1963 paper card, then the sub dives.
export const S02: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const card = spring({ frame: f, fps, config: { damping: 14 } });
  const dive = interpolate(f, [wordF("S02_setup", "start"), dur], [0, 1], clamp);
  const cardPts: P[] = [[170, 700], [910, 680], [920, 1010], [180, 1030]];
  return (
    <>
      <Svg>
        <g transform={`translate(0, ${(1 - card) * 300 - dive * 900})`} opacity={1 - dive * 1.5}>
          <Facets pts={cardPts} color={"#efe3cc"} />
        </g>
        <Sub x={520} y={1200 + dive * 200} s={1.2} tilt={dive * 14} />
      </Svg>
      <div style={{ position: "absolute", left: 0, right: 0, top: 730 + (1 - card) * 300 - dive * 900, textAlign: "center", fontFamily: FONT, opacity: 1 - dive * 1.5 }}>
        <div style={{ fontSize: 170, fontWeight: 900, color: C.ink, letterSpacing: 6 }}>1963</div>
        <div style={{ fontSize: 36, color: "#7a5c3e", fontWeight: 800 }}>ONE CREW. ONE OBVIOUS FIX.</div>
      </div>
    </>
  );
};

// S03: every 10 m, one more "sky" block stacks on a small block.
export const S03: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const n = Math.min(5, Math.floor(interpolate(f, [10, dur - 10], [0, 5.99], clamp)));
  const base = 1260;
  return (
    <>
      <Svg>
        {Array.from({ length: n + 1 }, (_, i) => {
          const y = base - 150 - (i + 1) * 70;
          return <Facets key={i} seed={i} pts={[[420, y], [800, y], [800, y + 60], [420, y + 60]]} color={"#9fd4ef"} />;
        })}
        <Facets pts={[[480, base - 150], [740, base - 150], [740, base], [480, base]]} color={C.coral} />
      </Svg>
      {Array.from({ length: 6 }, (_, i) => (
        <Label key={i} x={80} y={660 + i * 115} size={44} color={i <= n ? "#fff" : "#ffffff44"}>{i * 10} m</Label>
      ))}
      <Label x={610} y={base + 20} size={80} center>{n + 1} atm</Label>
      <Label x={610} y={base + 115} size={34} color={C.cyan} center>+1 atm every 10 m</Label>
    </>
  );
};

// S04: a patch of hull the size of a postcard, three cars stacked on it.
const Car: React.FC<{ x: number; y: number; color: string }> = ({ x, y, color }) => (
  <g transform={`translate(${x},${y})`}>
    <Facets pts={[[-150, 0], [150, 0], [160, -50], [-160, -50]]} color={color} />
    <Facets pts={[[-90, -50], [80, -50], [50, -100], [-60, -100]]} color={shade(color, -0.1)} seed={3} />
    <Facets pts={[[-110, 10], [-80, -16], [-50, 10], [-80, 30]]} color={"#14202e"} />
    <Facets pts={[[50, 10], [80, -16], [110, 10], [80, 30]]} color={"#14202e"} />
  </g>
);
export const S04: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = wordF("S04_picture", "holding");
  const drop = (i: number) => interpolate(f, [at + i * 0.35 * fps, at + i * 0.35 * fps + 8], [-700, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const colors = [C.coral, "#e9c46a", "#8fd8f0"];
  return (
    <>
      <Svg>
        {/* curved hull plate */}
        <Facets pts={[[60, 1290], [300, 1250], [780, 1250], [1020, 1290], [1020, 1400], [60, 1400]]} color={C.steel} />
        <Facets pts={[[400, 1250], [680, 1250], [690, 1272], [390, 1272]]} color={C.coral} />
        {[0, 1, 2].map((i) => (f >= at + i * 0.35 * fps - 1 ? <Car key={i} x={540} y={1240 - i * 120 + drop(i)} color={colors[i]} /> : null))}
      </Svg>
      <Label x={70} y={640} size={76}>300 m</Label>
      <Label x={70} y={735} size={40} color={C.cyan}>≈ 31 atm</Label>
      <Label x={540} y={1300} size={34} color={"#061226"} center>POSTCARD-SIZED PATCH</Label>
    </>
  );
};

// S05: the same sub, cut open: tanks fill (sub dips), then air pushes water out (sub rises).
export const S05: React.FC = () => {
  const f = useCurrentFrame();
  const fill = interpolate(f, [wordF("S05_tanks", "fill"), wordF("S05_tanks", "fill") + 30], [0, 1], clamp);
  const push = interpolate(f, [wordF("S05_tanks", "push"), wordF("S05_tanks", "push") + 40], [0, 1], clamp);
  const water = fill * (1 - push);
  const y = 900 + water * 220;
  return (
    <>
      <Svg>
        <rect x={0} y={660} width={1080} height={6} fill="#ffffff40" />
        <Sub x={520} y={y} s={1.4} water={water} air={push > 0 && push < 1} />
      </Svg>
      <Label x={60} y={612} size={28} color="#ffffff88">SURFACE</Label>
      <Label x={250} y={y + 95} size={34} color={C.cyan} center>TANK</Label>
      <Label x={800} y={y + 95} size={34} color={C.cyan} center>TANK</Label>
      {push > 0 && push < 1 && <Label x={540} y={y - 190} size={44} color={C.frost} center>AIR PUSHES WATER OUT</Label>}
    </>
  );
};

// S06: cross-section ring of hull. Holds under arrows... then buckles all at once (generic).
const ringPts = (cx: number, cy: number, R: number, a: number, n = 28): P[] =>
  Array.from({ length: n }, (_, i) => {
    const th = (i / n) * Math.PI * 2;
    const r = R * (1 - a * Math.cos(3 * th));
    return [cx + r * Math.cos(th), cy + r * Math.sin(th)];
  });
export const S06: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = wordF("S06_limit", "gives");
  const a = interpolate(f, [at, at + 0.25 * fps], [0, 0.22], { ...clamp, easing: Easing.in(Easing.cubic) });
  const push = interpolate(f, [0, at], [0.3, 1], clamp);
  const broken = a > 0.04;
  const cx = 540, cy = 900;
  const marker = interpolate(f, [0, at], [0, 1], clamp);
  return (
    <>
      <Svg>
        <Band outer={ringPts(cx, cy, 230, a)} inner={ringPts(cx, cy, 190, a)} color={broken ? "#9a5a48" : C.steel} />
        {!broken &&
          Array.from({ length: 10 }, (_, i) => {
            const th = (i / 10) * Math.PI * 2 + 0.3;
            const r0 = 330 - 50 * push;
            const tip: P = [cx + (r0 - 60) * Math.cos(th), cy + (r0 - 60) * Math.sin(th)];
            const l: P = [cx + r0 * Math.cos(th - 0.1), cy + r0 * Math.sin(th - 0.1)];
            const r: P = [cx + r0 * Math.cos(th + 0.1), cy + r0 * Math.sin(th + 0.1)];
            return <polygon key={i} points={`${tip[0]},${tip[1]} ${l[0]},${l[1]} ${r[0]},${r[1]}`} fill={C.cyan} />;
          })}
        {/* depth scale under the ring */}
        <rect x={100} y={1260} width={760} height={6} fill="#ffffff50" />
        <rect x={440} y={1225} width={8} height={76} fill={C.coral} />
        <Facets pts={[[448, 1232], [860, 1232], [860, 1294], [448, 1294]]} color={"#5a2f33"} />
        <polygon points={`${100 + marker * 700},1240 ${120 + marker * 700},1263 ${100 + marker * 700},1286 ${80 + marker * 700},1263`} fill={C.frost} />
      </Svg>
      <Label x={330} y={1310} size={34} color={C.coral}>TEST DEPTH</Label>
      <Label x={500} y={1242} size={28} color="#ffd7cb">SAFETY MARGIN</Label>
      <Label x={70} y={1380} size={24} color="#ffffff66">generic illustration</Label>
    </>
  );
};

// S07: low-poly map, dive spot pin.
export const S07: React.FC = () => {
  const f = useCurrentFrame();
  const pin = interpolate(f, [wordF("S07_thresher", "thresher"), wordF("S07_thresher", "thresher") + 12], [0, 1], clamp);
  return (
    <>
      <Svg>
        <Facets pts={[[80, 640], [860, 640], [860, 1300], [80, 1300]]} color={"#a9c7d6"} />
        <Facets pts={[[80, 640], [330, 640], [300, 800], [350, 900], [290, 1020], [320, 1150], [260, 1300], [80, 1300]]} color={"#d8c7a5"} />
        <circle cx={600} cy={960} r={24 * pin} fill={C.coral} />
        <circle cx={600} cy={960} r={60 * pin} fill="none" stroke={C.coral} strokeWidth={5} opacity={0.6} />
      </Svg>
      <Label x={470} y={1220} size={34} color={"#2f4b5a"}>NORTH ATLANTIC</Label>
      <Label x={80} y={1330} size={52} opacity={pin}>USS THRESHER</Label>
      <Label x={80} y={1395} size={34} color={C.coral} opacity={pin}>10 APRIL 1963</Label>
    </>
  );
};

// S08: big sub, inside view: a pipe joint leaks, then air goes to the tanks.
export const S08: React.FC = () => {
  const f = useCurrentFrame();
  const leak = interpolate(f, [wordF("S08_leak", "pipe"), wordF("S08_leak", "pipe") + 15], [0, 1], clamp);
  const blow = interpolate(f, [wordF("S08_leak", "blew"), wordF("S08_leak", "blew") + 10], [0, 1], clamp);
  return (
    <>
      <Svg>
        <Sub x={520} y={1000} s={1.4} />
        {/* inside: pipe and joint */}
        <rect x={250} y={990} width={520} height={26} fill="#2a3f5a" />
        <Facets pts={[[490, 978], [530, 978], [530, 1028], [490, 1028]]} color={leak > 0 ? C.coral : "#a9bccf"} />
        {Array.from({ length: 10 }, (_, i) => {
          const t = ((f * 4 + i * 10) % 40) / 40;
          return <polygon key={i} points={`${510 + (i - 5) * 9 * t},${1030 + t * 70} ${518 + (i - 5) * 9 * t},${1042 + t * 70} ${502 + (i - 5) * 9 * t},${1042 + t * 70}`} fill="#5ab0e0" opacity={leak} />;
        })}
        {blow > 0 &&
          [-1, 1].map((d) => (
            <polygon key={d} points={`${540 + d * 330},${930} ${540 + d * 280},${905} ${540 + d * 280},${955}`} fill={C.frost} opacity={blow} />
          ))}
      </Svg>
      <Label x={510} y={860} size={42} color={C.coral} opacity={leak} center>PIPE JOINT</Label>
      <Label x={540} y={1160} size={42} color={C.frost} opacity={blow} center>BLOW THE TANKS</Label>
      <Label x={70} y={1380} size={24} color="#ffffff66">simplified · cause still debated</Label>
    </>
  );
};

// S09: close-up inside an air pipe: fast cold air, the strainer, ice growing.
export const S09: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const from = wordF("S09_ice", "moisture");
  const ice = interpolate(f, [from, dur - 10], [0, 1], clamp);
  const cold = interpolate(f, [0, from], [0, 1], clamp);
  const top = 760, h = 400, sx = 600;
  return (
    <>
      <Svg>
        <Facets pts={[[0, top - 40], [1080, top - 40], [1080, top], [0, top]]} color={C.steel} />
        <Facets pts={[[0, top + h], [1080, top + h], [1080, top + h + 40], [0, top + h + 40]]} color={C.steel} seed={3} />
        <rect x={0} y={top} width={1080} height={h} fill="#0e2340" />
        {Array.from({ length: 16 }, (_, i) => {
          const x = ((i * 97 + f * 20) % 1000) + 20;
          const y = top + 30 + ((i * 53) % (h - 60));
          return <polygon key={i} points={`${x},${y} ${x - 40},${y - 9} ${x - 40},${y + 9}`} fill={C.cyan} opacity={0.85} />;
        })}
        {/* strainer */}
        {Array.from({ length: 10 }, (_, i) => (
          <polygon key={i} points={`${sx},${top + i * 40} ${sx + 22},${top + i * 40 + 20} ${sx},${top + i * 40 + 40}`} fill="#c9d6e3" />
        ))}
        {/* ice facets */}
        {Array.from({ length: 12 }, (_, i) => {
          const y = top + 15 + i * 33;
          const s = (18 + (i % 3) * 14) * ice;
          return <polygon key={"i" + i} points={`${sx - s},${y} ${sx + 10},${y - s} ${sx + 10 + s},${y + 6} ${sx + 4},${y + s}`} fill={shade(C.frost, SHADES[i % 8] - 0.05)} opacity={ice} />;
        })}
      </Svg>
      <Label x={sx + 10} y={top + h + 60} size={46} color={C.coral} center>STRAINER</Label>
      {ice > 0.15 && <Label x={sx + 10} y={top - 120} size={56} color={C.frost} opacity={ice} center>ICE</Label>}
      <Label x={80} y={640} size={36}>AIR GETS COLD</Label>
      <Svg>
        <rect x={80} y={700} width={300} height={20} fill="#ffffff30" />
        <rect x={80} y={700} width={300 * (1 - 0.85 * cold)} height={20} fill={cold > 0.5 ? C.cyan : C.coral} />
      </Svg>
      <Label x={70} y={1380} size={24} color="#ffffff66">simplified diagram</Label>
    </>
  );
};

// S10: the sub sinks past the test-depth line; a small inset shows the iced strainer.
export const S10: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const y = interpolate(f, [wordF("S10_choke", "tanks"), dur], [820, 1260], clamp);
  return (
    <>
      <Svg>
        <rect x={0} y={1080} width={1080} height={8} fill={C.coral} />
        <rect x={0} y={1088} width={1080} height={340} fill="#5a2f3330" />
        <Sub x={500} y={y} s={1.1} tilt={10} />
        {/* inset */}
        <Facets pts={[[640, 620], [900, 620], [900, 780], [640, 780]]} color={"#0e2340"} />
        <rect x={760} y={620} width={30} height={160} fill={C.frost} />
        {[0, 1, 2].map((i) => <polygon key={i} points={`${750},${650 + i * 45} ${715},${640 + i * 45} ${715},${660 + i * 45}`} fill={C.cyan} />)}
      </Svg>
      <Label x={770} y={790} size={30} color={C.frost} center>ICE</Label>
      <Label x={600} y={1095} size={36} color={C.coral}>TEST DEPTH</Label>
    </>
  );
};

// S11: 129, quiet. Then the sister ship's dockside blow test fails.
export const S11: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const later = wordF("S11_loss", "later");
  const dots = interpolate(f, [0, 40], [0, 129], clamp);
  const out = interpolate(f, [later - 10, later + 5], [1, 0], clamp);
  const stamp = spring({ frame: f - wordF("S11_loss", "failed"), fps, config: { damping: 9 } });
  return (
    <AbsoluteFill style={{ background: "#02060e" }}>
      <Svg>
        <g opacity={out}>
          {Array.from({ length: 129 }, (_, i) => {
            const x = 150 + (i % 13) * 52, y = 680 + Math.floor(i / 13) * 52;
            return <polygon key={i} points={`${x},${y - 16} ${x + 15},${y + 10} ${x - 15},${y + 10}`} fill="#cfd9e6" opacity={i < dots ? 0.85 : 0} />;
          })}
        </g>
        {f > later - 5 && (
          <g opacity={1 - out}>
            <rect x={0} y={1080} width={1080} height={10} fill="#5d6b7c" />
            <Sub x={520} y={1000} s={1.25} color={"#4b5f78"} />
          </g>
        )}
      </Svg>
      <div style={{ opacity: out }}>
        <Label x={540} y={1240} size={90} center>129</Label>
      </div>
      {f > later - 5 && (
        <>
          <Label x={70} y={880} size={30} color="#ffffff88" opacity={1 - out}>SISTER SHIP · DOCKSIDE TEST</Label>
          <div style={{ position: "absolute", left: 200, top: 1160, padding: "14px 26px", border: `8px solid ${C.coral}`, color: C.coral, fontSize: 56, fontWeight: 900, fontFamily: FONT, transform: `rotate(-8deg) scale(${2 - Math.min(1, stamp)})`, opacity: Math.min(1, stamp) }}>
            BLOW TEST: FAILED
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// S12: SUBSAFE checklist on a low-poly card.
export const S12: React.FC = () => {
  const f = useCurrentFrame();
  const items = [
    { t: "TEST THE BLOW FROM DEPTH", at: wordF("S12_fix", "never") },
    { t: "DRY AIR", at: wordF("S12_fix", "dried") },
    { t: "WORKS AT EVERY DEPTH", at: wordF("S12_fix", "every") },
  ];
  const title = interpolate(f, [wordF("S12_fix", "subsafe") - 5, wordF("S12_fix", "subsafe") + 8], [0, 1], clamp);
  return (
    <>
      <Svg>
        <Facets pts={[[80, 640], [860, 640], [860, 1320], [80, 1320]]} color={"#1d4f86"} />
      </Svg>
      <Label x={130} y={680} size={90} opacity={title}>SUBSAFE</Label>
      {items.map((it, i) => {
        const on = interpolate(f, [it.at, it.at + 8], [0, 1], clamp);
        return (
          <div key={i} style={{ position: "absolute", left: 130, top: 860 + i * 140, display: "flex", alignItems: "center", gap: 26, opacity: 0.3 + 0.7 * on, fontFamily: FONT }}>
            <div style={{ width: 70, height: 70, background: on > 0.5 ? C.coral : "#ffffff22", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 54, fontWeight: 900, clipPath: "polygon(0 15%, 15% 0, 100% 0, 100% 85%, 85% 100%, 0 100%)" }}>
              {on > 0.5 ? "✓" : ""}
            </div>
            <div style={{ color: "#fff", fontSize: 42, fontWeight: 900, maxWidth: 580 }}>{it.t}</div>
          </div>
        );
      })}
    </>
  );
};

// S13: the same sub rising safely.
export const S13: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Svg>
        <Sub x={540} y={interpolate(f, [0, dur], [1250, 820])} s={1.4} tilt={-10} />
      </Svg>
      <Gauge v={interpolate(f, [0, dur], [0.85, 0.2])} />
    </>
  );
};

// S14: untested (frozen) vs tested (clear) strainer.
const Mini: React.FC<{ x: number; frozen: boolean; f: number }> = ({ x, frozen, f }) => (
  <g transform={`translate(${x}, 820)`}>
    <Facets pts={[[0, 0], [380, 0], [380, 24], [0, 24]]} color={C.steel} />
    <rect x={0} y={24} width={380} height={200} fill="#0e2340" />
    <Facets pts={[[0, 224], [380, 224], [380, 248], [0, 248]]} color={C.steel} seed={2} />
    <rect x={180} y={24} width={22} height={200} fill={frozen ? C.frost : "#c9d6e3"} opacity={frozen ? 1 : 0.5} />
    {Array.from({ length: 5 }, (_, i) => {
      const px = frozen ? 160 - (i % 3) * 26 : (f * 10 + i * 80) % 380;
      const py = 50 + i * 36;
      return <polygon key={i} points={`${px},${py} ${px - 34},${py - 8} ${px - 34},${py + 8}`} fill={C.cyan} />;
    })}
  </g>
);
export const S14: React.FC = () => {
  const f = useCurrentFrame();
  const right = interpolate(f, [wordF("S14_ending", "trusting") - 5, wordF("S14_ending", "trusting") + 10], [0.3, 1], clamp);
  return (
    <>
      <Svg>
        <g opacity={1.3 - right}>
          <Mini x={50} frozen f={f} />
        </g>
        <g opacity={right}>
          <Mini x={490} frozen={false} f={f} />
        </g>
      </Svg>
      <Label x={240} y={1100} size={40} color={C.frost} opacity={1.3 - right} center>UNTESTED</Label>
      <Label x={680} y={1100} size={40} color={C.coral} opacity={right} center>TESTED</Label>
    </>
  );
};
