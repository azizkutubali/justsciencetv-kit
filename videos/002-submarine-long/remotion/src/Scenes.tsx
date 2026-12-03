// Video 002 long-form: one component per scene. NEW drawings; camera moves tied to spoken words.
import React from "react";
import { C, FONT } from "./theme";
import { keys, ramp, wordF } from "./timing";
import {
  Arrow, Cam, Car, Card, DepthScale, Gauge, Label, PipeMacro, Ring, Stamp, Sub, SubIcon, Tag, Tick, Water,
} from "./Parts";

type P = { f: number; dur: number };
const W = (id: string, w: string, n = 0) => wordF(id, w, n);

// ---------------- Chapter 1: Hook
const S01: React.FC<P> = ({ f, dur }) => {
  const id = "S01_hook";
  const sink = keys(f, [[0, -60], [dur, 140]]);
  const z = keys(f, [[0, 0.62], [dur, 0.78]]);
  const blow = ramp(f, W(id, "blow"), 20);
  return (
    <>
      <Water depth={keys(f, [[0, 0.35], [dur, 0.6]])} f={f} />
      <Cam x={0} y={sink * 0.6} z={z}>
        <g transform={`translate(0 ${sink}) rotate(${3 - blow * 5})`}>
          <Sub t={f} tank={1 - blow * 0.6} air={blow} flask={blow} />
        </g>
      </Cam>
      <Gauge x={1700} y={220} v={keys(f, [[0, 0.5], [W(id, "deepest"), 0.72], [dur, 0.8]])} mark={0.7} />
      <Label x={1700} y={400} text="deepest it should go" size={30} color={C.red} alpha={ramp(f, W(id, "deepest"))} />
    </>
  );
};

const S02: React.FC<P> = ({ f, dur }) => {
  const id = "S02_hook2";
  const fade = ramp(f, W(id, "did"), 20);
  const title = ramp(f, W(id, "why"), 20);
  return (
    <>
      <Water depth={keys(f, [[0, 0.6], [dur, 0.9]])} f={f} />
      <Cam x={0} y={keys(f, [[0, 0], [dur, 380]])} z={0.7}>
        <g opacity={1 - fade * 0.7}><Sub t={f} tank={0.6} /></g>
        <g opacity={fade}><Sub silhouette /></g>
      </Cam>
      <Card x={420} y={keys(f, [[0, -200], [12, 230]])} w={420} h={170} rot={-4} alpha={1 - title}>
        <text x={0} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill={C.ink}>1963</text>
      </Card>
      <Card x={960} y={330} w={1300} h={200} alpha={title}>
        <text x={0} y={-10} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.ink}>WHY COULDN'T IT</text>
        <text x={0} y={70} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.amberDark}>FLOAT BACK UP?</text>
      </Card>
    </>
  );
};

// ---------------- Chapter 2: How a submarine floats
const Surface: React.FC<{ y: number; f: number }> = ({ y, f }) => (
  <g>
    <rect x={-3000} y={-3000} width={6000} height={3000 + y} fill="#9fd3f0" />
    <path d={`M -3000 ${y} ` + Array.from({ length: 80 }).map((_, i) => `Q ${-3000 + i * 80 + 40} ${y + 14 * Math.sin(f / 8 + i)} ${-3000 + (i + 1) * 80} ${y}`).join(" ")}
      fill="none" stroke={C.white} strokeWidth={8} />
  </g>
);

const S03: React.FC<P> = ({ f, dur }) => {
  const id = "S03_float";
  const x = ramp(f, W(id, "propeller"), 15);
  const wq = ramp(f, W(id, "weight"), 15);
  return (
    <>
      <Water depth={0.15} f={f} />
      <Cam x={keys(f, [[0, 0], [W(id, "propeller"), 300], [W(id, "weight"), 0]])} y={-40} z={keys(f, [[0, 0.6], [W(id, "propeller"), 0.85], [W(id, "weight"), 0.7]])}>
        <Surface y={-130} f={f} />
        <Sub t={f} prop={1.5} />
        <g opacity={x} transform="translate(630 0)">
          <line x1={-70} y1={-70} x2={70} y2={70} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
          <line x1={70} y1={-70} x2={-70} y2={70} stroke={C.red} strokeWidth={22} strokeLinecap="round" />
        </g>
        <Tag x={0} y={-300} text="WEIGHT?" alpha={wq} size={60} />
      </Cam>
      <Tag x={960} y={120} text="NOT THE PROPELLER" alpha={x * (1 - wq)} bg={C.red} fg={C.white} />
    </>
  );
};

const S04: React.FC<P> = ({ f, dur }) => {
  const id = "S04_tanks";
  const glow = ramp(f, W(id, "ballast"), 15) * (1 - ramp(f, W(id, "vents"), 15));
  const fill = ramp(f, W(id, "pours"), 70);
  const sink = ramp(f, W(id, "sinks"), 40);
  return (
    <>
      <Water depth={0.15 + sink * 0.15} f={f} />
      <Cam x={0} y={keys(f, [[0, -40], [W(id, "sinks"), -40], [dur, 120]])} z={0.75}>
        <Surface y={-130} f={f} />
        <g transform={`translate(0 ${fill * 20 + sink * 170})`}>
          <Sub t={f} tank={fill} vents={ramp(f, W(id, "vents"), 8) * (1 - fill)} tankGlow={glow} />
          <Label x={-435} y={-150} text="BALLAST TANK" size={36} alpha={ramp(f, W(id, "ballast"))} />
          <Label x={455} y={-150} text="BALLAST TANK" size={36} alpha={ramp(f, W(id, "ballast"))} />
          <Label x={-435} y={160} text="flood openings" size={30} alpha={ramp(f, W(id, "openings"))} />
        </g>
      </Cam>
      <Tag x={1660} y={140} text="HEAVIER" alpha={ramp(f, W(id, "heavier"))} />
    </>
  );
};

