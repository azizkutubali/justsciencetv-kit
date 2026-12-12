// PROTOTYPE: 3-second Short hook in the "3D rescue explainer" style, in the house flat-toon look.
// Shot 1 (0-1.0 s): close-up of two stick-figure passengers at a basket rim.  Shot 2 (1.0-3.0 s): whip down to a
// drifting high angle over the valley; dashed height line + counter reveal inside the shot (no cut).
import React, { useMemo } from "react";
import { AbsoluteFill, Sequence, staticFile, interpolate, random, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 90;
const W = 1080, H = 1920;
const C = { paper: "#F3F1EA", ink: "#161616", yellow: "#FFE14D", mint: "#00A98F", blue: "#0078BF", red: "#E5483B", sky: "#BFE3F2" };
const FONT = "Fira Sans, DejaVu Sans, sans-serif";

const WHIP_AT = 1.0; // seconds

type V = [number, number, number];
const lerp = (a: V, b: V, k: number): V => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

// One camera function shared by the 3D scene and the 2D label projection.
const camAt = (t: number): { pos: V; look: V; fov: number } => {
  if (t < WHIP_AT) {
    const k = ease(clamp01(t / WHIP_AT));
    return { pos: lerp([-2.8, 42.8, 8.0], [-2.0, 42.4, 6.6], k), look: lerp([0, 41.1, 0], [0.2, 41.0, 0], k), fov: 44 };
  }
  const k = clamp01((t - WHIP_AT) / 2.0);
  return { pos: lerp([20, 52, 20], [15, 49, 15], k), look: lerp([0, 31, 0], [0, 29, 0], k), fov: 46 };
};

const Rig: React.FC<{ t: number }> = ({ t }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const c = camAt(t);
  camera.position.set(...c.pos);
  camera.fov = c.fov;
  camera.near = 0.05;
  camera.far = 600;
  camera.lookAt(new THREE.Vector3(...c.look));
  camera.updateProjectionMatrix();
  return null;
};

const Person: React.FC<{ x: number; z: number; skin: string; shirt: string; wave?: number }> = ({ x, z, skin, shirt, wave = 0 }) => (
  <group position={[x, 39.95, z]}>
    <mesh position={[0, 0.95, 0]}><sphereGeometry args={[0.32, 24, 24]} /><meshToonMaterial color={skin} /></mesh>
    <mesh position={[0, 0.35, 0]}><capsuleGeometry args={[0.28, 0.5, 8, 16]} /><meshToonMaterial color={shirt} /></mesh>
    {/* arms resting on the rim, one waving */}
    <mesh position={[-0.3, 0.55, 0.3]} rotation={[1.2, 0, 0.2]}><capsuleGeometry args={[0.09, 0.45, 6, 10]} /><meshToonMaterial color={skin} /></mesh>
    <mesh position={[0.3, 0.55 + wave * 0.3, 0.3]} rotation={[1.2 - wave * 1.5, 0, -0.2]}><capsuleGeometry args={[0.09, 0.45, 6, 10]} /><meshToonMaterial color={skin} /></mesh>
  </group>
);

const Balloon: React.FC<{ t: number }> = ({ t }) => {
  const bob = Math.sin(t * 2.2) * 0.06;
  const stripes = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 512; cv.height = 256;
    const g = cv.getContext("2d")!;
    const cols = [C.red, C.paper, C.yellow, C.paper];
    for (let i = 0; i < 16; i++) { g.fillStyle = cols[i % 4]; g.fillRect(i * 32, 0, 32, 256); }
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    return tx;
  }, []);
  return (
    <group position={[0, bob, 0]}>
      {/* envelope */}
      <mesh position={[0, 52.5, 0]} scale={[1, 1.25, 1]}><sphereGeometry args={[7, 48, 48]} /><meshToonMaterial map={stripes} /></mesh>
      {/* basket: rim, floor, wicker body */}
      <mesh position={[0, 39.2, 0]}><boxGeometry args={[3.4, 1.9, 3.4]} /><meshToonMaterial color="#B5793F" /></mesh>
      <mesh position={[0, 40.2, 0]}><boxGeometry args={[3.7, 0.22, 3.7]} /><meshToonMaterial color="#8A5A2B" /></mesh>
      {/* four ropes */}
      {[[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]].map(([x, z], i) => (
        <mesh key={i} position={[x * 1.05, 42.2, z * 1.05]} rotation={[z * 0.12, 0, -x * 0.12]}>
          <cylinderGeometry args={[0.05, 0.05, 4.2, 6]} /><meshToonMaterial color={C.ink} />
        </mesh>
      ))}
      <Person x={-0.7} z={0.2} skin="#D9A066" shirt={C.mint} />
      <Person x={0.75} z={0.1} skin="#8A5A3C" shirt={C.blue} wave={Math.max(0, Math.sin(t * 7))} />
    </group>
  );
};

const Valley: React.FC = () => {
  const trees = useMemo(
    () => Array.from({ length: 260 }, (_, i) => {
      const x = (random(`tx${i}`) - 0.5) * 120, z = (random(`tz${i}`) - 0.5) * 120;
      return { x, z, h: 2 + random(`th${i}`) * 3, riv: Math.abs(x - Math.sin(z * 0.08) * 8) < 5 };
    }).filter((t) => !t.riv),
    [],
  );
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]}><planeGeometry args={[300, 300]} /><meshToonMaterial color="#2F7D4F" /></mesh>
      {/* river, a pale ribbon of segments */}
      {Array.from({ length: 40 }, (_, i) => {
        const z = -60 + i * 3;
        return (
          <mesh key={i} position={[Math.sin(z * 0.08) * 8, 0, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[7, 3.4]} /><meshToonMaterial color="#9CC8D8" />
          </mesh>
        );
      })}
      {trees.map((t, i) => (
        <mesh key={i} position={[t.x, t.h / 2, t.z]}><coneGeometry args={[1.4, t.h, 7]} /><meshToonMaterial color={i % 3 ? "#1F6B3E" : "#2A8A4E"} /></mesh>
      ))}
    </group>
  );
};

