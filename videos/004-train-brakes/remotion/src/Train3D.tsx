// New drawings for this video: flat-toon freight train, under-car brake parts, hose snap, brakemen on the roof.
import React, { useLayoutEffect, useMemo } from "react";
import { random } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { camAt, carState, distAt, focusAt, hoseBreak, sceneOf, sm, splitGap, T, clamp01 } from "./state";

export const C = {
  sky: "#CFE0EA", sand: "#D8BE8E", red: "#D8392B", redDark: "#A32A20", steel: "#7C8794", steelDark: "#4A525C", ink: "#1B1F24",
  blue: "#2F8CFF", orange: "#FF9A2E", cream: "#F4EFE3", green: "#38E067", yellow: "#FFD84A",
};
const W = 1080, H = 1920;
const SPACING = 13.4;
const KS = [-4, -3, -2, -1, 0, 1, 2, 3, 4];
const mix = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k));
const Mat: React.FC<{ color: string | THREE.Color; emissive?: string | THREE.Color; ei?: number }> = ({ color, emissive, ei = 0 }) => (
  <meshToonMaterial color={color} emissive={emissive ?? "#000000"} emissiveIntensity={ei} />
);

const Rig: React.FC<{ t: number }> = ({ t }) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const c = camAt(t);
  useLayoutEffect(() => {
    camera.up.set(0, c.top ? 0 : 1, c.top ? 1 : 0);
    camera.position.set(...c.pos);
    camera.fov = c.fov; camera.near = 0.05; camera.far = 700;
    camera.lookAt(new THREE.Vector3(...c.look));
    camera.updateProjectionMatrix();
  });
  return null;
};

const Wheel: React.FC<{ x: number; z: number; spin: number; hot: number }> = ({ x, z, spin, hot }) => (
  <group position={[x, 0.55, z]} rotation={[spin, 0, 0]}>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.55, 0.55, 0.3, 20]} /><Mat color={C.steelDark} /></mesh>
    <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.3, 0.3, 0.34, 16]} /><Mat color={mix(C.yellow, C.red, hot)} emissive={C.orange} ei={hot * 0.8} /></mesh>
    <mesh position={[0, 0.4, 0]}><boxGeometry args={[0.34, 0.16, 0.22]} /><Mat color={C.cream} /></mesh>
  </group>
);

const Bogie: React.FC<{ z: number; spin: number; hot: number }> = ({ z, spin, hot }) => (
  <group>
    <mesh position={[0, 0.98, z]}><boxGeometry args={[2.6, 0.35, 3.4]} /><Mat color={C.ink} /></mesh>
    {[-0.9, 0.9].map((dz, i) => (
      <group key={i}>
        <mesh position={[0, 0.55, z + dz]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.1, 0.1, 2.8, 8]} /><Mat color={C.steel} /></mesh>
        <Wheel x={-1.4} z={z + dz} spin={spin} hot={hot} />
        <Wheel x={1.4} z={z + dz} spin={spin} hot={hot} />
      </group>
    ))}
  </group>
);

const Spray: React.FC<{ z: number; tb: number }> = ({ z, tb }) => {
  if (tb < 0 || tb > 1.6) return null;
  return (
    <group position={[0.3, 1.75, z]}>
      {Array.from({ length: 10 }, (_, i) => {
        const a = random(`pa${i}`) * Math.PI * 2, sp = 1.5 + random(`ps${i}`) * 3;
        const r = tb * sp;
        return (
          <mesh key={i} position={[Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6 - tb * tb * 0.8, (random(`pz${i}`) - 0.5) * r]} scale={0.3 + tb * 0.5}>
            <sphereGeometry args={[0.3, 8, 8]} /><meshBasicMaterial color="#FFFFFF" transparent opacity={Math.max(0, 0.9 - tb / 1.6)} />
          </mesh>
        );
      })}
    </group>
  );
};

