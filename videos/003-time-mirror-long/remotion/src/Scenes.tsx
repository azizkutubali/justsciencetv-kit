// Video 003: 36 NEW scenes. Each gets f (frame from scene start) and dur. Events tied to spoken words via wordF.
import React from "react";
import { C, FONT, SW } from "./theme";
import { wordF as W, ramp, keys, lerp } from "./timing";
import {
  Bg, Cam, Wave, Packet, Arrow, Film, Flash, Label, Tag, Clock, Door, Box, Car, Mirror, Fan, Paper, Magnifier, ClueBox,
} from "./Parts";

type P = { f: number; dur: number };
const ph = (f: number) => f * 0.28; // wiggle animation
const Y = 430; // main wave line (keeps clear of captions at the bottom)

// ---------------- shared mini-scenes
const Doors: React.FC<{ f: number; marks: string[]; focus: number; open?: number; openIdx?: number; glow?: number }> = ({ f, marks, focus, open = 0, openIdx = -1, glow = 0 }) => (
  <>
    <Bg f={f} />
    {[0, 1, 2].map((i) => (
      <Door key={i} x={560 + i * 400} y={400} num={i + 1} mark={marks[i]} open={i === openIdx ? open : 0} glow={i === focus ? glow : 0} />
    ))}
  </>
);

// A time-mirror event inside a film: violet packet travels right, at switch frame sw the film flips,
// a big lime packet continues right and a small flipped lime packet goes left.
const TimeMirror: React.FC<{ f: number; sw: number; y?: number; x0?: number; filmX?: number; filmW?: number; speed?: number; backAmp?: number; showFilm?: boolean }> = ({
  f, sw, y = Y, x0 = 200, filmX = 300, filmW = 1320, speed = 9, backAmp = 28, showFilm = true,
}) => {
  const on = ramp(f, sw, 4);
  const cx = x0 + Math.min(f, sw) * speed;
  const after = Math.max(0, f - sw);
  return (
    <>
      {showFilm && <Film x={filmX} y={y - 170} w={filmW} h={340} on={on} />}
      {f < sw && <Packet cx={cx} y={y} color={C.violet} phase={ph(f)} />}
      {f >= sw && (
        <>
          <Packet cx={cx + after * speed} y={y} color={C.lime} len={80} amp={50} phase={ph(f) * 1.4} />
          <Packet cx={cx - after * speed} y={y} color={C.lime} len={80} amp={backAmp} phase={-ph(f) * 1.4} flip w={140} />
          <Flash x={cx} y={y} r={400} a={1 - ramp(f, sw, 12)} />
        </>
      )}
    </>
  );
};

// ================= HOOK
const S01_beam: React.FC<P> = ({ f }) => {
  const sw = W("S01_beam", "yet");
  const camX = keys(f, [[0, 700], [sw, 1000], [sw + 60, 820]]);
  const ic = (i: number) => ramp(f, W("S01_beam", ["wall", "glass", "mirror"][i]), 8);
  return (
    <>
      <Bg f={f} />
      <Cam x={camX} y={480} z={1.05}>
        <TimeMirror f={f} sw={sw} speed={7} />
      </Cam>
      {["WALL", "GLASS", "MIRROR"].map((t, i) => (
        <g key={t} opacity={ic(i) * (1 - ramp(f, sw, 10))}>
          <Tag x={560 + i * 400} y={130} text={t} bg={C.paper} />
          <line x1={470 + i * 400} y1={160} x2={650 + i * 400} y2={100} stroke={C.red} strokeWidth={12} strokeLinecap="round" />
        </g>
      ))}
      <Tag x={960} y={130} text="NO MIRROR" alpha={ramp(f, sw, 10)} />
    </>
  );
};

const S02_question: React.FC<P> = ({ f }) => {
  const q = W("S02_question", "what");
  const z = keys(f, [[0, 0.8], [q - 20, 1.05], [q, 1.6]]);
  return (
    <>
      <Bg f={f} />
      <Cam x={keys(f, [[0, 960], [q, 1500]])} y={keys(f, [[0, 430], [q, 200]])} z={z}>
        <Paper x={960} y={430} head="LIGHT BOUNCES OFF TIME!" rot={lerp(-12, -3, ramp(f, 0, 20))} s={ramp(f, 0, 18)} />
        <Clock x={1500} y={200} r={100} a={f * 6} alpha={ramp(f, W("S02_question", "moment"), 12)} />
      </Cam>
      <Tag x={960} y={140} text="BOUNCE OFF A MOMENT?" size={56} alpha={ramp(f, q, 12)} />
    </>
  );
};

const S03_three: React.FC<P> = ({ f, dur }) => {
  const hop = Math.floor((f / 22) % 3);
  return (
    <>
      <Cam x={keys(f, [[0, 920], [dur, 1000]])} y={480} z={1.0}>
        <Doors f={f} marks={["", "", ""]} focus={-1} />
        <Label x={560 + hop * 400} y={110 - Math.abs(Math.sin(f * 0.14)) * 40} text="?" size={110} color={C.lime} />
      </Cam>
      <g opacity={ramp(f, W("S03_three", "clue"), 12)}>
        <ClueBox x={1650} y={720} open={0} />
        <Magnifier x={1520} y={640} s={0.7} />
      </g>
    </>
  );
};

// ================= ANSWER 1
const S04_timetravel: React.FC<P> = ({ f }) => {
  const o = ramp(f, 5, 25);
  const swirl = ramp(f, 25, 20);
  return (
    <>
      <Cam x={560} y={400} z={lerp(1, 2.6, ramp(f, 20, 40))}>
        <Doors f={f} marks={["", "", ""]} focus={0} open={o} openIdx={0} glow={1} />
        <g opacity={swirl} transform={`translate(560 380) rotate(${f * 6})`}>
          {[0, 1, 2, 3].map((i) => <circle key={i} r={30 + i * 22} fill="none" stroke={i % 2 ? C.violet : C.lime} strokeWidth={8} strokeDasharray="40 25" />)}
        </g>
      </Cam>
      <Tag x={960} y={120} text="ANSWER 1: TIME TRAVEL?" size={52} alpha={ramp(f, 15, 12)} bg={C.paper} />
    </>
  );
};