const S05: React.FC<P> = ({ f, dur }) => {
  const id = "S05_air";
  const air = ramp(f, W(id, "opens"), 10);
  const empty = ramp(f, W(id, "shoves"), 70);
  const rise = ramp(f, W(id, "lighter"), 50);
  return (
    <>
      <Water depth={0.3 - rise * 0.15} f={f} />
      <Cam x={keys(f, [[0, -10], [W(id, "air"), 0], [W(id, "shoves"), -380], [W(id, "lighter"), 0]])}
        y={keys(f, [[0, 60], [W(id, "lighter"), 60], [dur, -60]])}
        z={keys(f, [[0, 0.75], [W(id, "air"), 1.5], [W(id, "shoves"), 1.3], [W(id, "lighter"), 0.7]])}>
        <Surface y={-130} f={f} />
        <g transform={`translate(0 ${170 - rise * 170})`}>
          <Sub t={f} tank={1 - empty} air={air} flask={air} />
          <Label x={-10} y={140} text="AIR FLASKS" size={30} alpha={ramp(f, W(id, "compressed"))} />
          {empty > 0 && empty < 1 && [-470, -400, 400, 470].map((x) => (
            <Arrow key={x} x1={x} y1={110} x2={x} y2={190} color={C.sea} w={10} alpha={1} />
          ))}
        </g>
      </Cam>
      <Tag x={1660} y={140} text="LIGHTER" alpha={rise} />
    </>
  );
};

const S06: React.FC<P> = ({ f, dur }) => {
  const id = "S06_emergency";
  const em = ramp(f, W(id, "emergency"), 12);
  const pull = ramp(f, W(id, "dumps"), 8);
  const push = keys(f, [[0, 0], [W(id, "emergency"), 0], [W(id, "emergency") + 20, 1]]);
  return (
    <>
      <Water depth={0.4} f={f} />
      <Cam x={keys(f, [[0, 960], [W(id, "emergency"), 960], [W(id, "emergency") + 25, 1050]])} y={540} z={1 + push * 0.15}>
        <line x1={960} y1={60} x2={960} y2={1020} stroke={C.white} strokeWidth={6} strokeDasharray="20 16" opacity={0.6} />
        {/* normal: trickle */}
        <g transform="translate(480 470)">
          <circle r={170} fill={C.paper} stroke={C.ink} strokeWidth={6} />
          {Array.from({ length: 5 }).map((_, i) => {
            const p = ((f / 50 + i / 5) % 1);
            return <circle key={i} cx={Math.sin(i * 2) * 30} cy={80 - p * 160} r={10} fill={C.air} stroke={C.ink} strokeWidth={3} />;
          })}
          <Label x={0} y={250} text="NORMAL: gently" size={50} />
        </g>
        {/* emergency */}
        <g transform="translate(1440 470)" opacity={0.3 + em * 0.7}>
          <rect x={-150} y={-170} width={300} height={340} rx={30} fill={C.paper} stroke={C.ink} strokeWidth={6} />
          <g transform={`rotate(${-40 + pull * 80} 0 60)`}>
            <rect x={-14} y={-110} width={28} height={170} rx={10} fill={C.ink} />
            <circle cx={0} cy={-110} r={38} fill={C.red} stroke={C.ink} strokeWidth={6} />
          </g>
          {pull > 0 && Array.from({ length: 22 }).map((_, i) => {
            const p = ((f / 14 + i / 22) % 1);
            const a = (i / 22) * Math.PI * 2;
            return <circle key={i} cx={Math.cos(a) * (60 + p * 260)} cy={Math.sin(a) * (60 + p * 220)} r={8 + p * 18} fill={C.air} stroke={C.ink} strokeWidth={3} opacity={pull * (1 - p)} />;
          })}
          <Label x={0} y={250} text="EMERGENCY BLOW" size={50} color={C.red} />
        </g>
      </Cam>
    </>
  );
};

const S07: React.FC<P> = ({ f, dur }) => {
  const id = "S07_simple";
  const a = ramp(f, W(id, "something"));
  const b = ramp(f, W(id, "hit"));
  const c = ramp(f, W(id, "rise"));
  const wob = ramp(f, W(id, "fail"), 6);
  const out = ramp(f, W(id, "water"), 30);
  return (
    <>
      <Water depth={0.4} f={f} />
      <g transform={`translate(960 400) scale(${1 - out * 0.4})`} opacity={1 - out}>
        <Card x={0} y={0} w={1500} h={300}>
          <Label x={-520} y={20} text="Problem deep" size={50} alpha={a} />
          <Arrow x1={-330} y1={0} x2={-235} y2={0} alpha={b} w={12} />
          <Label x={0} y={20} text="Emergency blow" size={50} color={C.red} alpha={b} />
          <Arrow x1={235} y1={0} x2={330} y2={0} alpha={c} w={12} />
          <Label x={450} y={20} text="Rise" size={50} alpha={c} />
          <g transform={`translate(640 -120) rotate(${Math.sin(f / 2) * 18 * wob})`} opacity={c}>
            <path d="M -40 0 L -10 30 L 50 -40" stroke={C.amberDark} strokeWidth={16} fill="none" strokeLinecap="round" />
          </g>
          <Label x={0} y={120} text="...right?" size={44} color={C.red} alpha={wob} />
        </Card>
      </g>
    </>
  );
};

// ---------------- Chapter 3: The weight of the ocean
const S08: React.FC<P> = ({ f, dur }) => {
  const id = "S08_atm";
  const col = ramp(f, W(id, "air"), 20);
  const back = ramp(f, W(id, "pushes"), 15);
  return (
    <>
      <rect width={1920} height={1080} fill="#bfe6f7" />
      <Cam x={960} y={keys(f, [[0, 700], [W(id, "air"), 700], [W(id, "atmosphere"), 220], [dur, 600]])} z={0.85}>
        <rect x={0} y={760} width={1920} height={400} fill="#f1d9a3" stroke={C.ink} strokeWidth={5} />
        <rect x={810} y={-600 + (1 - col) * 1300} width={300} height={1300} fill={C.air} stroke={C.ink} strokeWidth={5} opacity={0.8} />
        <Label x={960} y={200} text="1 ATMOSPHERE" size={56} alpha={ramp(f, W(id, "atmosphere"))} />
        <rect x={880} y={620} width={160} height={140} rx={14} fill={C.amber} stroke={C.ink} strokeWidth={5} />
        {[[-1, 0], [1, 0], [0, -1]].map(([dx, dy], i) => (
          <g key={i}>
            <Arrow x1={960 + dx * 200} y1={690 + dy * 200} x2={960 + dx * 100} y2={690 + dy * 90} alpha={col} w={12} />
            <Arrow x1={960 + dx * 40} y1={690 + dy * 30} x2={960 + dx * 70} y2={690 + dy * 70} alpha={back} color={C.white} w={10} />
          </g>
        ))}
      </Cam>
      <Tag x={1560} y={140} text="pushes back" alpha={back} bg={C.white} />
    </>
  );
};