// One hose half hanging from a car end; droops and flails when broken.
const HoseHalf: React.FC<{ z: number; dir: 1 | -1; tb: number }> = ({ z, dir, tb }) => {
  const droop = tb < 0 ? 0 : Math.min(1.35, tb * 3.2) + Math.sin(tb * 14) * 0.12 * Math.max(0, 1 - tb / 1.5);
  return (
    <group position={[0.35, 1.72, z]} rotation={[dir * droop, 0, 0]}>
      <mesh position={[0, 0, dir * 0.34]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.68, 10]} /><Mat color={C.ink} /></mesh>
      <mesh position={[0, 0, dir * 0.7]}><boxGeometry args={[0.26, 0.26, 0.14]} /><Mat color={C.yellow} /></mesh>
    </group>
  );
};

const Brakeman: React.FC<{ x: number; z: number; y: number; run: number; shirt: string }> = ({ x, z, y, run, shirt }) => {
  const s = Math.sin(run * 10) * 0.6;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 1.0, 0]}><sphereGeometry args={[0.28, 16, 16]} /><Mat color="#E8B88A" /></mesh>
      <mesh position={[0, 0.9 + 0.38, 0]} scale={[1, 1, 1]}><sphereGeometry args={[0.31, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} /><Mat color={C.ink} /></mesh>
      <mesh position={[0, 0.45, 0]}><capsuleGeometry args={[0.24, 0.5, 6, 12]} /><Mat color={shirt} /></mesh>
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <mesh position={[sd * 0.1, -0.1, 0]} rotation={[sd * s, 0, 0]}><capsuleGeometry args={[0.09, 0.45, 4, 8]} /><Mat color={C.steelDark} /></mesh>
          <mesh position={[sd * 0.34, 0.5, 0]} rotation={[-sd * s, 0, sd * 0.4]}><capsuleGeometry args={[0.07, 0.4, 4, 8]} /><Mat color="#E8B88A" /></mesh>
        </group>
      ))}
    </group>
  );
};