const S05_before: React.FC<P> = ({ f }) => {
  const det = W("S05_before", "detector");
  const las = W("S05_before", "laser");
  const no = W("S05_before", "nothing");
  const shake = f > no && f < no + 12 ? Math.sin(f * 3) * 12 : 0;
  return (
    <>
      <Bg f={f} />
      <Cam x={960 + shake} y={430} z={1}>
        <Box x={360} y={430} label="LASER" light={f > las ? 1 : 0} />
        <Box x={1560} y={430} label="DETECTOR" light={f > det ? 1 : 0} color={C.lime} />
        <Label x={1560} y={300} text="1st?!" size={56} color={C.lime} alpha={ramp(f, det, 8)} />
        <Label x={360} y={300} text="2nd?!" size={56} color={C.violet} alpha={ramp(f, las, 8)} />
        {f > las && <Packet cx={480 + (f - las) * 14} y={430} color={C.violet} phase={ph(f)} w={90} />}
      </Cam>
      <g opacity={ramp(f, no, 6)} transform={`translate(960 430) scale(${1.6 - 0.6 * ramp(f, no, 8)})`}>
        <g stroke={C.red} strokeWidth={40} strokeLinecap="round"><line x1={-150} y1={-150} x2={150} y2={150} /><line x1={150} y1={-150} x2={-150} y2={150} /></g>
      </g>
      <Tag x={960} y={720} text="NOPE" bg={C.red} fg={C.white} alpha={ramp(f, no + 6, 8)} />
    </>
  );
};

const S06_clock: React.FC<P> = ({ f }) => {
  const car = W("S06_clock", "car");
  const dash = W("S06_clock", "dashboard");
  const sw = 40;
  const inCar = ramp(f, car - 10, 20);
  return (
    <>
      <Bg f={f} />
      <g opacity={1 - inCar}>
        <TimeMirror f={f} sw={sw} x0={300} speed={8} />
        <Clock x={1720} y={130} r={80} a={f * 8} />
        <Tag x={500} y={700} text="TIME: FORWARD" bg={C.paper} alpha={ramp(f, W("S06_clock", "ticking"), 10)} />
        <Tag x={1400} y={700} text="DIRECTION: BACK" alpha={ramp(f, W("S06_clock", "direction"), 10)} />
      </g>
      <g opacity={inCar}>
        <Cam x={keys(f, [[car, 1100], [dash, 900]])} y={keys(f, [[car, 450], [dash, 420]])} z={keys(f, [[car, 1], [dash, 2.4]])}>
          <rect x={-2000} y={560} width={6000} height={40} fill="#3a3d4d" />
          {Array.from({ length: 30 }).map((_, i) => <rect key={i} x={-2000 + i * 200 + ((f * 6) % 200)} y={575} width={90} height={10} fill={C.paper} />)}
          <Car x={1000 - Math.max(0, f - car) * 1.5} y={560} />
          <Arrow x={760 - Math.max(0, f - car) * 1.5} y={470} dir={-1} color={C.lime} />
          <Clock x={1000 - Math.max(0, f - car) * 1.5 - 5} y={455} r={22} a={f * 8} />
        </Cam>
      </g>
    </>
  );
};

const S07_out: React.FC<P> = ({ f }) => (
  <Cam x={keys(f, [[0, 900], [40, 960]])} z={keys(f, [[0, 1.08], [40, 1.0]])}>
    <Doors f={f} marks={[f > 6 ? "x" : "", "", ""]} focus={1} glow={ramp(f, 20, 15)} />
  </Cam>
);

// ================= ANSWER 2
const S08_fastmirror: React.FC<P> = ({ f }) => {
  const fl = W("S08_fastmirror", "flash");
  const sh = ramp(f, fl + 4, 6);
  const bounce = W("S08_fastmirror", "bounces");
  const cx = f < bounce ? 300 + (f - fl) * 12 : 300 + (bounce - fl) * 12 - (f - bounce) * 12;
  return (
    <>
      <Bg f={f} />
      <Cam x={960} y={430} z={keys(f, [[0, 0.9], [fl, 1.05]])}>
        <rect x={1300} y={240} width={60} height={380} rx={14} fill={sh > 0.5 ? "#e8f6ff" : C.glass} opacity={0.4 + 0.6 * sh} stroke={C.ink} strokeWidth={SW} />
        <Flash x={1330} y={430} r={300} a={ramp(f, fl, 4) * (1 - ramp(f, fl + 4, 14))} />
        {f > fl && <Packet cx={Math.min(cx, 1180)} y={430} color={C.violet} phase={f < bounce ? ph(f) : -ph(f)} w={110} />}
      </Cam>
      <Tag x={960} y={120} text="ANSWER 2: A FAST MIRROR?" size={52} bg={C.paper} />
    </>
  );
};

const S09_closer: React.FC<P> = ({ f, dur }) => (
  <>
    <Bg f={f} />
    <Cam x={keys(f, [[0, 900], [dur, 1150]])} y={430} z={keys(f, [[0, 1], [dur, 1.25]])}>
      <g transform={`translate(${lerp(500, 0, ramp(f, 0, 25))} 0)`}><Mirror x={1500} y={430} /></g>
      <Wave x0={200} x1={1350} y={430} color={C.red} len={160} phase={ph(f)} alpha={ramp(f, W("S09_closer", "ordinary"), 15)} />
    </Cam>
  </>
);