const S09: React.FC<P> = ({ f, dur }) => {
  const id = "S09_ten";
  const go = W(id, "ten");
  const n = Math.floor(keys(f, [[0, 0], [go, 0], [dur - 20, 6]]));
  const cy = 200 + n * 120 + (keys(f, [[0, 0], [go, 0], [dur - 20, 6]]) % 1) * 120;
  return (
    <>
      <Water depth={0.2 + n * 0.08} f={f} />
      <Cam x={960} y={Math.max(540, cy)} z={1}>
        {/* ruler */}
        <rect x={340} y={100} width={70} height={1000} fill={C.paper} stroke={C.ink} strokeWidth={5} />
        {Array.from({ length: 8 }).map((_, i) => (
          <g key={i}>
            <line x1={340} y1={200 + i * 120} x2={430} y2={200 + i * 120} stroke={C.ink} strokeWidth={5} />
            <Label x={300} y={215 + i * 120} text={`${i * 10} m`} anchor="end" size={38} color={C.white} stroke={C.ink} />
          </g>
        ))}
        {/* stacked sky slabs on the cube */}
        <g transform={`translate(960 ${cy})`}>
          {Array.from({ length: n + 1 }).map((_, i) => (
            <rect key={i} x={-140} y={-110 - i * 46} width={280} height={40} rx={8} fill={C.air} stroke={C.ink} strokeWidth={4} opacity={0.85} />
          ))}
          <rect x={-80} y={-70} width={160} height={140} rx={14} fill={C.amber} stroke={C.ink} strokeWidth={5} />
          <Label x={300} y={20} text={`${n + 1} atm`} size={70} color={C.amber} stroke={C.ink} anchor="start" />
        </g>
      </Cam>
      <Tag x={1500} y={120} text="+1 atm every 10 m" alpha={ramp(f, W(id, "one"))} />
      <Tag x={1500} y={220} text="an extra sky" alpha={ramp(f, W(id, "extra"))} bg={C.air} />
    </>
  );
};

const S10: React.FC<P> = ({ f, dur }) => {
  const id = "S10_300";
  const z = keys(f, [[0, 0.55], [W(id, "thirty"), 0.55], [W(id, "thirty") + 30, 1.5]]);
  const press = ramp(f, W(id, "pushing"), 20);
  return (
    <>
      <Water depth={0.75} f={f} />
      <Cam x={keys(f, [[0, 0], [W(id, "thirty"), 0], [W(id, "thirty") + 30, 40]])} y={keys(f, [[0, 0], [W(id, "thirty") + 30, -60]])} z={z}>
        <Sub t={f} rings={0.3} />
        {Array.from({ length: 10 }).map((_, i) => (
          <Arrow key={i} x1={-400 + i * 90} y1={-280} x2={-400 + i * 90} y2={-130} alpha={press} w={10} />
        ))}
        {Array.from({ length: 10 }).map((_, i) => (
          <Arrow key={`b${i}`} x1={-400 + i * 90} y1={280} x2={-400 + i * 90} y2={130} alpha={press} w={10} />
        ))}
        <Tag x={60} y={-30} text="about 1 atm inside" size={26} bg={C.white} alpha={ramp(f, W(id, "inside"))} />
        <Tag x={60} y={-330} text="about 31 atm outside" size={30} alpha={ramp(f, W(id, "outside"))} />
      </Cam>
      <Gauge x={1720} y={200} v={keys(f, [[0, 0.2], [20, 0.62]])} mark={0.9} r={100} />
      <Label x={1720} y={360} text="300 m" size={48} color={C.white} stroke={C.ink} />
    </>
  );
};

const S11: React.FC<P> = ({ f, dur }) => {
  const id = "S11_cars";
  const card = ramp(f, W(id, "postcard"), 20);
  const c1 = ramp(f, W(id, "weight"), 10), c2 = ramp(f, W(id, "three") - 6, 10), c3 = ramp(f, W(id, "cars"), 10);
  const bump = (c: number) => (c > 0 && c < 1 ? Math.sin(c * Math.PI) * 6 : 0);
  return (
    <>
      <Water depth={0.75} f={f} />
      <Cam x={keys(f, [[0, 0], [W(id, "postcard"), -430]])} y={keys(f, [[0, 0], [W(id, "postcard"), -40], [W(id, "weight"), -140]])} z={keys(f, [[0, 0.6], [W(id, "postcard"), 1.6]])}
        rot={bump(c1) + bump(c2) - bump(c3)}>
        <Sub t={f} />
        <rect x={-500} y={-70} width={130} height={90} rx={6} fill={C.amber} stroke={C.ink} strokeWidth={4} opacity={card} />
        <Label x={-435} y={60} text="postcard" size={24} alpha={card} />
        <g transform="translate(-435 -70) scale(0.6)">
          <Car x={0} y={-(1 - c1) * 900} color={C.red} />
          <g opacity={c2}><Car x={0} y={-100 - (1 - c2) * 900} color={C.white} /></g>
          <g opacity={c3}><Car x={0} y={-200 - (1 - c3) * 900} color={C.amber} /></g>
        </g>
      </Cam>
      <Tag x={1600} y={150} text="about 4.6 tonnes" alpha={c3} />
    </>
  );
};

