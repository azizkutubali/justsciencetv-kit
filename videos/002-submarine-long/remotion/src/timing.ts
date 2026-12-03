import { interpolate, Easing } from "remotion";
import spec from "./scenes.json";

export const FPS = 30;

type Cap = { word: string; start: number };

// Frame (from scene start) at which a spoken word begins. n = which occurrence (0 = first).
export const wordF = (sceneId: string, word: string, n = 0): number => {
  const s = spec.scenes.find((x) => x.id === sceneId)!;
  const key = word.toLowerCase();
  const hits = (s.captions as Cap[]).filter((c) =>
    c.word.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(key),
  );
  const w = hits[Math.min(n, hits.length - 1)];
  return w ? Math.round((w.start - s.start) * FPS) : 0;
};

const ease = Easing.inOut(Easing.cubic);

// 0..1 ramp from frame a over len frames, eased.
export const ramp = (f: number, a: number, len = 15) =>
  interpolate(f, [a, a + len], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Keyframed value: pairs of [frame, value].
export const keys = (f: number, k: [number, number][]) => {
  // frames must rise strictly; nudge equal/backward frames forward
  const fr: number[] = [];
  k.forEach((p, i) => fr.push(i === 0 ? p[0] : Math.max(p[0], fr[i - 1] + 1)));
  return interpolate(f, fr, k.map((p) => p[1]), {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
};