const S10_space_mirror: React.FC<P> = ({ f }) => {
  const b = W("S10_space_mirror", "bounces");
  const fwd = Math.min(f, b);
  const cx = 300 + fwd * 7 - Math.max(0, f - b) * 7;
  const show = ramp(f, W("S10_space_mirror", "red", 1), 10);
  return (
    <>
      <Bg f={f} />
      <Cam x={keys(f, [[0, 800], [b, 1100], [b + 80, 900]])} y={440} z={1.05}>
        <Mirror x={1500} y={430} />
        <Packet cx={Math.min(cx, 1290)} y={430} color={C.red} len={140} w={200} phase={f < b ? ph(f) : -ph(f)} />
        {[0, 1, 2].map((i) => (
          <Label key={i} x={Math.min(cx, 1290) - 140 + i * 140 + 35} y={330} text={`${i + 1}`} size={44} alpha={ramp(f, W("S10_space_mirror", "count"), 10) * (1 - ramp(f, b, 10))} />
        ))}
      </Cam>
      <g opacity={show}>
        <Tag x={700} y={130} text="IN: RED" bg={C.red} fg={C.white} />
        <Label x={960} y={150} text="=" size={80} />
        <Tag x={1220} y={130} text="OUT: RED" bg={C.red} fg={C.white} />
      </g>
    </>
  );
};

const S11_instant: React.FC<P> = ({ f }) => {
  const sw = W("S11_instant", "whole");
  const on = ramp(f, sw, 3);
  const lights = ramp(f, W("S11_instant", "everywhere"), 3);
  return (
    <>
      <Bg f={f} />
      <Cam x={960} y={440} z={keys(f, [[0, 1.15], [sw, 0.95]])}>
        <Film x={200} y={250} w={1520} h={380} on={on} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={260 + i * 120} y={300} width={60} height={60} rx={8} fill={lights > 0.5 ? C.lime : "#444"} opacity={0.9} />
        ))}
      </Cam>
      <Tag x={960} y={130} text="EVERYWHERE, AT ONCE" alpha={ramp(f, W("S11_instant", "everywhere"), 10)} />
    </>
  );
};

const S12_freeze: React.FC<P> = ({ f }) => {
  const fr = W("S12_freeze", "freeze");
  const rel = W("S12_freeze", "change", 0);
  const frozen = f >= fr && f < rel;
  const tt = frozen ? fr : f < fr ? f : f - (rel - fr);
  const colorT = ramp(f, rel, 10);
  const z = frozen ? lerp(1, 1.4, ramp(f, fr, 30)) : lerp(1.4, 1, ramp(f, rel, 20));
  const len = lerp(160, 160, colorT);
  return (
    <>
      <Bg f={f} />
      <Cam x={960} y={430} z={f < fr ? 1 : z}>
        <Film x={200} y={260} w={1520} h={340} on={colorT} />
        <Wave x0={240} x1={1680} y={430} len={len} amp={55} color={colorT > 0.5 ? C.lime : C.violet} phase={ph(tt) * (1 + colorT * 0.8)} />
        <g opacity={ramp(f, W("S12_freeze", "spacing"), 10)}>
          <line x1={520} y1={560} x2={1000} y2={560} stroke={C.paper} strokeWidth={8} />
          {[0, 1, 2, 3].map((i) => <line key={i} x1={520 + i * 160} y1={540} x2={520 + i * 160} y2={580} stroke={C.paper} strokeWidth={8} />)}
        </g>
      </Cam>
      {frozen && <rect x={20} y={20} width={1880} height={1040} fill="none" stroke={C.paper} strokeWidth={14} strokeDasharray="60 30" opacity={0.7} />}
      {frozen && <Label x={140} y={110} text="❚❚" size={60} color={C.paper} />}
      <Tag x={700} y={130} text="SAME SPACING" bg={C.paper} alpha={ramp(f, W("S12_freeze", "spacing"), 10)} />
      <Tag x={1250} y={130} text="NEW COLOUR" alpha={colorT} />
    </>
  );
};

const S13_swap: React.FC<P> = ({ f }) => {
  const sp = W("S13_swap", "mirror", 0);
  const tm = W("S13_swap", "mirror", 1);
  const wipe = ramp(f, W("S13_swap", "swapped"), 20);
  const half = (x: number, title: string, inC: string, outC: string, a: number, k: number) => {
    const local = Math.max(0, f - a);
    const b = 45;
    const cx = local < b ? x - 300 + local * 7 : x - 300 + b * 7 - (local - b) * 7;
    return (
      <g>
        <Label x={x} y={160} text={title} size={52} color={k ? C.lime : C.paper} />
        {k === 0 ? <Mirror x={x + 230} y={430} h={320} /> : <Film x={x - 380} y={300} w={760} h={260} on={local > b ? 1 : 0} />}
        {local > 0 && cx > x - 280 && <Packet cx={Math.min(cx, x + 130)} y={430} w={90} len={k && local > b ? 80 : 110} color={local > b ? outC : inC} phase={local < b ? ph(f) : -ph(f)} />}
        <Tag x={x - 180} y={660} text="IN" bg={inC} fg={C.ink} size={36} alpha={ramp(f, a, 10)} />
        <Tag x={x + 180} y={660} text="OUT" bg={outC} fg={C.ink} size={36} alpha={ramp(f, a + b, 10)} />
      </g>
    );
  };
  return (
    <>
      <Bg f={f} />
      <g transform={`translate(${-wipe * 0} 0)`}>
        {half(480, "MIRROR IN SPACE", C.red, C.red, sp, 0)}
        {half(1440, "MIRROR IN TIME", C.violet, C.lime, tm, 1)}
      </g>
      <line x1={960 + Math.sin(wipe * Math.PI) * 400} y1={60} x2={960 + Math.sin(wipe * Math.PI) * 400} y2={760} stroke={C.paper} strokeWidth={8} />
      <Tag x={960} y={60} text="SPACE ⇄ TIME" alpha={wipe} />
    </>
  );
};