const S12: React.FC<P> = ({ f, dur }) => {
  const id = "S12_whole";
  const spread = ramp(f, W(id, "cover"), 60);
  const arrows = ramp(f, W(id, "squeezing"), 20);
  return (
    <>
      <Water depth={0.8} f={f} />
      <Cam x={0} y={0} z={keys(f, [[0, 1.3], [dur, 0.62]])}>
        <Sub t={f} />
        {Array.from({ length: 70 }).map((_, i) => {
          const col = i % 14, row = Math.floor(i / 14);
          const show = spread * 70 > i ? 1 : 0;
          return <rect key={i} x={-500 + col * 75} y={-95 + row * 38} width={66} height={32} rx={4} fill={C.amber} stroke={C.ink} strokeWidth={2} opacity={show * 0.85} />;
        })}
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i / 16) * Math.PI * 2;
          return <Arrow key={i} x1={Math.cos(a) * 820} y1={Math.sin(a) * 340} x2={Math.cos(a) * 640} y2={Math.sin(a) * 200} alpha={arrows} w={12} />;
        })}
      </Cam>
      <Tag x={960} y={110} text="THOUSANDS OF POSTCARDS" alpha={ramp(f, W(id, "thousands"))} />
    </>
  );
};

// ---------------- Chapter 4: When the hull gives way
const S13: React.FC<P> = ({ f, dur }) => {
  const id = "S13_rings";
  const rings = ramp(f, W(id, "stiffened"), 20);
  const fly = keys(f, [[0, 0], [W(id, "rings"), 0], [dur, 1]]);
  return (
    <>
      <Water depth={0.6} f={f} />
      <Cam x={keys(f, [[0, 0], [W(id, "rings"), 0], [dur, 240]])} y={0} z={keys(f, [[0, 0.62], [W(id, "steel"), 0.9], [W(id, "rings"), 1.6], [dur, 1.8]])}>
        <Sub t={f} rings={rings} />
        <Label x={-300 + fly * 500} y={-110} text="RING FRAMES" size={30} alpha={rings} />
      </Cam>
      <Tag x={960} y={110} text="like the hoops of a barrel" alpha={ramp(f, W(id, "barrel"))} bg={C.white} />
      <Tag x={960} y={210} text="KEEP IT ROUND" alpha={ramp(f, W(id, "round"))} />
      <Label x={1840} y={1040} text="generic" size={26} color={C.white} stroke={C.ink} anchor="end" />
    </>
  );
};

const S14: React.FC<P> = ({ f, dur }) => {
  const id = "S14_round";
  const flat = ramp(f, W(id, "flatter"), 30);
  return (
    <>
      <Water depth={0.65} f={f} />
      <Cam x={960 + flat * 140} y={420} z={1 + flat * 0.35}>
        <Ring x={960} y={420} r={210} press={1} flat={flat} t={f} />
      </Cam>
      <Tag x={420} y={140} text="EVEN SQUEEZE" alpha={ramp(f, W(id, "evenly")) * (1 - flat)} />
      <Tag x={1560} y={140} text="FLAT SPOT = PUSHED HARDER" alpha={ramp(f, W(id, "harder"))} bg={C.red} fg={C.white} size={34} />
    </>
  );
};

const S15: React.FC<P> = ({ f, dur }) => {
  const id = "S15_depths";
  return (
    <>
      <Water depth={0.7} f={f} />
      <Cam x={keys(f, [[0, 760], [dur, 760]])} y={keys(f, [[0, 380], [W(id, "safety"), 520], [W(id, "collapse"), 640]])} z={1}>
        <DepthScale x={240} y0={80} y1={780} test={ramp(f, W(id, "test"))} margin={ramp(f, W(id, "safety"))} collapse={ramp(f, W(id, "collapse"))} />
        <SubIcon x={640} y={keys(f, [[0, 150], [W(id, "test"), 420]])} s={1.6} />
      </Cam>
    </>
  );
};

const S16: React.FC<P> = ({ f, dur }) => (
  <>
    <Water depth={0.7} f={f} />
    <Cam x={760} y={540} z={keys(f, [[0, 1], [dur, 1.12]])}>
      <DepthScale x={240} y0={80} y1={780} test={1} margin={1} collapse={1} classified={ramp(f, W("S16_secret", "secret"), 10)} />
    </Cam>
    <Tag x={1400} y={130} text="not what most people expect" alpha={ramp(f, W("S16_secret", "not", 1))} bg={C.white} size={34} />
  </>
);

const S17: React.FC<P> = ({ f, dur }) => {
  const id = "S17_allatonce";
  const snapAt = W(id, "whole");
  const buckle = ramp(f, snapAt, 8);
  const shake = f > snapAt && f < snapAt + 14 ? Math.sin(f * 3) * 14 * (1 - (f - snapAt) / 14) : 0;
  const can = ramp(f, W(id, "can"), 12) * (1 - ramp(f, W(id, "holds"), 12));
  return (
    <>
      <Water depth={0.85} f={f} />
      <Cam x={960 + shake} y={420} z={keys(f, [[0, 0.9], [snapAt, 1.2]])}>
        <Ring x={960} y={420} r={210} press={keys(f, [[0, 0.5], [snapAt, 1.2]])} buckle={buckle} t={f} />
      </Cam>
      <g opacity={can} transform="translate(1600 300)">
        <rect x={-70} y={-110} width={140} height={220} rx={20} fill={C.red} stroke={C.ink} strokeWidth={5} />
        <path d="M -70 -10 Q -30 30 0 -20 Q 30 30 70 -10" fill="none" stroke={C.ink} strokeWidth={5} />
        <Label x={0} y={170} text="slow dent? no" size={36} color={C.white} stroke={C.ink} />
      </g>
      <Tag x={960} y={120} text="HOLDS... HOLDS..." alpha={ramp(f, W(id, "holds")) * (1 - buckle)} bg={C.white} />
      <Tag x={960} y={120} text="ALL AT ONCE" alpha={buckle} bg={C.red} fg={C.white} />
      <Label x={1840} y={1040} text="generic" size={26} color={C.white} stroke={C.ink} anchor="end" />
    </>
  );
};