type CarProps = { k: number; t: number; demo: boolean; zOff: number; spin: number; focus: string };
const Car: React.FC<CarProps> = ({ k, t, demo, zOff, spin, focus }) => {
  const pulse = 0.5 + 0.5 * Math.sin(t * 9);
  const fx = (part: string) => (demo && focus === part ? { ei: 0.7 + 0.9 * pulse, sc: 1 + 0.1 * pulse, col: C.yellow } : { ei: 0, sc: 1, col: "" });
  const st = carState(k, t);
  const z = k * SPACING + zOff;
  const tb = demo ? hoseBreak(t) : -1;
  const body = k % 2 === 0 ? C.red : C.steel;
  const roofLamp = mix(C.blue, C.red, 1 - st.P);
  const hot = st.A;
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, 3.85, 0]}><boxGeometry args={[3.1, 3.2, 12]} /><Mat color={body} /></mesh>
      <mesh position={[0, 3.85, 0]}><boxGeometry args={[3.16, 0.35, 12.04]} /><Mat color={C.cream} /></mesh>
      <mesh position={[0, 5.52, 0]}><boxGeometry args={[1.0, 0.14, 11.6]} /><Mat color={C.steelDark} /></mesh>
      <mesh position={[0, 5.72, 0]}><boxGeometry args={[0.5, 0.3, 1.2]} /><Mat color={roofLamp} emissive={roofLamp} ei={0.9} /></mesh>
      <mesh position={[0, 2.0, 0]}><boxGeometry args={[1.0, 0.3, 12.4]} /><Mat color={C.steelDark} /></mesh>
      <Bogie z={-3.8} spin={spin} hot={hot} />
      <Bogie z={3.8} spin={spin} hot={hot} />
      {/* brake pipe along the car, blue when charged, red when vented */}
      <mesh position={[0.35, 1.72, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[fx("pipe").sc, 1, fx("pipe").sc]}><cylinderGeometry args={[0.09, 0.09, 13, 10]} /><Mat color={mix(C.blue, C.red, 1 - st.P)} emissive={fx("pipe").col || mix(C.blue, C.red, 1 - st.P)} ei={0.5 + fx("pipe").ei} /></mesh>
      <HoseHalf z={6.4} dir={1} tb={tb} />
      <HoseHalf z={-6.4} dir={-1} tb={-1} />
      {/* reservoir tank */}
      <mesh position={[0, 1.15, -1.2]} rotation={[0, 0, Math.PI / 2]} scale={[fx("tank").sc, 1, fx("tank").sc]}><cylinderGeometry args={[0.55, 0.55, 2.6, 20]} /><Mat color={mix("#9FB3C8", "#3A5F8A", 1 - st.R)} emissive={fx("tank").col || C.blue} ei={0.15 + 0.5 * st.R + fx("tank").ei} /></mesh>
      <mesh position={[0.1, 1.5, -1.2]}><boxGeometry args={[0.12, 0.4, 0.12]} /><Mat color={C.steel} /></mesh>
      {/* control valve */}
      <mesh position={[-0.2, 1.35, 1.4]} scale={fx("valve").sc}><boxGeometry args={[0.9, 0.7, 0.9]} /><Mat color={C.orange} emissive={fx("valve").col || C.orange} ei={0.15 + 0.5 * st.A + fx("valve").ei} /></mesh>
      <mesh position={[0.15, 1.6, 1.4]}><boxGeometry args={[0.12, 0.3, 0.12]} /><Mat color={C.steel} /></mesh>
      {/* brake cylinder, rod, beam, shoes */}
      <mesh position={[0, 1.0, 5.0]} rotation={[Math.PI / 2, 0, 0]} scale={[fx("cyl").sc, 1, fx("cyl").sc]}><cylinderGeometry args={[0.38, 0.38, 1.6, 18]} /><Mat color={C.steel} emissive={fx("cyl").col || "#000000"} ei={fx("cyl").ei} /></mesh>
      <mesh position={[0, 1.0, 4.2 - 0.5 * (0.9 * st.A + 0.2)]} rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.1, 0.1, 0.9 * st.A + 0.2, 8]} /><Mat color={C.ink} /></mesh>
      <mesh position={[0, 0.8, 3.87 - 0.3 * st.A]}><boxGeometry args={[0.15, 0.5, 0.15]} /><Mat color={C.ink} /></mesh>
      <mesh position={[0, 0.62, 3.87 - 0.3 * st.A]}><boxGeometry args={[2.8, 0.14, 0.14]} /><Mat color={C.ink} /></mesh>
      {[-1.4, 1.4].map((x) => (
        <mesh key={x} position={[x, 0.6, 3.87 - 0.3 * st.A]}><boxGeometry args={[0.3, 0.5, 0.24]} /><Mat color={mix(C.steelDark, C.orange, st.A)} emissive={C.orange} ei={st.A * 0.7} /></mesh>
      ))}
      {demo && <Spray z={6.7} tb={tb} />}
    </group>
  );
};

const Loco: React.FC<{ z: number; spin: number; hot: number }> = ({ z, spin, hot }) => (
  <group position={[0, 0, z]}>
    <mesh position={[0, 3.2, 0]}><boxGeometry args={[3.2, 2.6, 12.4]} /><Mat color={C.steel} /></mesh>
    <mesh position={[0, 3.2, 0]}><boxGeometry args={[3.26, 0.5, 12.44]} /><Mat color={C.red} /></mesh>
    <mesh position={[0, 4.9, 2.6]}><boxGeometry args={[3.0, 1.6, 3.6]} /><Mat color={C.steelDark} /></mesh>
    <mesh position={[0, 5.0, 4.45]}><boxGeometry args={[2.3, 0.8, 0.12]} /><Mat color="#BFE3F2" emissive="#BFE3F2" ei={0.3} /></mesh>
    <mesh position={[0, 3.3, 6.25]}><boxGeometry args={[0.8, 0.5, 0.1]} /><Mat color={C.yellow} emissive={C.yellow} ei={0.9} /></mesh>
    <mesh position={[0, 2.0, 0]}><boxGeometry args={[1.0, 0.3, 12.4]} /><Mat color={C.steelDark} /></mesh>
    <Bogie z={-3.8} spin={spin} hot={hot} />
    <Bogie z={3.8} spin={spin} hot={hot} />
  </group>
);