const S14_half: React.FC<P> = ({ f }) => (
  <Cam x={keys(f, [[0, 960], [40, 960], [80, 1010]])} z={keys(f, [[0, 1.0], [80, 1.08]])}>
    <Doors f={f} marks={["x", f > 10 ? "half" : "", ""]} focus={2} glow={ramp(f, 60, 15)} />
  </Cam>
);

// ================= ANSWER 3
const S15_split: React.FC<P> = ({ f }) => {
  const sw = W("S15_split", "splits");
  const inside = ramp(f, 30, 30);
  return (
    <>
      <g opacity={1 - inside}>
        <Cam x={1360} y={400} z={lerp(1.6, 3, ramp(f, 0, 50))}>
          <Doors f={f} marks={["x", "half", ""]} focus={2} open={ramp(f, 0, 25)} openIdx={2} glow={1} />
        </Cam>
      </g>
      <g opacity={inside}>
        <Bg f={f} />
        <Cam x={960} y={430} z={lerp(1, 1.15, ramp(f, sw, 20))}>
          <TimeMirror f={f} sw={sw} x0={260} speed={6} backAmp={50} />
        </Cam>
      </g>
      <Tag x={960} y={120} text="ANSWER 3" size={56} alpha={ramp(f, 10, 10)} />
    </>
  );
};

const S16_two_waves: React.FC<P> = ({ f, dur }) => {
  const fw = W("S16_two_waves", "forward");
  const bk = W("S16_two_waves", "backward");
  const up = W("S16_two_waves", "upside");
  const camX = keys(f, [[0, 960], [fw, 1200], [bk, 720], [up, 960]]);
  return (
    <>
      <Bg f={f} />
      <Cam x={camX} y={430} z={keys(f, [[0, 1], [up, 1.1]])}>
        <Film x={-200} y={260} w={2320} h={340} on={1} />
        <Packet cx={960 + f * 4} y={430} color={C.lime} len={80} phase={ph(f) * 1.4} />
        <Packet cx={960 - f * 4} y={430} color={C.lime} len={80} amp={50} flip phase={-ph(f) * 1.4} w={150} />
        <Arrow x={960 + f * 4 + 420} y={430} dir={1} color={C.lime} />
        <Arrow x={960 - f * 4 - 400} y={430} dir={-1} color={C.lime} />
        <g opacity={ramp(f, up, 10)} transform={`translate(${960 - f * 4} 250)`}>
          <path d="M -40 0 A 40 40 0 1 1 40 0" fill="none" stroke={C.paper} strokeWidth={8} />
          <Arrow x={48} y={10} dir={1} color={C.paper} s={0.5} />
        </g>
      </Cam>
      <Tag x={500} y={130} text="BACK" alpha={ramp(f, bk, 10)} />
      <Tag x={1420} y={130} text="FORWARD" alpha={ramp(f, fw, 10)} />
      <Tag x={960} y={700} text="UPSIDE DOWN" bg={C.paper} alpha={ramp(f, up, 10) * (f < dur - 5 ? 1 : 0)} />
    </>
  );
};

const S17_stadium: React.FC<P> = ({ f }) => {
  const wh = W("S17_stadium", "whistle");
  const back = W("S17_stadium", "sudden");
  const n = 34;
  const front = (f * 0.15) % 40; // forward wave position (fan index)
  const flashA = f > wh + 20 && f < wh + 34 ? 1 : 0;
  const camX = keys(f, [[0, 500], [wh, 1400], [wh + 30, 1300], [back, 1500], [back + 120, 800]]);
  return (
    <>
      <rect width={1920} height={1080} fill="#1c2a24" />
      <Cam x={camX} y={430} z={keys(f, [[0, 1.2], [wh, 1.2], [wh + 15, 1.6], [wh + 40, 1.2]])}>
        {[0, 1, 2].map((r) => <rect key={r} x={-200} y={380 + r * 110} width={4000} height={30} fill="#3a3d4d" />)}
        {Array.from({ length: n }).map((_, i) => {
          const fwd = Math.exp(-Math.pow(i - front, 2) / 3);
          const bk = f > back ? 0.7 * Math.exp(-Math.pow(i - (34 - ((f - back) * 0.15) % 40), 2) / 3) : 0;
          return [0, 1, 2].map((r) => (
            <Fan key={`${i}-${r}`} x={80 + i * 110 + (r % 2) * 55} y={360 + r * 110} up={Math.min(1, fwd + bk)} color={flashA ? C.lime : [C.violet, "#5a7bd8", "#d86fa8"][(i + r) % 3]} />
          ));
        })}
        <g opacity={ramp(f, wh, 8)} transform={`translate(1400 150)`}>
          <ellipse cx={0} cy={0} rx={60} ry={40} fill={C.paper} stroke={C.ink} strokeWidth={SW} />
          <rect x={40} y={-20} width={70} height={30} rx={8} fill={C.paper} stroke={C.ink} strokeWidth={SW} />
        </g>
      </Cam>
      <Tag x={960} y={120} text="WHISTLE!" alpha={ramp(f, wh, 6) * (1 - ramp(f, wh + 50, 10))} />
    </>
  );
};