const S18: React.FC<P> = ({ f, dur }) => {
  const id = "S18_noslow";
  const up = ramp(f, W(id, "back"), 30);
  return (
    <>
      <Water depth={0.65} f={f} />
      <Cam x={760} y={540} z={keys(f, [[0, 1.2], [dur, 0.95]])}>
        <DepthScale x={240} y0={80} y1={780} test={1} margin={1} collapse={1} />
        <SubIcon x={640} y={keys(f, [[0, 360], [W(id, "back"), 360], [dur, 180]])} s={1.6} />
        <Arrow x1={640} y1={300} x2={640} y2={140} alpha={up} />
      </Cam>
      <Tag x={1500} y={140} text="NO SLOW WARNING" alpha={ramp(f, W(id, "warning"))} bg={C.red} fg={C.white} />
    </>
  );
};

// ---------------- Chapter 5: Thresher
const MapScene: React.FC<{ f: number; z: number; ship: number }> = ({ f, z, ship }) => (
  <Cam x={keys(f, [[0, 960], [60, 1000]])} y={keys(f, [[0, 540], [60, 500]])} z={z}>
    <rect width={1920} height={1080} fill="#2a6a9a" />
    <path d="M 0 0 L 700 0 L 760 160 L 640 260 L 720 380 L 600 520 L 690 650 L 560 820 L 620 1080 L 0 1080 Z" fill={C.paper} stroke={C.ink} strokeWidth={6} />
    <Label x={260} y={520} text="NEW ENGLAND" size={50} color={C.ink} />
    <Label x={1350} y={260} text="ATLANTIC" size={60} color={C.white} stroke={C.ink} />
    <circle cx={1200} cy={560} r={30 + 8 * Math.sin(f / 6)} fill="none" stroke={C.amber} strokeWidth={8} />
    <g opacity={ship}>
      <path d="M 1150 520 L 1250 520 L 1235 545 L 1165 545 Z" fill={C.white} stroke={C.ink} strokeWidth={4} />
      <rect x={1185} y={500} width={25} height={20} fill={C.white} stroke={C.ink} strokeWidth={4} />
    </g>
  </Cam>
);

const S19: React.FC<P> = ({ f, dur }) => {
  const id = "S19_thresher";
  const side = ramp(f, W(id, "support"), 25);
  return (
    <>
      <MapScene f={f} z={keys(f, [[0, 1], [W(id, "atlantic"), 1.3]])} ship={ramp(f, W(id, "support"))} />
      <g opacity={side}>
        <Water depth={0.3} f={f} />
        <rect width={1920} height={260} fill="#9fd3f0" />
        <path d="M 760 260 L 1160 260 L 1120 200 L 800 200 Z" fill={C.white} stroke={C.ink} strokeWidth={5} />
        <rect x={900} y={140} width={80} height={60} fill={C.white} stroke={C.ink} strokeWidth={5} />
        <g transform={`translate(960 ${keys(f, [[0, 560], [dur, 640]])}) scale(0.7)`}><Sub silhouette /></g>
      </g>
      <Tag x={420} y={110} text="USS THRESHER" alpha={ramp(f, W(id, "thresher"))} />
      <Tag x={420} y={210} text="10 APRIL 1963" alpha={ramp(f, W(id, "thresher"))} bg={C.white} />
    </>
  );
};

const S20: React.FC<P> = ({ f, dur }) => {
  const id = "S20_new";
  return (
    <>
      <Water depth={0.45} f={f} />
      <Cam x={keys(f, [[0, -300], [dur, 300]])} y={0} z={1.15}>
        <Sub t={f} dots={ramp(f, W(id, "board"), 30)} tank={0.6} />
      </Cam>
      <Tag x={960} y={110} text="BUILT TO DIVE DEEPER" alpha={ramp(f, W(id, "deeper")) * (1 - ramp(f, W(id, "board")))} />
      <Tag x={960} y={110} text="129 ABOARD" alpha={ramp(f, W(id, "board"))} bg={C.white} />
    </>
  );
};

const S21: React.FC<P> = ({ f, dur }) => {
  const id = "S21_leak";
  const leak = ramp(f, W(id, "gave"), 8);
  const prop = keys(f, [[0, 1.2], [W(id, "lost"), 1.2], [W(id, "lost") + 40, 0]]);
  const flash = Math.floor(f / 8) % 2 === 0 && leak > 0 ? 0.25 : 0;
  return (
    <>
      <Water depth={0.7} f={f} />
      <Cam x={keys(f, [[0, 0], [W(id, "joint"), 250], [W(id, "lost"), 250], [W(id, "lost") + 30, 520]])}
        y={keys(f, [[0, 0], [W(id, "joint"), -40], [W(id, "lost"), 0]])}
        z={keys(f, [[0, 0.7], [W(id, "joint"), 2.2], [W(id, "lost"), 2.2], [W(id, "lost") + 30, 1.6]])}>
        <Sub t={f} tank={0.85} leak={leak} prop={prop} />
        <Label x={250} y={-70} text="PIPE JOINT" size={24} alpha={ramp(f, W(id, "joint"))} />
      </Cam>
      <rect width={1920} height={1080} fill={C.red} opacity={flash} />
      <Label x={1840} y={1040} text="investigators believed" size={26} color={C.white} stroke={C.ink} anchor="end" alpha={ramp(f, W(id, "investigators"))} />
      <Tag x={1560} y={130} text="LOST POWER" alpha={ramp(f, W(id, "lost"))} bg={C.red} fg={C.white} />
    </>
  );
};

const S22: React.FC<P> = ({ f, dur }) => {
  const id = "S22_blow";
  const pull = ramp(f, W(id, "emergency"), 8);
  const air = ramp(f, W(id, "rushed"), 10);
  return (
    <>
      <Water depth={0.75} f={f} />
      <Cam x={keys(f, [[0, -10], [W(id, "rushed"), -10], [dur, -300]])} y={60} z={keys(f, [[0, 2], [W(id, "rushed"), 1.6], [dur, 1.3]])}>
        <Sub t={f} tank={0.85} air={air} flask={pull} prop={0} />
      </Cam>
      <g transform="translate(1680 230)">
        <rect x={-110} y={-130} width={220} height={260} rx={24} fill={C.paper} stroke={C.ink} strokeWidth={5} />
        <g transform={`rotate(${-40 + pull * 80} 0 50)`}>
          <rect x={-12} y={-80} width={24} height={130} rx={8} fill={C.ink} />
          <circle cx={0} cy={-80} r={30} fill={C.red} stroke={C.ink} strokeWidth={5} />
        </g>
      </g>
      <Tag x={1680} y={440} text="EMERGENCY BLOW" alpha={pull} bg={C.red} fg={C.white} size={30} />
      <Tag x={700} y={120} text="should have been enough" alpha={ramp(f, W(id, "should"))} bg={C.white} size={36} />
    </>
  );
};