const Scenery: React.FC<{ s: number }> = ({ s }) => {
  const sleepers = useMemo(() => Array.from({ length: 150 }, (_, i) => i), []);
  const poles = useMemo(() => Array.from({ length: 14 }, (_, i) => i), []);
  const hills = useMemo(() => Array.from({ length: 12 }, (_, i) => ({ x: (i % 2 ? 1 : -1) * (60 + random(`hx${i}`) * 40), z: -120 + i * 28, r: 22 + random(`hr${i}`) * 20, h: 20 + random(`hh${i}`) * 25 })), []);
  const wrap = (v: number, span: number) => ((v % span) + span) % span;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 20]}><planeGeometry args={[600, 600]} /><Mat color={C.sand} /></mesh>
      <mesh position={[0, 0.04, 20]}><boxGeometry args={[5, 0.08, 600]} /><Mat color="#9C8C78" /></mesh>
      {[-1.4, 1.4].map((x) => (<mesh key={x} position={[x, 0.2, 20]}><boxGeometry args={[0.18, 0.2, 600]} /><Mat color={C.steel} /></mesh>))}
      {sleepers.map((i) => (<mesh key={i} position={[0, 0.12, -160 + wrap(i * 2.2 - s, 330)]}><boxGeometry args={[3.4, 0.12, 0.5]} /><Mat color="#5B4636" /></mesh>))}
      {poles.map((i) => [-9, 9].map((x) => {
        const pz = -160 + wrap(i * 24 - s, 336);
        return (
          <group key={`${i}${x}`} position={[x, 0, pz]}>
            <mesh position={[0, 3.5, 0]}><cylinderGeometry args={[0.14, 0.18, 7, 8]} /><Mat color="#6B5646" /></mesh>
            <mesh position={[0, 6.6, 0]}><boxGeometry args={[2.4, 0.14, 0.14]} /><Mat color="#6B5646" /></mesh>
          </group>
        );
      }))}
      {hills.map((h, i) => (<mesh key={i} position={[h.x, h.h / 2 - 1, h.z]}><coneGeometry args={[h.r, h.h, 5]} /><Mat color={i % 3 ? "#B49873" : "#A5876A"} /></mesh>))}
    </group>
  );
};

const Roofmen: React.FC<{ t: number }> = ({ t }) => {
  if (sceneOf(t) !== 7) return null;
  const r = t - T.s8start;
  const z1 = -4 + ((r * 5) % 9);
  return (
    <group>
      <Brakeman x={0} y={5.65} z={z1} run={r} shirt={C.blue} />
      <Brakeman x={0} y={5.65} z={SPACING * 1 - 3} run={r + 1} shirt={C.green} />
      <mesh position={[0, 6.0, SPACING * 1 + 1.5]} rotation={[0, 0, r * 4]}><torusGeometry args={[0.55, 0.07, 6, 18]} /><Mat color={C.ink} /></mesh>
    </group>
  );
};

export const Scene3D: React.FC<{ t: number }> = ({ t }) => {
  const s = distAt(t);
  const spin = s / 0.55;
  const gap = splitGap(t);
  const st0 = carState(0, t);
  const focus = focusAt(t);
  return (
    <ThreeCanvas width={W} height={H} style={{ position: "absolute", inset: 0 }} camera={{ fov: 46, position: [0, 0, 5] }}>
      <color attach="background" args={[C.sky]} />
      <fog attach="fog" args={[C.sky, 120, 330]} />
      <Rig t={t} />
      <ambientLight intensity={1.35} />
      <directionalLight position={[30, 60, -20]} intensity={2.2} />
      <Scenery s={s} />
      {KS.map((k) => (<Car key={k} k={k} t={t} demo={k === 0} zOff={k >= 1 ? gap : 0} spin={spin} focus={focus} />))}
      <Loco z={SPACING * 5 + gap} spin={spin} hot={st0.A} />
      <Roofmen t={t} />
    </ThreeCanvas>
  );
};

export const mixColor = mix;
export { sm };