const S18_water: React.FC<P> = ({ f }) => {
  const jolt = W("S18_water", "jolt");
  const back = W("S18_water", "gathered");
  const out = Math.min(f, jolt);
  const r = f < back ? 30 + out * 4 : Math.max(10, 30 + jolt * 4 - (f - back) * 4.5);
  const shake = f > jolt && f < jolt + 10 ? -Math.sin((f - jolt) * 1.2) * 30 : 0;
  return (
    <>
      <Bg f={f} />
      <Cam x={960} y={430 + shake * 0.3} z={1} rot={f * 0.05}>
        <g transform={`translate(960 ${400 + shake}) scale(0.72)`}>
          <rect x={-420} y={-330} width={840} height={660} rx={30} fill={C.paper} stroke={C.ink} strokeWidth={SW} />
          <clipPath id="tray"><rect x={-390} y={-300} width={780} height={600} rx={20} /></clipPath>
          <rect x={-390} y={-300} width={780} height={600} rx={20} fill={C.water} />
          <g clipPath="url(#tray)">
          {[0, 1, 2].map((i) => {
            const rr = r - i * 40;
            return rr > 4 ? <circle key={i} r={rr} fill="none" stroke="#e6f7ff" strokeWidth={8 - i * 2} opacity={0.9 - i * 0.25} /> : null;
          })}
          </g>
          <circle r={10} fill="#e6f7ff" />
          {f > jolt && f < jolt + 14 && [-1, 0, 1].map((k) => <line key={k} x1={k * 300} y1={360} x2={k * 300} y2={430} stroke={C.paper} strokeWidth={10} strokeLinecap="round" />)}
        </g>
      </Cam>
      <Tag x={960} y={60} text="PARIS, 2016" bg={C.paper} />
      <Label x={1550} y={430} text="JOLT!" size={80} color={C.lime} alpha={f > jolt && f < jolt + 30 ? 1 : 0} />
    </>
  );
};

const S19_1958: React.FC<P> = ({ f, dur }) => {
  const x = keys(f, [[0, 760], [dur, 1200]]);
  return (
    <>
      <Bg f={f} />
      <Cam x={x} y={430} z={0.85}>
        <rect x={250} y={200} width={500} height={420} fill={C.paper} stroke={C.ink} strokeWidth={SW} transform="rotate(-4 500 410)" />
        {Array.from({ length: 8 }).map((_, i) => <line key={i} x1={280} y1={250 + i * 45} x2={720} y2={250 + i * 45} stroke="#9ab" strokeWidth={2} />)}
        <Wave x0={300} x1={700} y={400} amp={40} len={100} color={C.ink} width={5} />
        <Label x={500} y={560} text="1958" size={80} color={C.violet} />
        <line x1={760} y1={700} x2={1800} y2={700} stroke={C.paper} strokeWidth={10} />
        <Arrow x={1830} y={700} dir={1} color={C.paper} />
        <Label x={1800} y={640} text="2026" size={70} color={C.lime} alpha={ramp(f, W("S19_1958", "seventy"), 10)} />
        <Label x={1300} y={640} text="~70 years" size={50} alpha={ramp(f, W("S19_1958", "seventy"), 10)} />
      </Cam>
    </>
  );
};

// ================= WHY LIGHT IS HARD
const S20_speed: React.FC<P> = ({ f }) => {
  const one = W("S20_speed", "single");
  const z = keys(f, [[0, 1], [one, 2.2]]);
  return (
    <>
      <Bg f={f} />
      <Cam x={keys(f, [[0, 960], [one, 900]])} y={430} z={z}>
        <Wave x0={200} x1={1720} y={430} len={240} amp={80} phase={ph(f) * 0.5} color={C.violet} />
        <g opacity={ramp(f, one, 10)}>
          <path d="M 780 300 L 780 280 L 1020 280 L 1020 300" fill="none" stroke={C.paper} strokeWidth={6} />
          <rect x={870} y={200} width={60} height={34} rx={17} fill="#555" stroke={C.ink} strokeWidth={4} />
          <circle cx={f > one + 15 ? 913 : 887} cy={217} r={14} fill={C.lime} />
        </g>
      </Cam>
      <Tag x={960} y={120} text="FASTER THAN ONE WIGGLE" alpha={ramp(f, one, 10)} />
    </>
  );
};

const rung = (y: number, len: number, color: string, label: string, f: number, speed: number) => (
  <g>
    <Wave x0={350} x1={1550} y={y} len={len} amp={40} color={color} phase={f * speed} width={7} />
    <Label x={320} y={y + 16} text={label} size={42} anchor="end" />
  </g>
);

const S21_ladder: React.FC<P> = ({ f }) => {
  const mw = W("S21_ladder", "microwaves");
  const ny = W("S21_ladder", "twenty");
  return (
    <>
      <Bg f={f} />
      <Cam x={960} y={keys(f, [[0, 620], [mw, 560], [ny + 40, 560]])} z={0.85}>
        {rung(780, 360, C.water, "WATER", f, 0.06)}
        <g opacity={ramp(f, mw, 12)}>
          {rung(520, 140, C.violetSoft, "MICROWAVES", f, 0.3)}
          <rect x={350} y={590} width={1200} height={30} fill="#2c6b3a" stroke={C.ink} strokeWidth={3} />
          {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={380 + i * 100} y={596} width={30} height={18} fill={f > ny + 30 ? C.lime : "#777"} />)}
        </g>
        <Tag x={1700} y={520} text="NEW YORK, 2023" bg={C.paper} size={34} alpha={ramp(f, ny, 10)} />
      </Cam>
    </>
  );
};

const S22_light: React.FC<P> = ({ f }) => {
  const tr = W("S22_light", "trillions");
  const sl = W("S22_light", "slice");
  const count = Math.floor(Math.min(1, ramp(f, tr, 40)) * 500);
  return (
    <>
      <Bg f={f} />
      <Cam x={960} y={keys(f, [[0, 560], [20, 260]])} z={keys(f, [[0, 1], [sl, 1], [sl + 25, 2]])}>
        <g opacity={1 - ramp(f, 0, 20)}>{rung(520, 140, C.violetSoft, "MICROWAVES", f, 0.3)}</g>
        {rung(260, 26, C.lime, "LIGHT", f, 1.5)}
        <g opacity={ramp(f, sl, 10)}>
          <path d="M 960 260 L 960 190 A 70 70 0 0 1 1000 205 Z" fill={C.paper} stroke={C.ink} strokeWidth={4} />
        </g>
      </Cam>
      <Tag x={960} y={120} text={`${count} TRILLION+ / SECOND`} alpha={ramp(f, tr, 10) * (1 - ramp(f, sl, 10))} />
      <Tag x={960} y={700} text="AND A BIG CHANGE" bg={C.paper} alpha={ramp(f, W("S22_light", "big"), 10)} />
    </>
  );
};