// ---------------- Chapter 6: Why the fix froze
const S23: React.FC<P> = ({ f, dur }) => {
  const id = "S23_cold";
  const zoom = ramp(f, W(id, "watch"), 30);
  const cold = ramp(f, W(id, "cold"), 30);
  const can = ramp(f, W(id, "spray"), 15);
  return (
    <>
      <rect width={1920} height={1080} fill={C.waterDeep} />
      <g opacity={1 - zoom}>
        <Cam x={-230} y={88} z={1 + zoom * 6}><Sub t={f} air={1} prop={0} tank={0.85} /></Cam>
      </g>
      <g opacity={zoom}>
        <Cam x={keys(f, [[0, 960], [dur, 760]])} y={440} z={1}>
          <PipeMacro t={f} flow={1} ice={0} cold={cold} />
        </Cam>
      </g>
      <g opacity={cold} transform="translate(1720 200)">
        <rect x={-22} y={-130} width={44} height={220} rx={22} fill={C.white} stroke={C.ink} strokeWidth={5} />
        <rect x={-10} y={-110 + 160 * cold} width={20} height={200 - 160 * cold} fill={C.sea} />
        <circle cx={0} cy={110} r={36} fill={C.sea} stroke={C.ink} strokeWidth={5} />
      </g>
      <g opacity={can} transform="translate(230 200)">
        <rect x={-60} y={-90} width={120} height={200} rx={20} fill={C.amber} stroke={C.ink} strokeWidth={5} />
        <rect x={-20} y={-125} width={40} height={35} fill={C.ink} />
        {Array.from({ length: 8 }).map((_, i) => (
          <circle key={i} cx={-40 + (i % 4) * 26} cy={-40 + Math.floor(i / 4) * 70} r={10} fill={C.frost} />
        ))}
      </g>
      <Tag x={960} y={120} text="EXPANDING AIR = COLD" alpha={ramp(f, W(id, "cold"))} bg={C.air} />
    </>
  );
};

const S24: React.FC<P> = ({ f, dur }) => {
  const id = "S24_strainer";
  const ice = ramp(f, W(id, "froze"), 70);
  return (
    <>
      <rect width={1920} height={1080} fill={C.waterDeep} />
      <Cam x={keys(f, [[0, 760], [W(id, "strainers"), 980]])} y={440} z={keys(f, [[0, 1], [W(id, "strainers"), 1.5], [W(id, "froze"), 1.9]])}>
        <PipeMacro t={f} flow={1} ice={ice} cold={1} />
        <Label x={980} y={250} text="STRAINER" size={44} alpha={ramp(f, W(id, "strainers")) * (1 - ramp(f, W(id, "moisture")))} />
      </Cam>
      <Tag x={960} y={110} text="MOISTURE FREEZES" alpha={ramp(f, W(id, "moisture"))} bg={C.air} />
      <Label x={1840} y={1040} text="simplified" size={26} color={C.white} stroke={C.ink} anchor="end" />
    </>
  );
};

const S25: React.FC<P> = ({ f, dur }) => {
  const id = "S25_deep";
  const d = keys(f, [[0, 0.2], [W(id, "deeper"), 0.2], [dur, 1]]);
  return (
    <>
      <Water depth={0.4 + d * 0.5} f={f} />
      <Cam x={960} y={480} z={keys(f, [[0, 0.95], [dur, 1.1]])}>
        <g transform="translate(960 420)">
          <rect x={-260} y={-260} width={520} height={420} rx={40} fill={C.air} stroke={C.ink} strokeWidth={6} />
          <rect x={-260} y={60 - d * 60} width={520} height={100 + d * 60} fill={C.sea} />
          <rect x={-40} y={160} width={80} height={30} fill={C.ink} />
          <Arrow x1={0} y1={-220} x2={0} y2={-40} alpha={ramp(f, W(id, "air"))} w={18} />
          <Label x={0} y={-120} text="AIR" size={40} alpha={0} />
          <Arrow x1={0} y1={420 + d * 140} x2={0} y2={200} color={C.sea} w={14 + d * 26} alpha={ramp(f, W(id, "sea"))} />
        </g>
      </Cam>
      <Tag x={960} y={110} text="AIR vs SEA" alpha={ramp(f, W(id, "beat"))} />
      <Gauge x={1700} y={230} v={0.3 + d * 0.6} mark={0.7} r={100} />
      <Label x={1700} y={400} text="deeper = harder" size={36} color={C.white} stroke={C.ink} alpha={ramp(f, W(id, "deeper"))} />
    </>
  );
};

const S26: React.FC<P> = ({ f, dur }) => {
  const id = "S26_choke";
  const cut = ramp(f, W(id, "instead"), 12);
  return (
    <>
      <rect width={1920} height={1080} fill={C.waterDeep} />
      <g opacity={1 - cut}>
        <Cam x={980} y={440} z={1.3}><PipeMacro t={f} flow={1} ice={1} cold={1} /></Cam>
        <Tag x={960} y={110} text="ONLY A TRICKLE" alpha={ramp(f, W(id, "trickle"))} bg={C.air} />
      </g>
      <g opacity={cut}>
        <Water depth={0.85} f={f} />
        <Cam x={760} y={keys(f, [[0, 450], [dur, 620]])} z={1.1}>
          <DepthScale x={240} y0={80} y1={780} test={1} margin={1} collapse={1} />
          <SubIcon x={640} y={keys(f, [[0, 340], [W(id, "instead"), 340], [dur, 520]])} s={1.6} color={C.hullDark} />
        </Cam>
      </g>
    </>
  );
};