// Dashed height line: dashes appear from the basket down to the ground between 1.35 s and 2.45 s.
const HeightLine: React.FC<{ t: number }> = ({ t }) => {
  const prog = clamp01((t - 1.35) / 1.1);
  const n = 30;
  return (
    <group>
      {Array.from({ length: n }, (_, i) => {
        if (i / n > prog) return null;
        const y = 38 - (i / n) * 37.5;
        return <mesh key={i} position={[0, y, 0]}><boxGeometry args={[0.18, 0.7, 0.18]} /><meshBasicMaterial color={C.paper} /></mesh>;
      })}
      {prog > 0.98 && (
        <mesh position={[0, 0.2, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[0.7, 1.0, 32]} /><meshBasicMaterial color={C.paper} /></mesh>
      )}
    </group>
  );
};

// Green outline highlight around the basket (back-face scaled shell, flat colour) from 1.9 s.
const Highlight: React.FC<{ t: number }> = ({ t }) => {
  const o = clamp01((t - 1.9) / 0.15);
  if (o <= 0) return null;
  return (
    <mesh position={[0, 39.4, 0]}>
      <boxGeometry args={[4.4, 3.0, 4.4]} />
      <meshBasicMaterial color="#38E067" transparent opacity={0.45 * o} side={THREE.BackSide} />
    </mesh>
  );
};

const Scene3D: React.FC<{ t: number }> = ({ t }) => (
  <ThreeCanvas width={W} height={H} style={{ position: "absolute", inset: 0 }} camera={{ fov: 46, position: [0, 0, 5] }}>
    <color attach="background" args={[C.sky]} />
    <fog attach="fog" args={[C.sky, 70, 190]} />
    <Rig t={t} />
    <ambientLight intensity={1.35} />
    <directionalLight position={[20, 60, 30]} intensity={2.2} />
    <Valley />
    <Balloon t={t} />
    <HeightLine t={t} />
    <Highlight t={t} />
  </ThreeCanvas>
);

// Rule I2: whip join. Smear in over 5 frames.
const WhipIn: React.FC<{ frame: number; children: React.ReactNode }> = ({ frame, children }) => {
  const k = frame < WHIP_AT * FPS ? 0 : clamp01(1 - (frame - WHIP_AT * FPS) / 5);
  const d = 170 * k * k;
  return <AbsoluteFill style={{ transform: `translateY(${-d}px)`, filter: k > 0.02 ? `blur(${26 * k}px)` : undefined }}>{children}</AbsoluteFill>;
};

const CAPS = [
  { text: "3,000 FEET up,", start: 0.0, end: 1.25, hot: "FEET" },
  { text: "two people,", start: 1.25, end: 2.1, hot: "" },
  { text: "one tiny basket.", start: 2.1, end: 3.1, hot: "tiny" },
];

const Caption: React.FC<{ t: number }> = ({ t }) => {
  const c = CAPS.find((p) => t >= p.start && t < p.end);
  if (!c) return null;
  const pop = interpolate(t - c.start, [0, 0.08], [0.85, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 80, right: 80, top: 150, textAlign: "center", fontFamily: FONT, fontSize: 104, lineHeight: 1.1, transform: `scale(${pop})` }}>
      {c.text.split(" ").map((w, i) => {
        const hot = w.replace(/[^\w]/g, "") === c.hot || /\d/.test(w);
        return (
          <span key={i} style={{ color: hot ? C.yellow : C.paper, fontWeight: hot ? 900 : 700, marginRight: 22, display: "inline-block", textShadow: "0 6px 0 #161616, 0 0 14px rgba(22,22,22,0.95)" }}>{w}</span>
        );
      })}
    </div>
  );
};

// Counter that rides the dashed line's lower end, projected from the same camera.
const Counter: React.FC<{ t: number }> = ({ t }) => {
  if (t < 1.35) return null;
  const prog = clamp01((t - 1.35) / 1.1);
  const c = camAt(t);
  const cam = new THREE.PerspectiveCamera(c.fov, W / H, 0.05, 600);
  cam.position.set(...c.pos);
  cam.lookAt(new THREE.Vector3(...c.look));
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const p = new THREE.Vector3(0, 38 - prog * 37.5, 0).project(cam);
  const x = (p.x * 0.5 + 0.5) * W, y = (-p.y * 0.5 + 0.5) * H;
  const ft = Math.round(ease(prog) * 3000);
  return (
    <div style={{ position: "absolute", left: x + 26, top: Math.min(y - 30, 1380), fontFamily: FONT, fontWeight: 900, fontSize: 64, color: C.paper, textShadow: "0 5px 0 #161616, 0 0 12px rgba(22,22,22,0.9)" }}>
      {ft.toLocaleString("en-US")} FT
    </div>
  );
};

export const Video: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <WhipIn frame={frame}><Scene3D t={t} /></WhipIn>
      <Counter t={t} />
      <Caption t={t} />
      <Sequence from={Math.round(WHIP_AT * FPS) - 4} durationInFrames={20}><Audio src={staticFile("sfx/whoosh-simple.mp3")} volume={0.7} /></Sequence>
    </AbsoluteFill>
  );
};