const S23_tradeoff: React.FC<P> = ({ f }) => {
  const tilt = Math.sin(f * 0.05) * 8;
  const fastT = W("S23_tradeoff", "fast");
  const slowT = W("S23_tradeoff", "slowly");
  return (
    <>
      <Bg f={f} />
      <g transform={`translate(960 520) rotate(${tilt})`}>
        <rect x={-600} y={-15} width={1200} height={30} rx={10} fill={C.wood} stroke={C.ink} strokeWidth={SW} />
        <g transform="translate(-420 -110)" opacity={ramp(f, fastT, 10)}>
          <rect x={-100} y={-90} width={200} height={180} rx={20} fill={f % 10 < 5 ? C.glass : "#a6e3ff"} stroke={C.ink} strokeWidth={SW} />
          <Label x={0} y={-120} text="FAST" size={56} color={C.lime} />
          <Label x={0} y={20} text="tiny" size={36} />
        </g>
        <g transform="translate(420 -110)" opacity={ramp(f, W("S23_tradeoff", "lot"), 10)}>
          <rect x={-100} y={-90} width={200} height={180} rx={20} fill={C.glass} stroke={C.ink} strokeWidth={SW} />
          <rect x={-100} y={-90} width={200} height={180} rx={20} fill={C.lime} opacity={Math.min(1, Math.max(0, f - slowT) / 200)} />
          <Label x={0} y={-120} text="BIG" size={56} color={C.lime} />
          <g transform={`translate(${-60 + Math.max(0, f - slowT) * 0.3} 110)`}>
            <ellipse cx={0} cy={0} rx={40} ry={16} fill="#c9b27a" stroke={C.ink} strokeWidth={4} />
            <circle cx={-6} cy={-18} r={20} fill="#d88f4a" stroke={C.ink} strokeWidth={4} />
          </g>
        </g>
      </g>
      <path d="M 960 535 L 920 620 L 1000 620 Z" fill={C.grey} stroke={C.ink} strokeWidth={SW} />
    </>
  );
};

// ================= HOW THEY DID IT
const S24_team: React.FC<P> = ({ f }) => {
  const film = W("S24_team", "film");
  const pins: [number, number, string][] = [[1450, 330, "HAIFA"], [520, 280, "PENN STATE"], [380, 330, "ARGONNE"]];
  const mapA = 1 - ramp(f, film, 15);
  return (
    <>
      <Bg f={f} />
      <g opacity={mapA}>
        <Cam x={keys(f, [[0, 1450], [40, 960]])} y={360} z={keys(f, [[0, 1.6], [40, 1]])}>
          <path d="M 150 200 C 400 120 800 200 820 380 C 700 520 300 560 180 420 Z" fill="#2f3446" stroke={C.grey} strokeWidth={4} />
          <path d="M 1250 220 C 1500 160 1750 260 1720 420 C 1550 520 1320 480 1250 360 Z" fill="#2f3446" stroke={C.grey} strokeWidth={4} />
          {pins.map(([x, y, t], i) => (
            <g key={t} opacity={ramp(f, 5 + i * 20, 10)}>
              <circle cx={x} cy={y} r={18} fill={C.lime} stroke={C.ink} strokeWidth={4} />
              <Label x={x} y={y - 35} text={t} size={34} />
            </g>
          ))}
          <path d="M 1450 330 Q 1000 120 520 280" fill="none" stroke={C.paper} strokeWidth={4} strokeDasharray="14 12" opacity={ramp(f, 40, 20)} />
        </Cam>
      </g>
      <g opacity={ramp(f, film, 15)}>
        <Cam x={960} y={430} z={lerp(0.8, 1, ramp(f, film, 30))}>
          <Film x={360} y={280} w={1200} h={300} dots={0} />
          {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={420 + ((i * 173) % 1080)} cy={320 + ((i * 89) % 220)} r={9} fill={C.violetSoft} opacity={ramp(f, W("S24_team", "indium"), 10)} />)}
        </Cam>
        <Tag x={960} y={700} text="CADMIUM OXIDE + A LITTLE INDIUM" size={38} alpha={ramp(f, W("S24_team", "cadmium"), 10)} />
      </g>
    </>
  );
};

const LaserTop: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-90} y={-60} width={180} height={120} rx={16} fill="#3a3d4d" stroke={C.ink} strokeWidth={SW} />
    <rect x={-20} y={60} width={40} height={30} fill="#555" stroke={C.ink} strokeWidth={4} />
  </g>
);

const S25_setup: React.FC<P> = ({ f, dur }) => {
  const test = W("S25_setup", "pulse");
  const las = W("S25_setup", "second");
  return (
    <>
      <Bg f={f} />
      <Cam x={960} y={keys(f, [[0, 440], [dur, 420]])} z={keys(f, [[0, 0.95], [dur, 1.12]])}>
        <Film x={560} y={380} w={800} h={200} />
        <rect x={0} y={600} width={1920} height={40} fill="#3a3d4d" />
        {f > test && <Packet cx={Math.min(250 + (f - test) * 6, 700)} y={480} color={C.violet} w={110} amp={40} phase={ph(f)} />}
        <g opacity={ramp(f, las, 10)}><LaserTop x={960} y={170} /></g>
      </Cam>
      <Tag x={430} y={140} text="1  TEST WAVE" alpha={ramp(f, W("S25_setup", "test"), 10)} />
      <Tag x={1500} y={140} text="2  FLASH" alpha={ramp(f, W("S25_setup", "flash"), 10)} />
    </>
  );
};