const S27: React.FC<P> = ({ f, dur }) => {
  const id = "S27_loss";
  const dark = ramp(f, W(id, "nothing"), 45);
  const dots = ramp(f, W(id, "lost"), 40);
  return (
    <>
      <rect width={1920} height={1080} fill="#8a9bab" />
      <rect y={520} width={1920} height={560} fill="#41566b" />
      <g transform={`translate(${keys(f, [[0, 900], [dur, 1000]])} 520)`}>
        <path d="M -200 0 L 200 0 L 170 -60 L -170 -60 Z" fill={C.white} stroke={C.ink} strokeWidth={5} />
        <rect x={-50} y={-130} width={100} height={70} fill={C.white} stroke={C.ink} strokeWidth={5} />
      </g>
      <Tag x={960} y={140} text={'"minor difficulties... attempting to blow"'} alpha={ramp(f, W(id, "minor")) * (1 - ramp(f, W(id, "garbled")))} bg={C.white} size={34} />
      <Tag x={960} y={140} text="...garbled messages" alpha={ramp(f, W(id, "garbled")) * (1 - dark)} bg={C.white} size={34} />
      <rect width={1920} height={1080} fill="#02060e" opacity={dark} />
      <g opacity={dots}>
        {Array.from({ length: 129 }).map((_, i) => (
          <circle key={i} cx={960 - 22 * 18 / 2 + (i % 22) * 18 + 9} cy={360 + Math.floor(i / 22) * 30} r={6} fill={C.frost} opacity={0.85} />
        ))}
        <Label x={960} y={620} text="129" size={80} color={C.frost} stroke="#02060e" />
      </g>
    </>
  );
};

const S28: React.FC<P> = ({ f, dur }) => {
  const id = "S28_tinosa";
  const test = ramp(f, W(id, "full"), 15);
  const stall = keys(f, [[0, 0.1], [W(id, "full"), 0.1], [W(id, "same"), 0.4], [dur, 0.42]]);
  return (
    <>
      <rect width={1920} height={1080} fill="#a9c6dc" />
      <rect y={620} width={1920} height={460} fill="#2f5f86" />
      <rect x={0} y={560} width={700} height={60} fill="#8a7a62" stroke={C.ink} strokeWidth={5} />
      <Cam x={1100} y={600} z={keys(f, [[0, 0.8], [dur, 0.95]])}>
        <g transform="translate(1200 640) scale(0.75)"><Sub t={f} tank={0.7} air={test * (1 - ramp(f, W(id, "choked"), 20)) + 0.1} prop={0} /></g>
      </Cam>
      <Gauge x={1660} y={240} v={stall} mark={0.9} r={110} />
      <Label x={1660} y={410} text="air flow" size={34} />
      <Tag x={500} y={150} text="SISTER SHIP, AT THE DOCK" alpha={ramp(f, W(id, "sister")) * (1 - ramp(f, W(id, "never")))} bg={C.white} size={34} />
      <Stamp x={760} y={380} text="FULL BLOW TEST: FAILED" on={ramp(f, W(id, "same"), 8)} size={56} />
      <Tag x={560} y={150} text="NEVER TESTED AT FULL POWER" alpha={ramp(f, W(id, "never"))} bg={C.red} fg={C.white} size={34} />
    </>
  );
};

// ---------------- Chapter 7: SUBSAFE
const Blueprint: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    <rect width={1920} height={1080} fill="#123a6b" />
    {Array.from({ length: 33 }).map((_, i) => <line key={i} x1={i * 60} y1={0} x2={i * 60} y2={1080} stroke="#2f5d94" strokeWidth={2} />)}
    {Array.from({ length: 19 }).map((_, i) => <line key={`h${i}`} x1={0} y1={i * 60} x2={1920} y2={i * 60} stroke="#2f5d94" strokeWidth={2} />)}
    {children}
  </>
);

const S29: React.FC<P> = ({ f, dur }) => {
  const id = "S29_strengthened";
  const a = ramp(f, W(id, "strengthened"));
  const b = ramp(f, W(id, "designed"));
  const j = ramp(f, W(id, "joints"));
  return (
    <Blueprint>
      <Cam x={keys(f, [[0, 560], [W(id, "designed"), 1360], [W(id, "joints"), 960]])} y={460} z={keys(f, [[0, 1.3], [W(id, "joints"), 1]])}>
        <g opacity={a} transform="translate(560 420)">
          <rect x={-300} y={-40} width={600} height={80} fill="none" stroke={C.frost} strokeWidth={8} />
          {[-200, -40, 140].map((x) => <rect key={x} x={x} y={-60} width={70} height={120} fill="#123a6b" stroke={C.amber} strokeWidth={6} />)}
          <Label x={0} y={140} text="STRENGTHENED FOR" size={50} color={C.amber} stroke="#123a6b" />
        </g>
        <g opacity={b} transform="translate(1360 420)">
          <rect x={-300} y={-55} width={600} height={110} rx={20} fill="none" stroke={C.frost} strokeWidth={14} />
          <Label x={0} y={140} text="DESIGNED FOR" size={50} color={C.frost} stroke="#123a6b" />
        </g>
        <g opacity={j}>
          {Array.from({ length: 30 }).map((_, i) => (
            <circle key={i} cx={360 + (i % 15) * 85} cy={560 + Math.floor(i / 15) * 60} r={16} fill="none" stroke={C.amber} strokeWidth={5} />
          ))}
          <Label x={960} y={720} text="many joints never properly checked" size={42} color={C.amber} stroke="#123a6b" />
        </g>
      </Cam>
    </Blueprint>
  );
};

const S30: React.FC<P> = ({ f, dur }) => {
  const id = "S30_subsafe";
  const dry = ramp(f, W(id, "dried"));
  return (
    <Blueprint>
      <Cam x={960} y={keys(f, [[0, 540], [dur, 600]])} z={1}>
        <Label x={960} y={150} text="SUBSAFE" size={110} color={C.amber} stroke="#123a6b" alpha={ramp(f, W(id, "subsafe"))} />
        <Card x={960} y={500} w={1240} h={420}>
          <Tick x={-560} y={-90} on={dry} text="Dry air" />
          <Tick x={-560} y={20} on={ramp(f, W(id, "every"))} text="Blow works at every depth" />
          <Tick x={-560} y={130} on={ramp(f, W(id, "welded"))} text="Welded, inspected joints" />
        </Card>
      </Cam>
    </Blueprint>
  );
};

