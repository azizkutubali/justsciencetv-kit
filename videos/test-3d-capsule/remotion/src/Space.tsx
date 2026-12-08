// Three.js look test: Apollo-style capsule in space. Every shot starts on its trigger word (rule I2).
import React, { useLayoutEffect, useMemo } from "react";
import { AbsoluteFill, getInputProps, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import spec from "./scenes.json";

const C = { paper: "#F3F1EA", ink: "#161616", yellow: "#FFE14D", mint: "#00A98F", blue: "#0078BF" };
const EARTH = new THREE.Vector3(26, -6, -40);
const PANEL = new THREE.Vector3(-1.3, 0.35, 0.95);

type V = [number, number, number];
type Cam = { from: V; to?: V; look: V; fov: number };
// One camera per shot, in the same order as scenes.json shots.
const CAMS: Cam[] = [
  { from: [-12, 8, 20], to: [-8, 6, 14], look: [10, -2.5, -15], fov: 48 },      // Two: capsule and Earth, push in (distance line on "miles")
  { from: [2.4, 101.9, 7.4], to: [-1.2, 101.5, 6.6], look: [0, 100.4, 0], fov: 46 }, // three: inside the cabin, the crew
  { from: [-6.5, 2.0, 7.5], to: [-3.6, 0.9, 4.2], look: [-1.3, 0.35, 0.95], fov: 38 }, // bang: push onto the panel, it glows
  { from: [-6, 2, 7], to: [-10, 3.5, 13], look: [-1, 0.2, 0.5], fov: 45 },       // exploded: knocked back, tumble (gauge on "air")
  { from: [-10, 4, 16], to: [-34, 12, 52], look: [6, -2, -12], fov: 40 },          // So: crane back, capsule tiny against Earth
];

const clean = (w: string) => w.toLowerCase().replace(/[^\w']/g, "");
type Shot = { on: string; join?: string; reveal?: boolean; cut?: boolean };
type Cap = { word: string; start: number };
export const SHOTS: { t: number; whip: boolean }[] = spec.scenes.flatMap((s) => {
  const caps = s.captions as Cap[];
  let i = 0;
  return ((s as { shots?: Shot[] }).shots ?? []).filter((sh) => sh.cut !== false).map((sh) => {
    while (i < caps.length && clean(caps[i].word) !== clean(sh.on)) i++;
    return { t: caps[Math.min(i, caps.length - 1)].start, whip: sh.join === "whip" };
  });
});
// Time a word is spoken (first match), for reveals and effects inside a shot.
const ALL = spec.scenes.flatMap((s) => s.captions as Cap[]);
const WORD = (w: string) => ALL.find((c) => clean(c.word) === clean(w))?.start ?? 0;
SHOTS[0].t = 0;
const shotAt = (t: number) => {
  let i = 0;
  SHOTS.forEach((s, j) => { if (s.t <= t) i = j; });
  return i;
};

const lerp = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

const Rig: React.FC<{ t: number }> = ({ t }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const i = shotAt(t);
  const cam = CAMS[Math.min(i, CAMS.length - 1)];
  const end = SHOTS[i + 1]?.t ?? t + 1;
  const k = Math.min(1, (t - SHOTS[i].t) / Math.max(0.3, end - SHOTS[i].t));
  const ease = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  const p = lerp(cam.from, cam.to ?? cam.from, ease);
  // Shake for half a second after the explosion.
  const boom = WORD("exploded"), since = t - boom;
  const shake = since > 0 && since < 0.6 ? (1 - since / 0.6) * 0.25 : 0;
  const f = Math.round(t * 30);
  useLayoutEffect(() => {
    camera.position.set(p[0] + shake * (random(`sx${f}`) - 0.5), p[1] + shake * (random(`sy${f}`) - 0.5), p[2]);
    camera.fov = cam.fov;
    camera.near = 0.05;
    camera.far = 600;
    camera.lookAt(new THREE.Vector3(...cam.look));
    camera.updateProjectionMatrix();
  });
  return null;
};

const Stars: React.FC = () => {
  const geo = useMemo(() => {
    const pts: number[] = [];
    for (let i = 0; i < 1400; i++) {
      const u = random(`u${i}`) * 2 - 1, a = random(`a${i}`) * Math.PI * 2, r = 250;
      const s = Math.sqrt(1 - u * u);
      pts.push(r * s * Math.cos(a), r * u, r * s * Math.sin(a));
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial color={C.paper} size={2.2} sizeAttenuation={false} />
    </points>
  );
};

const Earth: React.FC<{ t: number }> = ({ t }) => {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 1024; cv.height = 512;
    const g = cv.getContext("2d")!;
    g.fillStyle = C.blue; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = C.mint;
    for (let i = 0; i < 34; i++) {
      const x = random(`ex${i}`) * 1024, y = 90 + random(`ey${i}`) * 330, r = 25 + random(`er${i}`) * 70;
      g.beginPath(); g.ellipse(x, y, r * 1.6, r, random(`ea${i}`) * 3, 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = C.paper; g.fillRect(0, 0, 1024, 38); g.fillRect(0, 474, 1024, 38);
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }, []);
  return (
    <group position={EARTH}>
      <mesh rotation={[0.3, t * 0.05, 0]}>
        <sphereGeometry args={[12, 64, 64]} />
        <meshToonMaterial map={tex} />
      </mesh>
      <mesh>
        <sphereGeometry args={[12.6, 48, 48]} />
        <meshBasicMaterial color={C.blue} transparent opacity={0.18} side={THREE.BackSide} />
      </mesh>
    </group>
  );
};

const Spacecraft: React.FC<{ t: number }> = ({ t }) => {
  const glowStart = WORD("oxygen"), boom = WORD("exploded");
  const glow = interpolate(t, [glowStart, boom], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const after = Math.max(0, t - boom);
  const spin = after * 0.35;
  const ink = <meshBasicMaterial color={C.ink} side={THREE.BackSide} />;
  return (
    <group rotation={[spin * 0.6, spin * 0.25, spin * 0.15]}>
      {/* Command module (cone), tip toward +x */}
      <mesh position={[0.6, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[1, 1.3, 48]} />
        <meshToonMaterial color={C.paper} />
      </mesh>
      <mesh position={[0.6, 0, 0]} rotation={[0, 0, -Math.PI / 2]} scale={1.04}>
        <coneGeometry args={[1, 1.3, 48]} />
        {ink}
      </mesh>
      {/* Three windows */}
      {[-0.5, 0, 0.5].map((a, i) => (
        <mesh key={i} position={[0.35, 0.55 * Math.cos(a * 1.2) + 0.05, 0.55 * Math.sin(a * 1.2) + 0.42]} rotation={[0, 0.4, 0]}>
          <boxGeometry args={[0.12, 0.16, 0.05]} />
          <meshBasicMaterial color={C.yellow} />
        </mesh>
      ))}
      {/* Service module */}
      <mesh position={[-1.2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1, 1, 2.4, 48]} />
        <meshToonMaterial color="#D9D6CC" />
      </mesh>
      <mesh position={[-1.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.04, 1.01, 1.04]}>
        <cylinderGeometry args={[1, 1, 2.4, 48]} />
        {ink}
      </mesh>
      <mesh position={[-0.35, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[1.02, 1.02, 0.12, 48]} />
        <meshBasicMaterial color={C.yellow} />
      </mesh>
      {/* Panel that blows */}
      <mesh position={[PANEL.x, PANEL.y, PANEL.z * 1.04]} rotation={[0, 0, 0]}>
        <boxGeometry args={[0.7, 0.5, 0.06]} />
        <meshBasicMaterial color={new THREE.Color(C.paper).lerp(new THREE.Color(C.yellow), glow)} />
      </mesh>
      {/* Engine bell */}
      <mesh position={[-2.75, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.35, 0.75, 0.8, 32, 1, true]} />
        <meshToonMaterial color={C.ink} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};


// Cabin interior, built as its own set 100 units above the spacecraft. Generic suited crew:
// helmets with gold visors and no faces (rule D4: no likeness of real people).
const CABIN = new THREE.Vector3(0, 100, 0);
const Astronaut: React.FC<{ x: number; t: number; seed: number }> = ({ x, t, seed }) => {
  const heard = WORD("heard");
  const jolt = t > heard ? Math.min(1, (t - heard) / 0.25) : 0;
  const bob = Math.sin(t * 1.6 + seed) * 0.03;
  const turn = jolt * (seed % 2 === 0 ? 0.6 : -0.5) + Math.sin(t * 0.9 + seed) * 0.06;
  const suit = <meshToonMaterial color={C.paper} />;
  return (
    <group position={[x, bob, 0]}>
      {/* couch */}
      <mesh position={[0, -0.35, -0.35]} rotation={[-0.35, 0, 0]}><boxGeometry args={[0.95, 0.12, 1.6]} /><meshToonMaterial color="#3a3a3a" /></mesh>
      {/* body */}
      <mesh position={[0, 0.15, 0]} rotation={[-0.35, 0, 0]}><capsuleGeometry args={[0.3, 0.55, 8, 16]} />{suit}</mesh>
      {/* blue patch */}
      <mesh position={[0.14, 0.3, 0.27]} rotation={[-0.35, 0, 0]}><circleGeometry args={[0.07, 16]} /><meshBasicMaterial color={C.blue} /></mesh>
      {/* arms */}
      <mesh position={[-0.36, 0.1, 0.18]} rotation={[-1.1, 0, 0.15]}><capsuleGeometry args={[0.1, 0.45, 6, 10]} />{suit}</mesh>
      <mesh position={[0.36, 0.1 + jolt * 0.15, 0.18]} rotation={[-1.1 - jolt * 0.5, 0, -0.15]}><capsuleGeometry args={[0.1, 0.45, 6, 10]} />{suit}</mesh>
      {/* head: helmet + gold visor */}
      <group position={[0, 0.78, -0.1]} rotation={[0, turn, 0]}>
        <mesh><sphereGeometry args={[0.27, 24, 24]} />{suit}</mesh>
        <mesh position={[0, -0.01, 0.1]} scale={[0.85, 0.7, 0.75]}><sphereGeometry args={[0.27, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={C.yellow} /></mesh>
        <mesh position={[0, -0.01, 0.1]} rotation={[Math.PI / 2, 0, 0]} scale={[0.85, 0.75, 0.7]}><sphereGeometry args={[0.27, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshToonMaterial color={C.yellow} /></mesh>
      </group>
    </group>
  );
};


// Crew style for people: "stick" (house default, 2026-12-09), "suit" or "mascot". Pick with --props='{"crew":"stick"}'.
const CREW = ((getInputProps() as { crew?: string }).crew ?? "stick") as "suit" | "stick" | "mascot";
type Who = { x: number; t: number; seed: number };
const react = (t: number, seed: number) => {
  const heard = WORD("heard");
  const jolt = t > heard ? Math.min(1, (t - heard) / 0.25) : 0;
  return { jolt, bob: Math.sin(t * 1.6 + seed) * 0.03, turn: jolt * (seed % 2 === 0 ? 0.6 : -0.5) + Math.sin(t * 0.9 + seed) * 0.06 };
};
const Couch: React.FC = () => (
  <mesh position={[0, -0.35, -0.35]} rotation={[-0.35, 0, 0]}><boxGeometry args={[0.95, 0.12, 1.6]} /><meshToonMaterial color="#3a3a3a" /></mesh>
);
const Limb: React.FC<{ a: V; b: V; r?: number; color?: string }> = ({ a, b, r = 0.08, color = C.paper }) => {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const mid = va.clone().add(vb).multiplyScalar(0.5), len = va.distanceTo(vb);
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
  return <mesh position={mid} quaternion={q}><cylinderGeometry args={[r, r, len, 10]} /><meshBasicMaterial color={color} /></mesh>;
};
const StickFigure: React.FC<Who> = ({ x, t, seed }) => {
  const { jolt, bob, turn } = react(t, seed);
  const hand: V = [0.32, 0.25 + jolt * 0.45, 0.25 + jolt * 0.1];
  return (
    <group position={[x, bob, 0]}>
      <Couch />
      <Limb a={[0, -0.1, -0.05]} b={[0, 0.55, -0.15]} />
      <Limb a={[0, 0.45, -0.12]} b={[-0.3, 0.2, 0.25]} />
      <Limb a={[0, 0.45, -0.12]} b={hand} />
      <Limb a={[0, -0.1, -0.05]} b={[-0.15, -0.2, 0.55]} />
      <Limb a={[0, -0.1, -0.05]} b={[0.15, -0.2, 0.55]} />
      <group position={[0, 0.8, -0.15]} rotation={[0, turn, 0]}>
        <mesh><sphereGeometry args={[0.24, 24, 24]} /><meshBasicMaterial color={C.paper} /></mesh>
        <mesh position={[-0.08, 0.03, 0.22]}><sphereGeometry args={[0.04, 10, 10]} /><meshBasicMaterial color={C.ink} /></mesh>
        <mesh position={[0.08, 0.03, 0.22]}><sphereGeometry args={[0.04, 10, 10]} /><meshBasicMaterial color={C.ink} /></mesh>
      </group>
    </group>
  );
};
// Original Just Science mascot: a round yellow "spark" with big eyes and a mint antenna.
const Mascot: React.FC<Who> = ({ x, t, seed }) => {
  const { jolt, bob, turn } = react(t, seed);
  const squash = 1 + jolt * 0.12 * Math.max(0, 1 - (t - WORD("heard")) / 0.4);
  return (
    <group position={[x, bob, 0]}>
      <Couch />
      <group position={[0, 0.35, 0]} rotation={[0, turn, 0]} scale={[1 / squash, squash, 1 / squash]}>
        <mesh><sphereGeometry args={[0.42, 32, 32]} /><meshToonMaterial color={C.yellow} /></mesh>
        {[-0.14, 0.14].map((ex, i) => (
          <group key={i} position={[ex, 0.08, 0.36]}>
            <mesh scale={[1, 1 + jolt * 0.35, 1]}><sphereGeometry args={[0.11, 20, 20]} /><meshBasicMaterial color={C.paper} /></mesh>
            <mesh position={[0, 0, 0.08]}><sphereGeometry args={[0.05, 12, 12]} /><meshBasicMaterial color={C.ink} /></mesh>
          </group>
        ))}
        <mesh position={[0, -0.14, 0.39]} rotation={[0, 0, Math.PI]} scale={[1, jolt > 0 ? 1.4 : 0.6, 1]}><torusGeometry args={[0.07, 0.02, 8, 16, Math.PI]} /><meshBasicMaterial color={C.ink} /></mesh>
        <Limb a={[0, 0.4, 0]} b={[0.06, 0.72, 0]} r={0.025} color={C.mint} />
        <mesh position={[0.06, 0.76, 0]}><sphereGeometry args={[0.07, 14, 14]} /><meshBasicMaterial color={C.blue} /></mesh>
        <mesh position={[-0.4, -0.05, 0.1]} rotation={[0, 0, 0.6]}><capsuleGeometry args={[0.06, 0.18, 6, 10]} /><meshToonMaterial color={C.yellow} /></mesh>
        <mesh position={[0.4, 0.0 + jolt * 0.2, 0.1]} rotation={[0, 0, -0.6 - jolt * 0.8]}><capsuleGeometry args={[0.06, 0.18, 6, 10]} /><meshToonMaterial color={C.yellow} /></mesh>
      </group>
    </group>
  );
};
const CrewMember: React.FC<Who> = (p) => (CREW === "stick" ? <StickFigure {...p} /> : CREW === "mascot" ? <Mascot {...p} /> : <Astronaut {...p} />);

const Cabin: React.FC<{ t: number }> = ({ t }) => {
  const heard = WORD("heard");
  const shake = t > heard && t < heard + 0.5 ? (1 - (t - heard) / 0.5) * 0.06 : 0;
  const alarm = t > heard ? 0.5 + 0.5 * Math.sin((t - heard) * 18) : 0;
  return (
    <group position={[CABIN.x + shake * Math.sin(t * 90), CABIN.y, CABIN.z]}>
      <pointLight position={[0, 1.6, 2.2]} intensity={14} distance={9} color={C.paper} />
      <pointLight position={[0, 0.6, -1.4]} intensity={4 + 10 * alarm} distance={6} color={C.yellow} />
      {/* cabin shell */}
      <mesh position={[0, 0.6, -0.6]}><sphereGeometry args={[11, 32, 24]} /><meshToonMaterial color="#26302f" side={THREE.BackSide} /></mesh>
      {/* instrument panel */}
      <mesh position={[0, 1.55, -1.5]} rotation={[0.5, 0, 0]}><boxGeometry args={[3.4, 0.9, 0.15]} /><meshToonMaterial color="#4a4f4d" /></mesh>
      {Array.from({ length: 18 }, (_, i) => (
        <mesh key={i} position={[-1.4 + (i % 9) * 0.35, 1.45 + Math.floor(i / 9) * 0.3, -1.39]} rotation={[0.5, 0, 0]}>
          <boxGeometry args={[0.16, 0.1, 0.03]} />
          <meshBasicMaterial color={i === 4 && alarm > 0.5 ? C.yellow : i % 3 === 0 ? C.mint : i % 3 === 1 ? C.paper : C.blue} />
        </mesh>
      ))}
      {/* small window with stars */}
      <mesh position={[1.9, 1.3, -1.6]} rotation={[0, -0.6, 0]}><circleGeometry args={[0.32, 24]} /><meshBasicMaterial color={C.ink} /></mesh>
      <CrewMember x={-1.1} t={t} seed={1} />
      <CrewMember x={0} t={t} seed={2} />
      <CrewMember x={1.1} t={t} seed={3} />
    </group>
  );
};

const Explosion: React.FC<{ t: number }> = ({ t }) => {
  const boom = WORD("exploded"), a = t - boom;
  if (a < 0) return null;
  const flash = Math.max(0, 1 - a / 0.5);
  return (
    <group position={PANEL}>
      {flash > 0 && (
        <mesh scale={0.3 + 2.4 * (1 - flash)}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color={C.yellow} transparent opacity={flash} />
        </mesh>
      )}
      {Array.from({ length: 40 }, (_, i) => {
        const d = new THREE.Vector3(random(`dx${i}`) - 0.5, random(`dy${i}`) - 0.5, random(`dz${i}`) * 0.8 + 0.2).normalize();
        const v = 1.2 + random(`dv${i}`) * 2.2;
        const s = 0.04 + random(`ds${i}`) * 0.1;
        return (
          <mesh key={i} position={d.multiplyScalar(v * a)} rotation={[a * 3 + i, a * 2, i]}>
            <boxGeometry args={[s * 2, s, s * 0.4]} />
            <meshBasicMaterial color={i % 3 === 0 ? C.yellow : C.paper} />
          </mesh>
        );
      })}
    </group>
  );
};

const DistanceLine: React.FC<{ t: number }> = ({ t }) => {
  if (shotAt(t) !== 0 || t < WORD("miles")) return null;
  const grow = Math.min(1, (t - WORD("miles")) / 0.5);
  const dir = EARTH.clone().normalize(), len = EARTH.length() - 13;
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const n = 26;
  return (
    <group>
      {Array.from({ length: Math.ceil(n * grow) }, (_, i) => (
        <mesh key={i} position={dir.clone().multiplyScalar(2 + (i + 0.3) * (len / n))} quaternion={q}>
          <cylinderGeometry args={[0.28, 0.28, (len / n) * 0.6, 8]} />
          <meshBasicMaterial color={C.yellow} />
        </mesh>
      ))}
    </group>
  );
};

export const SpaceScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = frame / fps;
  const i = shotAt(t);
  const age = t - SHOTS[i].t;
  // Rule I2 whip: 5-frame motion-blur smear on whip cuts.
  const k = SHOTS[i].whip ? Math.max(0, 1 - (age * fps) / 5) : 0;
  const o2 = interpolate(t, [WORD("air"), WORD("out") + 0.3], [100, 18], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ transform: `translateY(${-170 * k * k}px)`, filter: k > 0.02 ? `blur(${26 * k}px)` : undefined }}>
        <ThreeCanvas width={width} height={height} linear={false}>
          <color attach="background" args={[C.ink]} />
          <ambientLight intensity={0.7} />
          <directionalLight position={[8, 6, 10]} intensity={2.4} />
          <Rig t={t} />
          <Stars />
          <Earth t={t} />
          <Spacecraft t={t} />
          <Explosion t={t} />
          <Cabin t={t} />
          <DistanceLine t={t} />
        </ThreeCanvas>
      </AbsoluteFill>
      {i === 0 && t >= WORD("miles") && (
        <div style={{ position: "absolute", left: 0, right: 0, top: 820, textAlign: "center", opacity: Math.min(1, (t - WORD("miles")) / 0.25) }}>
          <span style={{ background: C.yellow, color: C.ink, font: "900 84px Inter, Arial, sans-serif", padding: "10px 30px", borderRadius: 18, boxShadow: `10px 10px 0 ${C.ink}`, border: `5px solid ${C.ink}` }}>
            200,000 MI
          </span>
        </div>
      )}
      {i === 3 && t >= WORD("air") && (
        <div style={{ position: "absolute", right: 60, top: 600, width: 170, textAlign: "center", font: "900 44px Inter, Arial, sans-serif", color: C.paper }}>
          <div style={{ height: 420, border: `6px solid ${C.paper}`, borderRadius: 24, position: "relative", overflow: "hidden", background: "rgba(22,22,22,.6)" }}>
            <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: `${o2}%`, background: o2 > 40 ? C.mint : C.yellow }} />
          </div>
          <div style={{ marginTop: 14 }}>O₂ {Math.round(o2)}%</div>
        </div>
      )}
    </AbsoluteFill>
  );
};