const S26_femto: React.FC<P> = ({ f }) => {
  const ft = W("S26_femto", "femtosecond");
  const years = W("S26_femto", "thirty");
  const stack = Math.min(1, ramp(f, years - 10, 40));
  return (
    <>
      <Bg f={f} />
      <Cam x={keys(f, [[0, 960], [years, 960], [years + 40, 1100]])} y={keys(f, [[0, 430], [years, 430], [years + 40, 330]])} z={keys(f, [[0, 1], [years, 1], [years + 40, 0.8]])}>
        <g opacity={ramp(f, ft, 10)}>
          <Label x={420} y={300} text="1 femtosecond" size={44} color={C.violetSoft} />
          <circle cx={420} cy={420} r={6} fill={C.violetSoft} />
          <Label x={700} y={430} text=":" size={80} />
          <Label x={960} y={300} text="1 second" size={44} />
          <Clock x={960} y={430} r={70} a={f * 6} />
        </g>
        <g opacity={ramp(f, years - 10, 10)}>
          <Label x={1180} y={430} text="=" size={80} />
          <Label x={1440} y={300} text="1 second" size={44} />
          <Clock x={1440} y={430} r={70} a={f * 6} />
          <Label x={1640} y={430} text=":" size={80} />
          {Array.from({ length: 14 }).map((_, i) => (
            <g key={i} opacity={stack > i / 14 ? 1 : 0}>
              <rect x={1700} y={560 - i * 42} width={150} height={38} rx={6} fill={i % 2 ? C.paper : "#e7dcc4"} stroke={C.ink} strokeWidth={3} />
              <rect x={1700} y={560 - i * 42} width={150} height={10} fill={C.red} />
            </g>
          ))}
          <Label x={1775} y={-50} text="32 million years" size={40} color={C.lime} alpha={stack} />
        </g>
      </Cam>
      <Tag x={960} y={130} text="FLASH: ~8 FEMTOSECONDS" alpha={ramp(f, W("S26_femto", "eight"), 10) * (1 - ramp(f, years - 30, 10))} />
    </>
  );
};

const S27_switch: React.FC<P> = ({ f }) => {
  const fl = 15;
  const fr = W("S27_switch", "electrons");
  const on = ramp(f, W("S27_switch", "instant"), 4);
  return (
    <>
      <Bg f={f} />
      <Cam x={960} y={440} z={keys(f, [[0, 1], [fr, 1.6]])}>
        <Film x={460} y={300} w={1000} h={280} on={on} dots={ramp(f, fr, 10)} f={f} />
        <LaserTop x={960} y={140} />
        <rect x={940} y={230} width={40} height={70} fill="#fff" opacity={f > fl && f < fl + 8 ? 1 : 0} filter="url(#glow)" />
        <Flash x={960} y={440} r={500} a={ramp(f, fl, 3) * (1 - ramp(f, fl + 3, 15))} />
      </Cam>
      <Tag x={960} y={700} text="A VERY BIG CHANGE" alpha={ramp(f, W("S27_switch", "large"), 10)} />
    </>
  );
};

const S28_result: React.FC<P> = ({ f }) => {
  const sw = W("S28_result", "flash");
  const slow = f > sw ? 0.5 : 1;
  return (
    <>
      <Bg f={f} />
      <Cam x={960} y={440} z={keys(f, [[0, 1.2], [sw, 1.3], [sw + 60, 1]])}>
        <TimeMirror f={sw + (f - sw) * slow} sw={sw} x0={960 - sw * 6} speed={6} filmX={460} filmW={1000} />
      </Cam>
      <Tag x={1450} y={700} text="MOST: FORWARD" alpha={ramp(f, W("S28_result", "most"), 10)} />
      <Tag x={470} y={700} text="A LITTLE: BACK" bg={C.paper} alpha={ramp(f, W("S28_result", "fraction"), 10)} />
      {f > sw && <Label x={140} y={110} text="SLOW-MO" size={40} color={C.paper} />}
    </>
  );
};

// ================= THE CLUE
const S29_sceptic: React.FC<P> = ({ f, dur }) => {
  const surf = W("S29_sceptic", "surface");
  const mx = keys(f, [[0, 1500], [surf, 500], [dur, 800]]);
  return (
    <>
      <Bg f={f} />
      <Cam x={960} y={440} z={1.05}>
        <Film x={460} y={300} w={1000} h={280} />
        <Packet cx={460 - ((f * 6) % 500)} y={440} color={C.violet} amp={22} w={90} phase={-ph(f)} alpha={ramp(f, surf, 10)} />
        <Magnifier x={mx} y={360} s={1.1} />
      </Cam>
      <Tag x={960} y={120} text="MOMENT OR SURFACE?" alpha={ramp(f, W("S29_sceptic", "how"), 10)} />
    </>
  );
};

const S30_fingerprint: React.FC<P> = ({ f }) => {
  const keep = W("S30_fingerprint", "ordinary");
  const chg = W("S30_fingerprint", "changes");
  const fake = W("S30_fingerprint", "fake");
  return (
    <>
      <Bg f={f} />
      <Packet cx={560} y={330} color={C.violet} amp={40} w={140} phase={-ph(f)} alpha={ramp(f, keep, 10)} />
      <Packet cx={560} y={560} color={C.lime} amp={40} len={80} w={140} phase={-ph(f)} flip alpha={ramp(f, chg, 10)} />
      <Tag x={1250} y={330} text="SURFACE: SAME COLOUR" bg={C.paper} size={36} alpha={ramp(f, keep, 10)} />
      <Tag x={1250} y={560} text="MOMENT: NEW COLOUR" size={36} alpha={ramp(f, chg, 10)} />
      <Magnifier x={lerp(1700, 560, ramp(f, chg + 10, 25))} y={lerp(150, 560, ramp(f, chg + 10, 25))} s={1.3} />
      <g opacity={ramp(f, fake, 10)}><ClueBox x={1650} y={780} open={ramp(f, fake, 10)} /></g>
    </>
  );
};

