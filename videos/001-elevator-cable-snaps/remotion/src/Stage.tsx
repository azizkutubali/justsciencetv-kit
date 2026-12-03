import React from "react";
import {
  BUF_TOP,
  CAR_H,
  CUT_Y,
  FLOOR,
  ROOM_BOT,
  ROOM_TOP,
  StageState,
  WHEEL_Y,
} from "./states";

const INK = "#1d1b2e";
const SW = 5;
const FONT = "Fira Sans, DejaVu Sans, sans-serif";
const HI = "#ffe066";

const coil = (x: number, y0: number, y1: number, n = 8, amp = 22) => {
  const pts = [`M ${x} ${y0}`];
  for (let i = 0; i < n; i++) {
    const y = y0 + ((y1 - y0) * (i + 0.5)) / n;
    pts.push(`L ${x + (i % 2 ? amp : -amp)} ${y}`);
  }
  pts.push(`L ${x} ${y1}`);
  return pts.join(" ");
};

const rad = (d: number) => (d * Math.PI) / 180;

const Wheel: React.FC<{
  cx: number;
  cy: number;
  r: number;
  angle: number;
  fill: string;
}> = ({ cx, cy, r, angle, fill }) => (
  <g transform={`translate(${cx} ${cy})`}>
    <circle r={r} fill={fill} stroke={INK} strokeWidth={SW} />
    <g transform={`rotate(${angle})`}>
      {[0, 60, 120].map((a) => (
        <line
          key={a}
          x1={-r + 8}
          y1={0}
          x2={r - 8}
          y2={0}
          stroke={INK}
          strokeWidth={6}
          transform={`rotate(${a})`}
          strokeLinecap="round"
        />
      ))}
    </g>
    <circle r={11} fill="#fff" stroke={INK} strokeWidth={4} />
  </g>
);

