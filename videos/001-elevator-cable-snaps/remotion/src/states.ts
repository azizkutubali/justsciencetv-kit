import { Easing, interpolate } from "remotion";
import spec from "./scenes.json";

export const FLOOR = 1700;
export const CAR_H = 260;
export const REST_Y = FLOOR - CAR_H;
export const BUF_TOP = FLOOR - 90;
export const BUF_CONTACT_Y = BUF_TOP - CAR_H;
export const ROOM_TOP = 580;
export const ROOM_BOT = 800;
export const WHEEL_Y = 690;
export const CUT_Y = 880;

export type Cam = { s: number; cx: number; cy: number };
export type Hi = {
  rails: boolean;
  spring: boolean;
  latches: boolean;
  govRope: boolean;
  all: boolean;
};
export type Badge = { text: string; color: string; alpha: number };

export type StageState = {
  t: number;
  carY: number;
  cutAge: number;
  showSpring: boolean;
  springLen: number;
  showRails: number;
  latchOut: number;
  hoistAngle: number;
  govAngle: number;
  showGov: number;
  spread: number;
  govLocked: boolean;
  govTension: number;
  showBrake: number;
  brakeClosed: number;
  magnet: number;
  switchOn: boolean;
  showBuffers: number;
  bufferPress: number;
  people: "none" | "group" | "hat" | "breath";
  crowd: boolean;
  danger: number;
  dustAge: number;
  hi: Hi;
  towerGrow: number;
  cam: Cam;
  shake: number;
  badge: Badge | null;
  dim: number;
  rows: number;
  cardAlpha: number;
  speedLines: number;
  tags: number;
  endCard: number;
  inset: number;
  insetP: number;
};

const base = (t: number): StageState => ({
  t,
  carY: REST_Y,
  cutAge: -1,
  showSpring: false,
  springLen: 70,
  showRails: 0,
  latchOut: 0,
  hoistAngle: 0,
  govAngle: 0,
  showGov: 0,
  spread: 0.2,
  govLocked: false,
  govTension: 0,
  showBrake: 0,
  brakeClosed: 0,
  magnet: 0,
  switchOn: true,
  showBuffers: 0,
  bufferPress: 0,
  people: "none",
  crowd: false,
  danger: 0,
  dustAge: -1,
  hi: { rails: false, spring: false, latches: false, govRope: false, all: false },
  towerGrow: 0,
  cam: { s: 1, cx: 540, cy: 1150 },
  shake: 0,
  badge: null,
  dim: 0,
  rows: 0,
  cardAlpha: 0,
  speedLines: 0,
  tags: 0,
  endCard: 0,
  inset: 0,
  insetP: 0,
});

const CL = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const mp = (
  x: number,
  a: number,
  b: number,
  c: number,
  d: number,
  e?: (n: number) => number,
) => interpolate(x, [a, b], [c, d], { ...CL, easing: e });
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const eio = Easing.inOut(Easing.cubic);
const eout = Easing.out(Easing.cubic);