const S31_headline: React.FC<P> = ({ f }) => (
  <>
    <Bg f={f} />
    <Cam x={960} y={420} z={keys(f, [[0, 0.95], [60, 1.1]])}>
      <Paper x={960} y={420} head="LIGHT BOUNCES OFF TIME!" rot={-3} stamp="THE COLOUR CHANGED" stampA={ramp(f, W("S31_headline", "change"), 6)} />
    </Cam>
  </>
);

// ================= WHY IT MATTERS
const S32_party: React.FC<P> = ({ f }) => {
  const cr = W("S32_party", "crystal");
  return (
    <>
      <Bg f={f} />
      <g opacity={1 - ramp(f, cr - 15, 15)}>
        <LaserTop x={960} y={430} />
        <path d={`M 900 ${370 - 60 + ramp(f, W("S32_party", "first"), 15) * -200} l 60 -130 l 60 130 z`} fill={C.red} stroke={C.ink} strokeWidth={SW} />
      </g>
      <g opacity={ramp(f, cr - 15, 15)} transform={`translate(960 400) rotate(${f * 0.5})`}>
        {Array.from({ length: 6 }).map((_, i) => (
          <path key={i} d="M 0 0 L 40 -170 L 0 -230 L -40 -170 Z" fill={i % 2 ? C.lime : C.violet} opacity={0.55 + 0.45 * Math.abs(Math.sin(f * 0.15 + i))} stroke={C.ink} strokeWidth={4} transform={`rotate(${i * 60})`} />
        ))}
      </g>
      <Tag x={960} y={720} text="A TIME CRYSTAL FOR LIGHT" alpha={ramp(f, cr, 10)} />
    </>
  );
};

const S33_repeat: React.FC<P> = ({ f }) => {
  const period = 30;
  const n = Math.floor(f / period);
  const blink = (f % period) < 5 ? 1 : 0;
  const pulse = 1 + 0.03 * blink;
  return (
    <>
      <Bg f={f} />
      <Cam x={960} y={430} z={pulse}>
        <Film x={360} y={280} w={1200} h={300} on={blink} />
        {Array.from({ length: Math.min(n, 8) }).map((_, i) => (
          <Packet key={i} cx={360 - (f - (i + 1) * period) * 5} y={430} color={C.lime} amp={12 + i * 5} w={90} len={80} phase={-ph(f)} />
        ))}
      </Cam>
      <Tag x={960} y={120} text="SWITCH, SWITCH, SWITCH..." bg={C.paper} alpha={ramp(f, 10, 10)} />
    </>
  );
};

const S34_future: React.FC<P> = ({ f }) => {
  const k = (f * 0.01) % 3;
  const col = k < 1 ? C.violet : k < 2 ? C.lime : C.glass;
  return (
    <>
      <Bg f={f} />
      <g transform="translate(400 430)">
        <circle r={130} fill="#3a3d4d" stroke={C.ink} strokeWidth={SW} />
        <line x1={0} y1={0} x2={0} y2={-100} stroke={C.paper} strokeWidth={14} strokeLinecap="round" transform={`rotate(${f * 1.2})`} />
        <Label x={0} y={200} text="COLOUR DIAL" size={36} />
      </g>
      <Wave x0={580} x1={1500} y={430} color={col} len={k < 1 ? 120 : k < 2 ? 80 : 60} phase={ph(f)} />
      <g transform={`translate(1650 600) rotate(6)`} opacity={ramp(f, W("S34_future", "future"), 10)}>
        <rect x={-150} y={-90} width={300} height={180} fill="#ffe873" stroke={C.ink} strokeWidth={4} />
        <text x={0} y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.ink}>FUTURE</text>
        <text x={0} y={45} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.ink}>IDEA</text>
      </g>
    </>
  );
};

// ================= ENDING
const S35_answer: React.FC<P> = ({ f }) => {
  const ch = W("S35_answer", "changes");
  const doorsA = 1 - ramp(f, ch - 20, 15);
  return (
    <>
      <g opacity={doorsA}>
        <Doors f={f} marks={["x", "half", f > 30 ? "tick" : ""]} focus={2} glow={ramp(f, 30, 10)} />
      </g>
      <g opacity={1 - doorsA}>
        <Bg f={f} />
        <Cam x={960} y={430} z={lerp(1, 1.35, ramp(f, ch, 60))}>
          <TimeMirror f={f - ch + 20} sw={50} x0={300} speed={7} backAmp={45} filmX={-200} filmW={2320} />
        </Cam>
        <Tag x={960} y={120} text="IT COMES BACK IN A NEW COLOUR" alpha={ramp(f, W("S35_answer", "new"), 10)} />
      </g>
    </>
  );
};

const S36_comments: React.FC<P> = ({ f }) => (
  <>
    <Cam y={450}><Doors f={f} marks={["", "", ""]} focus={-1} /></Cam>
    <g transform="translate(960 120)" opacity={ramp(f, W("S36_comments", "comments"), 10)}>
      <rect x={-330} y={-60} width={660} height={120} rx={40} fill={C.paper} stroke={C.ink} strokeWidth={SW} />
      <path d="M -40 60 L -80 110 L 20 60 Z" fill={C.paper} stroke={C.ink} strokeWidth={SW} />
      <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={60} fill={C.ink}>1? 2? 3?</text>
    </g>
  </>
);

export const SCENES: Record<string, React.FC<P>> = {
  S01_beam, S02_question, S03_three, S04_timetravel, S05_before, S06_clock, S07_out,
  S08_fastmirror, S09_closer, S10_space_mirror, S11_instant, S12_freeze, S13_swap, S14_half,
  S15_split, S16_two_waves, S17_stadium, S18_water, S19_1958,
  S20_speed, S21_ladder, S22_light, S23_tradeoff,
  S24_team, S25_setup, S26_femto, S27_switch, S28_result,
  S29_sceptic, S30_fingerprint, S31_headline,
  S32_party, S33_repeat, S34_future, S35_answer, S36_comments,
};