const Person: React.FC<{
  x: number;
  y: number;
  color: string;
  hat?: boolean;
  breath?: boolean;
  worried?: boolean;
  scale?: number;
}> = ({ x, y, color, hat, breath, worried, scale = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <rect x={-17} y={-4} width={34} height={56} rx={14} fill={color} stroke={INK} strokeWidth={4} />
    <circle cx={0} cy={-24} r={21} fill="#ffd6a5" stroke={INK} strokeWidth={4} />
    {breath ? (
      <>
        <circle cx={-15} cy={-18} r={10} fill="#ffc08a" stroke={INK} strokeWidth={3} />
        <circle cx={15} cy={-18} r={10} fill="#ffc08a" stroke={INK} strokeWidth={3} />
        <path d="M -12 -31 L -4 -29 M 4 -29 L 12 -31" stroke={INK} strokeWidth={3} strokeLinecap="round" />
        <circle cx={0} cy={-15} r={4} fill={INK} />
      </>
    ) : worried ? (
      <>
        <circle cx={-7} cy={-26} r={5} fill="#fff" stroke={INK} strokeWidth={2} />
        <circle cx={7} cy={-26} r={5} fill="#fff" stroke={INK} strokeWidth={2} />
        <circle cx={-7} cy={-26} r={2} fill={INK} />
        <circle cx={7} cy={-26} r={2} fill={INK} />
        <circle cx={0} cy={-12} r={5} fill={INK} />
      </>
    ) : (
      <>
        <circle cx={-7} cy={-26} r={3} fill={INK} />
        <circle cx={7} cy={-26} r={3} fill={INK} />
        <path d="M -8 -14 Q 0 -8 8 -14" stroke={INK} strokeWidth={3} fill="none" />
      </>
    )}
    {hat ? (
      <>
        <rect x={-26} y={-50} width={52} height={8} rx={3} fill="#222" stroke={INK} strokeWidth={3} />
        <rect x={-15} y={-80} width={30} height={34} rx={3} fill="#222" stroke={INK} strokeWidth={3} />
      </>
    ) : null}
  </g>
);

const Tag: React.FC<{
  x: number;
  y: number;
  text: string;
  anchor: "start" | "end";
  alpha: number;
  lx: number;
}> = ({ x, y, text, anchor, alpha, lx }) => (
  <g opacity={alpha}>
    <line x1={x + (anchor === "start" ? -10 : 10)} y1={y - 14} x2={lx} y2={y - 14} stroke={INK} strokeWidth={4} strokeDasharray="8 8" />
    <text
      x={x}
      y={y}
      textAnchor={anchor}
      fontFamily={FONT}
      fontWeight={900}
      fontSize={46}
      fill={INK}
      stroke="#fff"
      strokeWidth={8}
      paintOrder="stroke"
    >
      {text}
    </text>
  </g>
);

export const Stage: React.FC<{ st: StageState }> = ({ st }) => {
  const pulse = 0.55 + 0.45 * Math.sin(st.t * 9);
  const { cam } = st;
  const sx = Math.sin(st.t * 47) * st.shake;
  const sy = Math.cos(st.t * 53) * st.shake;
  const springTop = st.carY - (st.showSpring ? st.springLen : 0);
  const ropeEnd = springTop - 6;
  const latchMax = 96;
  const L = 18 + (latchMax - 18) * st.latchOut;
  const padD = 82 - 25 * st.brakeClosed;
  const pitY = FLOOR - 55;
  const hiAll = st.hi.all ? pulse : 0;

  const teeth: React.ReactNode[] = [];
  for (let y = ROOM_BOT + 40; y < FLOOR - 20; y += 34) {
    teeth.push(
      <polygon key={`l${y}`} points={`306,${y} 322,${y + 9} 306,${y + 18}`} fill="#5d6b82" stroke={INK} strokeWidth={2} />,
      <polygon key={`r${y}`} points={`774,${y} 758,${y + 9} 774,${y + 18}`} fill="#5d6b82" stroke={INK} strokeWidth={2} />,
    );
  }

  const buildings: React.ReactNode[] = [];
  if (st.towerGrow > 0) {
    for (let i = -12; i < 26; i++) {
      const x0 = -1100 + i * 110;
      const w = 90 + ((i * 37 + 400) % 40);
      const h = 300 + ((i * 97 + 1000) % 700);
      if (x0 + w > 190 && x0 < 890) continue;
      buildings.push(
        <rect key={`b${i}`} x={x0} y={FLOOR - h} width={w} height={h} fill={i % 2 ? "#b6c8de" : "#9db4d2"} stroke={INK} strokeWidth={4} opacity={st.towerGrow} />,
      );
    }
  }

  const towerTop = ROOM_TOP - 1000 * st.towerGrow;
  const windows: React.ReactNode[] = [];
  if (st.towerGrow > 0) {
    for (let y = ROOM_TOP - 70; y > towerTop + 30; y -= 74) {
      for (let c = 0; c < 6; c++) {
        if (((Math.round(y) * 7 + c * 13) % 5) === 0) continue;
        windows.push(<rect key={`w${y}-${c}`} x={282 + c * 90} y={y - 40} width={50} height={40} rx={6} fill="#ffe9a8" stroke={INK} strokeWidth={3} />);
      }
    }
  }

  const badge = st.badge;
  const rowsData = [
    { n: "1", t: "Cut the motor power", c: "#ff9f1c" },
    { n: "2", t: "Clamp the machine brake", c: "#ef476f" },
    { n: "3", t: "Governor + safety brake", c: "#06a77d" },
  ];

  const crowdColors = ["#ef476f", "#118ab2", "#06d6a0", "#ffd166", "#8338ec", "#fb5607"];

  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <radialGradient id="vig" cx="50%" cy="50%" r="75%">
          <stop offset="55%" stopColor="#ef476f" stopOpacity="0" />
          <stop offset="100%" stopColor="#ef476f" stopOpacity="0.9" />
        </radialGradient>
        <radialGradient id="glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffe066" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#ffe066" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform={`translate(${540 + sx} ${1150 + sy}) scale(${cam.s}) translate(${-cam.cx} ${-cam.cy})`}>
        {buildings}
        <rect x={-3000} y={FLOOR} width={7000} height={1200} fill="#a67c52" />
        <rect x={-3000} y={FLOOR} width={7000} height={26} fill="#6bbf59" stroke={INK} strokeWidth={4} />

        {st.towerGrow > 0 ? (
          <g>
            <rect x={250} y={towerTop} width={580} height={ROOM_TOP - towerTop + 2} fill="#cdd9e8" stroke={INK} strokeWidth={SW} />
            {windows}
            <line x1={540} y1={towerTop} x2={540} y2={towerTop - 90} stroke={INK} strokeWidth={8} />
          </g>
        ) : null}

        <rect x={250} y={ROOM_BOT} width={580} height={FLOOR - ROOM_BOT} fill="#f7efe0" />
        {[300, 360, 420, 480, 540, 600, 660, 720, 780].map((x) => (
          <line key={x} x1={x} y1={ROOM_BOT} x2={x} y2={FLOOR} stroke="#eadfc9" strokeWidth={3} />
        ))}
        <rect x={250} y={ROOM_TOP} width={580} height={ROOM_BOT - ROOM_TOP} fill="#e6d8bd" stroke={INK} strokeWidth={SW} />
        <rect x={200} y={ROOM_TOP} width={50} height={FLOOR - ROOM_TOP} fill="#6c5b7b" stroke={INK} strokeWidth={SW} />
        <rect x={830} y={ROOM_TOP} width={50} height={FLOOR - ROOM_TOP} fill="#6c5b7b" stroke={INK} strokeWidth={SW} />

        {st.showRails > 0 ? (
          <g opacity={st.showRails}>
            <rect x={284} y={ROOM_BOT} width={22} height={FLOOR - ROOM_BOT} fill="#8d99ae" stroke={INK} strokeWidth={4} />
            <rect x={774} y={ROOM_BOT} width={22} height={FLOOR - ROOM_BOT} fill="#8d99ae" stroke={INK} strokeWidth={4} />
            {teeth}
            {st.hi.rails || st.hi.all ? (
              <g opacity={st.hi.rails ? pulse : hiAll}>
                <rect x={270} y={ROOM_BOT} width={60} height={FLOOR - ROOM_BOT} fill="none" stroke="#06d6a0" strokeWidth={10} rx={8} />
                <rect x={750} y={ROOM_BOT} width={60} height={FLOOR - ROOM_BOT} fill="none" stroke="#06d6a0" strokeWidth={10} rx={8} />
              </g>
            ) : null}
          </g>
        ) : null}

        <rect x={300} y={650} width={100} height={80} rx={10} fill="#4d908e" stroke={INK} strokeWidth={SW} />
        <text x={350} y={700} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#fff">
          MOTOR
        </text>

        {st.showBrake > 0 ? (
          <g opacity={st.showBrake}>
            <rect x={540 - padD - 16} y={650} width={16} height={80} fill="#6d6875" stroke={INK} strokeWidth={4} />
            <rect x={540 + padD} y={650} width={16} height={80} fill="#6d6875" stroke={INK} strokeWidth={4} />
            <rect x={540 - padD - 20} y={612} width={24} height={38} rx={5} fill="#3a86ff" stroke={INK} strokeWidth={4} />
            <rect x={540 + padD - 4} y={612} width={24} height={38} rx={5} fill="#3a86ff" stroke={INK} strokeWidth={4} />
            {st.magnet > 0 ? (
              <g opacity={st.magnet}>
                <circle cx={540 - padD - 8} cy={631} r={46} fill="url(#glow)" />
                <circle cx={540 + padD + 8} cy={631} r={46} fill="url(#glow)" />
              </g>
            ) : null}
            <polyline
              points={`430,650 430,598 ${540 - padD - 8},598 ${540 - padD - 8},612`}
              fill="none"
              stroke={st.switchOn ? "#ffbe0b" : "#9a8c98"}
              strokeWidth={6}
            />
            <polyline
              points={`${540 - padD - 8},598 ${540 + padD + 8},598 ${540 + padD + 8},612`}
              fill="none"
              stroke={st.switchOn ? "#ffbe0b" : "#9a8c98"}
              strokeWidth={6}
            />
            <circle cx={370} cy={650} r={10} fill="#fff" stroke={INK} strokeWidth={4} />
            <circle cx={430} cy={650} r={8} fill="#fff" stroke={INK} strokeWidth={4} />
            <line x1={370} y1={650} x2={st.switchOn ? 430 : 412} y2={st.switchOn ? 650 : 606} stroke={INK} strokeWidth={8} strokeLinecap="round" />
          </g>
        ) : null}

        <Wheel cx={540} cy={WHEEL_Y} r={55} angle={st.hoistAngle} fill="#bde0fe" />

        {st.showGov > 0 ? (
          <g opacity={st.showGov}>
            <line
              x1={645}
              y1={WHEEL_Y}
              x2={645}
              y2={pitY}
              stroke={st.govTension > 0 ? "#d00000" : "#6b4f3a"}
              strokeWidth={6}
              strokeDasharray="14 10"
              strokeDashoffset={st.carY}
            />
            <line
              x1={755}
              y1={WHEEL_Y}
              x2={755}
              y2={pitY}
              stroke={st.govTension > 0 ? "#d00000" : "#6b4f3a"}
              strokeWidth={6}
              strokeDasharray="14 10"
              strokeDashoffset={-st.carY}
            />
            {st.hi.govRope ? (
              <g opacity={pulse} fill="none" stroke={HI} strokeWidth={16}>
                <line x1={645} y1={WHEEL_Y} x2={645} y2={pitY} />
                <line x1={755} y1={WHEEL_Y} x2={755} y2={pitY} />
                <circle cx={700} cy={WHEEL_Y} r={62} />
                <circle cx={700} cy={pitY} r={62} />
              </g>
            ) : null}
            <Wheel cx={700} cy={pitY} r={55} angle={-st.govAngle} fill="#ffd6a5" />
            <g transform={`translate(700 ${WHEEL_Y})`}>
              {Array.from({ length: 16 }).map((_, i) => (
                <polygon
                  key={i}
                  points="-7,-60 7,-60 0,-72"
                  transform={`rotate(${i * 22.5})`}
                  fill="#6d6875"
                  stroke={INK}
                  strokeWidth={2}
                />
              ))}
              <circle r={56} fill="#ff9f1c" stroke={INK} strokeWidth={SW} />
              {[0, 180].map((a) => {
                const ang = rad(st.govAngle + a);
                const r = 20 + st.spread * 34;
                const x = Math.cos(ang) * r;
                const y = Math.sin(ang) * r;
                return (
                  <g key={a}>
                    <line x1={0} y1={0} x2={x} y2={y} stroke={INK} strokeWidth={6} strokeLinecap="round" />
                    <circle cx={x} cy={y} r={12} fill="#d62828" stroke={INK} strokeWidth={4} />
                  </g>
                );
              })}
              <circle r={10} fill="#fff" stroke={INK} strokeWidth={4} />
              {st.govLocked ? <circle r={64} fill="none" stroke="#d00000" strokeWidth={6} strokeDasharray="10 8" /> : null}
            </g>
          </g>
        ) : null}

        {st.cutAge < 0 ? (
          <line x1={540} y1={WHEEL_Y + 55} x2={540} y2={ropeEnd} stroke="#5b4636" strokeWidth={9} />
        ) : (
          <g>
            <line x1={540} y1={WHEEL_Y + 55} x2={540} y2={CUT_Y} stroke="#5b4636" strokeWidth={9} />
            <path d={`M 540 ${CUT_Y} l 8 10 l -12 8 l 10 10`} fill="none" stroke="#5b4636" strokeWidth={6} />
            <line x1={540} y1={ropeEnd - 100} x2={540} y2={ropeEnd} stroke="#5b4636" strokeWidth={9} />
          </g>
        )}
        {st.cutAge >= 0 && st.cutAge < 0.3 ? (
          <g opacity={1 - st.cutAge / 0.3} transform={`translate(540 ${CUT_Y}) scale(${0.6 + st.cutAge * 4})`}>
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={i} x1={0} y1={-18} x2={0} y2={-56} stroke="#ffbe0b" strokeWidth={8} strokeLinecap="round" transform={`rotate(${i * 36})`} />
            ))}
          </g>
        ) : null}

        <g transform={`translate(0 ${st.carY})`}>
          <rect x={400} y={0} width={280} height={CAR_H} rx={14} fill="#fff1b8" stroke={INK} strokeWidth={SW} />
          <rect x={410} y={CAR_H - 28} width={260} height={18} fill="#f2b705" stroke={INK} strokeWidth={3} />
          {st.people === "group" ? (
            <g>
              <Person x={460} y={172} color="#ef476f" worried={st.cutAge >= 0} />
              <Person x={540} y={172} color="#118ab2" worried={st.cutAge >= 0} />
              <Person x={620} y={172} color="#06d6a0" worried={st.cutAge >= 0} />
            </g>
          ) : null}
          {st.people === "hat" ? <Person x={540} y={172} color="#3a86ff" hat /> : null}
          {st.people === "breath" ? <Person x={540} y={176} color="#8338ec" breath scale={1.15} /> : null}
          <rect x={392} y={-12} width={296} height={26} rx={10} fill="#ffb703" stroke={INK} strokeWidth={SW} />
          {st.showGov > 0 ? (
            <g opacity={st.showGov}>
              <line x1={680} y1={40} x2={755} y2={40} stroke={INK} strokeWidth={6} />
              <rect x={743} y={28} width={24} height={26} rx={4} fill="#ff9f1c" stroke={INK} strokeWidth={4} />
            </g>
          ) : null}
          {st.showSpring ? (
            <g>
              {st.hi.spring ? <rect x={500} y={-st.springLen - 14} width={80} height={st.springLen + 22} rx={14} fill="none" stroke={HI} strokeWidth={14} opacity={pulse} /> : null}
              <path d={coil(540, -st.springLen, -12, 8, 24)} fill="none" stroke="#2b2d42" strokeWidth={8} strokeLinejoin="round" />
              <circle cx={540} cy={-st.springLen} r={9} fill="#fff" stroke={INK} strokeWidth={4} />
            </g>
          ) : null}
          {st.showSpring ? (
            <g>
              {st.hi.latches || st.hi.all ? (
                <g opacity={st.hi.latches ? pulse : hiAll}>
                  <rect x={400 - L - 22} y={178} width={L + 28} height={58} rx={10} fill="none" stroke={HI} strokeWidth={12} />
                  <rect x={680 - 6} y={178} width={L + 28} height={58} rx={10} fill="none" stroke={HI} strokeWidth={12} />
                </g>
              ) : null}
              <rect x={400 - L} y={192} width={L} height={24} rx={4} fill="#e63946" stroke={INK} strokeWidth={4} />
              <polygon points={`${400 - L},190 ${400 - L - 16},204 ${400 - L},218`} fill="#e63946" stroke={INK} strokeWidth={4} />
              <rect x={680} y={192} width={L} height={24} rx={4} fill="#e63946" stroke={INK} strokeWidth={4} />
              <polygon points={`${680 + L},190 ${680 + L + 16},204 ${680 + L},218`} fill="#e63946" stroke={INK} strokeWidth={4} />
            </g>
          ) : null}
        </g>

        {st.showBuffers > 0 ? (
          <g opacity={st.showBuffers}>
            {[470, 610].map((x) => (
              <g key={x}>
                <rect x={x - 36} y={FLOOR - 14} width={72} height={14} fill="#6d6875" stroke={INK} strokeWidth={4} />
                <path d={coil(x, BUF_TOP + st.bufferPress, FLOOR - 14, 6, 24)} fill="none" stroke="#2b2d42" strokeWidth={8} strokeLinejoin="round" />
                <rect x={x - 38} y={BUF_TOP + st.bufferPress - 10} width={76} height={12} rx={4} fill="#06a77d" stroke={INK} strokeWidth={4} />
              </g>
            ))}
          </g>
        ) : null}

        {st.dustAge >= 0 ? (
          <g opacity={Math.max(0, 1 - st.dustAge / 0.9)}>
            {[-1, -0.5, 0, 0.5, 1].map((k) => (
              <circle key={k} cx={540 + k * (60 + st.dustAge * 150)} cy={FLOOR - 14 - Math.abs(k) * 10} r={22 + st.dustAge * 60} fill="#e5d9c3" stroke={INK} strokeWidth={3} />
            ))}
          </g>
        ) : null}

        {st.crowd ? (
          <g>
            {Array.from({ length: 13 }).map((_, i) => (
              <Person key={i} x={130 + i * 65} y={FLOOR + 66} color={crowdColors[i % crowdColors.length]} scale={0.8} />
            ))}
          </g>
        ) : null}

        {st.tags > 0 ? (
          <g>
            <Tag x={860} y={WHEEL_Y + 14} text="Governor" anchor="start" alpha={Math.min(1, Math.max(0, st.tags * 4))} lx={760} />
            <Tag x={235} y={WHEEL_Y - 56} text="Brake" anchor="end" alpha={Math.min(1, Math.max(0, st.tags * 4 - 1))} lx={430} />
            <Tag x={235} y={st.carY + 214} text="Latches" anchor="end" alpha={Math.min(1, Math.max(0, st.tags * 4 - 2))} lx={380} />
            <Tag x={860} y={FLOOR - 28} text="Buffer" anchor="start" alpha={Math.min(1, Math.max(0, st.tags * 4 - 3))} lx={650} />
          </g>
        ) : null}
      </g>

      {st.speedLines > 0 ? (
        <g opacity={st.speedLines * 0.7}>
          {Array.from({ length: 14 }).map((_, i) => {
            const x = 80 + i * 70;
            const y = ((st.t * 1400 + i * 211) % 1500) + 380;
            return <line key={i} x1={x} y1={y} x2={x} y2={y + 160} stroke="#fff" strokeWidth={6} strokeLinecap="round" />;
          })}
        </g>
      ) : null}

      {st.danger > 0 ? <rect x={0} y={0} width={1080} height={1920} fill="url(#vig)" opacity={st.danger} /> : null}
      {st.dim > 0 ? <rect x={0} y={0} width={1080} height={1920} fill="#0b132b" opacity={st.dim} /> : null}

      {st.cardAlpha > 0 ? (
        <g opacity={st.cardAlpha}>
          <rect x={100} y={880} width={880} height={560} rx={44} fill="#fff" opacity={0.95} stroke={INK} strokeWidth={6} />
          {rowsData.map((r, i) => {
            const lit = st.rows > i;
            return (
              <g key={r.n} opacity={lit ? 1 : 0.35}>
                <circle cx={185} cy={985 + i * 150} r={46} fill={lit ? r.c : "#adb5bd"} stroke={INK} strokeWidth={5} />
                <text x={185} y={1003 + i * 150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={56} fill="#fff">
                  {r.n}
                </text>
                <text x={260} y={1003 + i * 150} fontFamily={FONT} fontWeight={lit ? 900 : 600} fontSize={52} fill={INK}>
                  {r.t}
                </text>
              </g>
            );
          })}
        </g>
      ) : null}

      {st.inset > 0 ? (
        <g opacity={st.inset} transform="translate(540 1500)">
          <rect x={-230} y={-190} width={460} height={380} rx={36} fill="#fff" opacity={0.93} stroke={INK} strokeWidth={5} />
          <g transform={`rotate(${st.insetP * 540})`}>
            <circle r={120} fill="#bde0fe" stroke={INK} strokeWidth={5} />
            {[0, 1, 2, 3, 4, 5].map((i) => {
              const a = rad(i * 60);
              const r = 40 + st.insetP * 78;
              return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={16} fill="#ef476f" stroke={INK} strokeWidth={4} />;
            })}
          </g>
          <text x={0} y={178} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill={INK}>
            Spin it fast…
          </text>
        </g>
      ) : null}

      {badge ? (
        <g opacity={badge.alpha} transform="translate(540 1560)">
          <rect x={-340} y={-60} width={680} height={120} rx={60} fill={badge.color} stroke={INK} strokeWidth={6} />
          <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={badge.text.length > 14 ? 54 : 70} fill="#fff">
            {badge.text}
          </text>
        </g>
      ) : null}

      {st.endCard > 0 ? (
        <g opacity={st.endCard} transform="translate(540 1590)">
          <rect x={-380} y={-70} width={760} height={140} rx={70} fill="#1d3557" stroke="#fff" strokeWidth={6} />
          <text x={0} y={24} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={72} fill="#fff">
            @justsciencetv
          </text>
        </g>
      ) : null}
    </svg>
  );
};