const wordLocal = (id: string, text: string, nth = 0): number => {
  const sc = spec.scenes.find((x) => x.id === id);
  if (!sc) return 0;
  const hits = sc.captions.filter(
    (w) => w.word.replace(/[^\w']/g, "").toLowerCase() === text.toLowerCase(),
  );
  const w = hits[nth] ?? hits[0];
  return w ? w.start - sc.start : 0;
};

const hoist = (y: number) => -y * 0.6;
const gov = (y: number) => y * 1.1;

export const sceneState = (
  id: string,
  f: number,
  dur: number,
  fps: number,
): StageState => {
  const t = f / fps;
  const p = f / dur;
  const st = base(t);

  switch (id) {
    case "S01_hook": {
      st.carY = lerp(REST_Y, 1050, eio(p));
      st.cam = { s: lerp(1, 1.3, p), cx: 540, cy: lerp(1150, 1000, p) };
      break;
    }
    case "S02_problem_rope_breaks": {
      const cutT = wordLocal(id, "snap");
      st.people = "group";
      const a = 500;
      const fallT = Math.sqrt((2 * (REST_Y - 1000)) / a);
      const tf = t - cutT;
      if (tf < 0) {
        st.carY = 1000;
      } else {
        st.cutAge = tf;
        if (tf < fallT) {
          st.carY = 1000 + 0.5 * a * tf * tf;
        } else {
          const ta = tf - fallT;
          st.carY = REST_Y - 16 * Math.exp(-6 * ta) * Math.abs(Math.sin(9 * ta));
          st.dustAge = ta;
          st.shake = 16 * Math.exp(-5 * ta);
        }
      }
      st.danger = mp(tf, 0, fallT + 0.3, 0, 0.55);
      st.cam = { s: 1.1, cx: 540, cy: 1150 };
      break;
    }
    case "S03_fix_spring_latches": {
      st.carY = 1050;
      st.showSpring = true;
      st.springLen = 70 + Math.sin(t * 22) * 0.8;
      st.showRails = mp(t, 0, 1, 0, 1);
      const tB = wordLocal(id, "beside");
      const tR = wordLocal(id, "rails");
      const tEnd = dur / fps;
      const s1 = mp(t, 0, tB, 1.4, 2.3, eio);
      const s2 = mp(t, tB, tR, 2.3, 1.9, eio);
      const s3 = mp(t, tR, tEnd, 1.9, 1.1, eio);
      st.cam = {
        s: t < tB ? s1 : t < tR ? s2 : s3,
        cx: 540,
        cy:
          t < tB
            ? mp(t, 0, tB, 1050, 1015, eio)
            : t < tR
              ? mp(t, tB, tR, 1015, 1250, eio)
              : mp(t, tR, tEnd, 1250, 1200, eio),
      };
      st.hi.spring = t < tB + 0.3;
      st.hi.latches = t >= tB + 0.3 && t < tR;
      st.hi.rails = t >= tR;
      break;
    }
    case "S04_safety_brake": {
      const tS = wordLocal(id, "snaps");
      st.showSpring = true;
      st.showRails = 1;
      const tau = Math.max(0, t - tS) * 0.25;
      st.springLen = tau <= 0 ? 70 + Math.sin(t * 30) * 0.8 : mp(tau, 0, 0.5, 70, 36, eout);
      st.latchOut = mp(tau, 0.1, 0.6, 0, 1, eout);
      const drop = tau < 0.6 ? 90 * tau * tau : 32.4;
      const after = Math.max(0, tau - 0.6);
      const bounce = 8 * Math.exp(-8 * after) * Math.sin(25 * after);
      st.carY = 1050 + (t >= tS ? drop + bounce : 0);
      st.cutAge = t >= tS ? t - tS : -1;
      const cp = mp(t, tS - 0.4, tS + 0.8, 0, 1, eio);
      st.cam = { s: lerp(1.25, 2.3, cp), cx: 540, cy: lerp(1000, 1240, cp) };
      st.shake = after > 0 ? 4 * Math.exp(-6 * after) : 0;
      const tb = wordLocal(id, "that's");
      const ba = mp(t, tb, tb + 0.25, 0, 1);
      st.badge = ba > 0 ? { text: "SAFETY BRAKE", color: "#06a77d", alpha: ba } : null;
      break;
    }
    case "S05_otis_demo": {
      const cutT = wordLocal(id, "cut");
      st.showSpring = true;
      st.showRails = 1;
      st.people = "hat";
      st.crowd = true;
      const tau = Math.max(0, t - cutT);
      st.springLen = mp(tau, 0, 0.25, 70, 36, eout);
      st.latchOut = mp(tau, 0.05, 0.25, 0, 1, eout);
      st.carY = 950 + 36 * (1 - Math.exp(-tau * 14)) + (tau > 0.25 ? 5 * Math.exp(-9 * (tau - 0.25)) * Math.sin(28 * (tau - 0.25)) : 0);
      st.cutAge = t >= cutT ? tau : -1;
      st.cam = { s: 1, cx: 540, cy: 1150 };
      const ba = mp(p, 0.04, 0.12, 0, 1);
      st.badge = { text: "1852", color: "#1d3557", alpha: ba };
      break;
    }
    case "S06_problem_runaway": {
      st.showSpring = true;
      st.showRails = 1;
      st.carY = 960 + 440 * Math.pow(p, 2.2);
      st.speedLines = mp(p, 0.35, 0.6, 0, 1);
      st.danger = p > 0.45 ? 0.3 * (0.5 + 0.5 * Math.sin(t * 14)) : 0;
      st.shake = p > 0.5 ? 3 : 0;
      st.hi.spring = p > 0.6;
      st.cam = { s: 1.1, cx: 540, cy: lerp(1050, 1200, p) };
      break;
    }
    case "S07_governor_wheel": {
      st.showSpring = true;
      st.showRails = 1;
      st.showGov = mp(t, 0, 0.8, 0, 1, eout);
      st.carY = 960 + 420 * Math.pow(p, 1.7);
      st.hi.govRope = t > 0.8 && p < 0.38;
      const cp = mp(p, 0.3, 0.45, 0, 1, eio);
      st.cam = { s: lerp(0.95, 2.0, cp), cx: lerp(540, 700, cp), cy: lerp(1150, 700, cp) };
      break;
    }
    case "S08_flyweights": {
      st.showSpring = true;
      st.showRails = 1;
      st.showGov = 1;
      const T = dur / fps;
      const lockT = wordLocal(id, "lock");
      const pLock = Math.min(0.9, lockT / T);
      const yAt = (q: number) => 1000 + 280 * q * q;
      st.carY = yAt(Math.min(p, pLock));
      st.spread = mp(p, 0.08, pLock * 0.95, 0.25, 1, eio);
      st.govLocked = p >= pLock;
      st.hoistAngle = hoist(st.carY);
      st.govAngle = gov(st.carY);
      st.cam = { s: 2.6, cx: 700, cy: 690 };
      const tR0 = wordLocal(id, "riders");
      st.inset = mp(t, tR0, tR0 + 0.3, 0, 1) * mp(t, lockT + 0.2, lockT + 0.6, 1, 0);
      st.insetP = mp(t, tR0, lockT, 0, 1);
      break;
    }
    case "S09_governor_trip": {
      const tTrip = wordLocal(id, "pulls");
      const v = 375 / tTrip;
      st.showSpring = true;
      st.showRails = 1;
      st.showGov = 1;
      st.govLocked = true;
      st.govTension = 1;
      st.spread = 1;
      let y: number;
      if (t < tTrip) {
        y = 900 + v * t;
      } else {
        const a = t - tTrip;
        const stopT = 0.45;
        y = 900 + v * tTrip;
        if (a < stopT) {
          y += v * a - 0.5 * (v / stopT) * a * a;
        } else {
          y += 0.5 * v * stopT + 6 * Math.exp(-10 * (a - stopT)) * Math.sin(30 * (a - stopT));
        }
      }
      st.carY = y;
      st.latchOut = mp(t, tTrip - 0.1, tTrip + 0.3, 0, 1, eout);
      st.govAngle = gov(900);
      const cp = mp(p, 0.3, 0.6, 0, 1, eio);
      st.cam = { s: lerp(2.0, 1.5, cp), cx: lerp(700, 540, cp), cy: lerp(700, 1250, cp) };
      const tb = wordLocal(id, "that's");
      const ba = mp(t, tb, tb + 0.25, 0, 1);
      st.badge = ba > 0 ? { text: "GOVERNOR", color: "#e07a00", alpha: ba } : null;
      st.shake = t > tTrip + 0.3 ? 4 * Math.exp(-8 * (t - tTrip - 0.3)) : 0;
      break;
    }
    case "S10_gentler_layers": {
      st.carY = 1050;
      st.showSpring = true;
      st.showRails = 1;
      st.showGov = 1;
      st.showBrake = 1;
      st.dim = 0.45;
      st.cardAlpha = mp(p, 0.02, 0.1, 0, 1);
      const r1 = wordLocal(id, "cut");
      const r2 = wordLocal(id, "clamp");
      const r3 = wordLocal(id, "governor");
      st.rows = t >= r3 ? 3 : t >= r2 ? 2 : t >= r1 ? 1 : 0;
      break;
    }
    case "S11_failsafe_brake": {
      const tOff = wordLocal(id, "dies");
      st.carY = 1050;
      st.showSpring = true;
      st.showRails = 1;
      st.showGov = 1;
      st.showBrake = 1;
      st.switchOn = t < tOff;
      st.magnet = mp(t, tOff, tOff + 0.2, 1, 0);
      st.brakeClosed = mp(t, tOff + 0.1, tOff + 0.35, 0, 1, eout);
      st.cam = { s: 2.2, cx: 540, cy: 690 };
      const ba = mp(p, 0.8, 0.88, 0, 1);
      st.badge = ba > 0 ? { text: "POWER OFF = BRAKE ON", color: "#c1121f", alpha: ba } : null;
      break;
    }
    case "S12_buffers": {
      st.showSpring = true;
      st.showRails = 1;
      st.showGov = 1;
      st.showBrake = 1;
      st.showBuffers = mp(t, 0, 0.6, 0, 1, eout);
      const tc = wordLocal(id, "buffers");
      const press = 45 * eio(mp(t, tc, tc + 1.3, 0, 1));
      st.bufferPress = press;
      st.carY =
        t < tc ? mp(t, 0.2, tc, 1180, BUF_CONTACT_Y, eio) : BUF_CONTACT_Y + press;
      st.cam = { s: 1.7, cx: 540, cy: 1560 };
      const tb = wordLocal(id, "that's");
      const ba = mp(t, tb, tb + 0.25, 0, 1);
      st.badge = ba > 0 ? { text: "BUFFER", color: "#06a77d", alpha: ba } : null;
      break;
    }
    case "S13_thesis": {
      st.showSpring = true;
      st.showRails = 1;
      st.showGov = 1;
      st.showBrake = 1;
      st.showBuffers = 1;
      st.carY = BUF_CONTACT_Y + 45;
      st.bufferPress = 45;
      st.hi.all = true;
      st.tags = mp(p, 0.1, 0.8, 0, 1);
      st.cam = { s: 0.95, cx: 540, cy: 1130 };
      break;
    }
    case "S14_skyscraper": {
      st.showSpring = true;
      st.showRails = 1;
      st.showGov = 1;
      st.showBrake = 1;
      st.showBuffers = 1;
      st.carY = BUF_CONTACT_Y + 45;
      st.bufferPress = 45;
      const g = eio(mp(p, 0.05, 0.9, 0, 1));
      st.towerGrow = g;
      st.cam = { s: lerp(0.95, 0.4, g), cx: 540, cy: lerp(1130, 260, g) };
      break;
    }
    case "S15_cta": {
      st.showSpring = true;
      st.showRails = 1;
      st.showGov = 1;
      st.showBrake = 1;
      st.showBuffers = 1;
      st.carY = BUF_CONTACT_Y + 45;
      st.bufferPress = 45;
      st.people = "breath";
      st.cam = { s: lerp(1.9, 2.2, p), cx: 540, cy: st.carY + 130 };
      st.endCard = mp(p, 0.4, 0.6, 0, 1);
      break;
    }
    default:
      break;
  }

  if (!["S08_flyweights", "S09_governor_trip"].includes(id)) {
    st.hoistAngle = hoist(st.carY);
    st.govAngle = gov(st.carY);
  } else {
    st.hoistAngle = hoist(st.carY);
  }
  if (st.govLocked && id === "S08_flyweights") {
    st.govAngle = gov(1000 + 280 * 0.62 * 0.62);
  }
  return st;
};