const S31: React.FC<P> = ({ f, dur }) => {
  const id = "S31_proof";
  const x = ramp(f, W(id, "thicker"), 10);
  const proof = ramp(f, W(id, "proof"), 15);
  const certs = ramp(f, W(id, "certified"), 30);
  return (
    <Blueprint>
      <Cam x={960} y={500} z={keys(f, [[0, 1], [W(id, "certified"), 1], [dur, 1.25]])}>
        <g opacity={1 - proof * 0.8}>
          <circle cx={600} cy={400} r={180} fill="none" stroke={C.frost} strokeWidth={70} />
          <line x1={380} y1={180} x2={820} y2={620} stroke={C.red} strokeWidth={26} strokeLinecap="round" opacity={x} />
          <Label x={600} y={660} text="thicker hull?" size={44} color={C.frost} stroke="#123a6b" />
        </g>
        <g opacity={proof} transform="translate(1260 470)">
          {Array.from({ length: 5 }).map((_, i) => (
            <g key={i} opacity={certs * 5 > i ? 1 : 0.15} transform={`translate(${i * 18} ${-i * 22}) rotate(${(i - 2) * 3})`}>
              <rect x={-170} y={-120} width={340} height={240} rx={10} fill={C.paper} stroke={C.ink} strokeWidth={4} />
              <circle cx={110} cy={70} r={34} fill="none" stroke={C.amberDark} strokeWidth={6} />
              {[0, 1, 2].map((k) => <line key={k} x1={-130} y1={-70 + k * 40} x2={90} y2={-70 + k * 40} stroke={C.ink} strokeWidth={5} opacity={0.5} />)}
            </g>
          ))}
          <Label x={40} y={250} text="PROOF" size={70} color={C.amber} stroke="#123a6b" />
        </g>
      </Cam>
    </Blueprint>
  );
};

const S32: React.FC<P> = ({ f, dur }) => (
  <>
    <Water depth={keys(f, [[0, 0.7], [dur, 0.25]])} f={f} />
    <Cam x={0} y={keys(f, [[0, 100], [dur, -100]])} z={0.7}>
      <g transform={`translate(0 ${keys(f, [[0, 200], [dur, -120]])}) rotate(-4)`}>
        <Sub t={f} tank={0.1} />
      </g>
    </Cam>
    <Gauge x={1700} y={230} v={keys(f, [[0, 0.6], [dur, 0.2]])} r={100} />
    <Tag x={760} y={120} text="no SUBSAFE-certified sub lost at sea" alpha={ramp(f, W("S32_record", "no"))} bg={C.white} size={36} />
  </>
);

// ---------------- Ending
const S33: React.FC<P> = ({ f, dur }) => {
  const id = "S33_ending";
  const split = ramp(f, W(id, "scary", 0), 25);
  return (
    <>
      <rect width={1920} height={1080} fill="#9fd3f0" />
      <rect y={420} width={1920} height={660} fill={C.waterTop} />
      <g transform={`translate(960 ${keys(f, [[0, 560], [40, 420]])}) scale(0.8)`} opacity={1 - split}><Sub t={f} tank={0} /></g>
      <g opacity={split}>
        <rect width={1920} height={1080} fill={C.waterDeep} />
        <g transform="translate(-460 80) scale(0.75)"><PipeMacro t={f} flow={1} ice={1} cold={1} /></g>
        <line x1={960} y1={0} x2={960} y2={1080} stroke={C.white} strokeWidth={8} />
        <g transform="translate(500 80) scale(0.75)"><PipeMacro t={f} flow={1} ice={0} cold={0.2} dryer={0} /></g>
        <Label x={480} y={150} text="UNTESTED" size={60} color={C.ice} stroke={C.ink} />
        <Label x={1440} y={150} text="TESTED" size={60} color={C.amber} stroke={C.ink} />
      </g>
    </>
  );
};

const S34: React.FC<P> = ({ f, dur }) => (
  <>
    <rect width={1920} height={1080} fill="#f0a64a" />
    <circle cx={960} cy={keys(f, [[0, 420], [dur, 460]])} r={170} fill="#ffd27a" />
    <rect y={470} width={1920} height={610} fill={C.waterTop} />
    {Array.from({ length: 12 }).map((_, i) => (
      <line key={i} x1={760 + (i % 3) * 140 + Math.sin(f / 10 + i) * 20} y1={500 + i * 22} x2={860 + (i % 3) * 140} y2={500 + i * 22} stroke="#ffd27a" strokeWidth={6} opacity={0.6} />
    ))}
    <Label x={120} y={130} text="@justsciencetv" size={44} color={C.white} stroke={C.ink} anchor="start" />
    <Tag x={960} y={240} text="Which safety system have you trusted untested?" alpha={ramp(f, W("S34_cta", "which"))} bg={C.white} size={34} />
  </>
);

export const SCENES: Record<string, React.FC<P>> = {
  S01_hook: S01, S02_hook2: S02, S03_float: S03, S04_tanks: S04, S05_air: S05, S06_emergency: S06, S07_simple: S07,
  S08_atm: S08, S09_ten: S09, S10_300: S10, S11_cars: S11, S12_whole: S12,
  S13_rings: S13, S14_round: S14, S15_depths: S15, S16_secret: S16, S17_allatonce: S17, S18_noslow: S18,
  S19_thresher: S19, S20_new: S20, S21_leak: S21, S22_blow: S22,
  S23_cold: S23, S24_strainer: S24, S25_deep: S25, S26_choke: S26, S27_loss: S27, S28_tinosa: S28,
  S29_strengthened: S29, S30_subsafe: S30, S31_proof: S31, S32_record: S32, S33_ending: S33, S34_cta: S34,
};
