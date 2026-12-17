"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.focusAt = exports.diagAt = exports.DIAGS = exports.ANCHOR = exports.camAt = exports.shotIndex = exports.SHOTS = exports.VIEWS = exports.distAt = exports.splitGap = exports.hoseBreak = exports.carState = exports.T = exports.sceneOf = exports.sm = exports.clamp01 = exports.TOTAL_FRAMES = exports.W = exports.sceneStart = exports.SC = exports.clean = exports.FPS = void 0;
// Timeline state for the train-brakes Short: word times, brake/pressure state, speed, cameras.
const scenes_json_1 = __importDefault(require("./scenes.json"));
exports.FPS = 30;
const clean = (w) => w.toLowerCase().replace(/[^\w']/g, "");
exports.clean = clean;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
exports.SC = scenes_json_1.default.scenes;
const sceneStart = (i) => exports.SC[i].captions[0].start;
exports.sceneStart = sceneStart;
const W = (si, word, nth = 0) => {
    const c = exports.SC[si].captions.filter((x) => (0, exports.clean)(x.word) === (0, exports.clean)(word));
    if (!c.length)
        throw new Error(`word ${word} not in scene ${si}`);
    return c[Math.min(nth, c.length - 1)].start;
};
exports.W = W;
exports.TOTAL_FRAMES = Math.ceil(exports.SC[exports.SC.length - 1].captions.slice(-1)[0].end * exports.FPS) + 20;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
exports.clamp01 = clamp01;
const sm = (x) => { const k = (0, exports.clamp01)(x); return k * k * (3 - 2 * k); };
exports.sm = sm;
const sceneOf = (t) => { let i = 0; exports.SC.forEach((_, j) => { if ((0, exports.sceneStart)(j) <= t + 1e-6)
    i = j; }); return i; };
exports.sceneOf = sceneOf;
exports.T = {
    s1snap: (0, exports.W)(0, "snaps"), s1slam: (0, exports.W)(0, "slam"),
    s2push: (0, exports.W)(1, "pushes"), s2snap: (0, exports.W)(1, "snaps"),
    s5snap: (0, exports.W)(4, "snaps"), s6drop: (0, exports.W)(5, "drops"), s7tear: (0, exports.W)(6, "tear"),
    s9drain: (0, exports.W)(8, "drain"), s10lose: (0, exports.W)(9, "Lose"), s8start: (0, exports.sceneStart)(7),
};
const carState = (k, t) => {
    const si = (0, exports.sceneOf)(t);
    let A = 0, P = 1;
    if (si === 0) {
        P = 1 - (0, exports.sm)((t - exports.T.s1snap) / 1.5);
        A = (0, exports.sm)((t - exports.T.s1slam) / 0.7);
    }
    else if (si === 1) {
        const push = (0, exports.sm)((t - exports.T.s2push) / 0.8), rel = (0, exports.sm)((t - exports.T.s2snap) / 0.5);
        A = push * (1 - rel);
        P = t >= exports.T.s2snap ? 1 - (0, exports.sm)((t - exports.T.s2snap) / 0.4) : 1;
    }
    else if (si === 4) {
        P = 1 - (0, exports.sm)((t - exports.T.s5snap) / 2.5);
        A = (0, exports.sm)((t - exports.T.s5snap - 0.8) / 0.9);
    }
    else if (si === 5) {
        const x = t - exports.T.s6drop - (4 - k) * 0.35;
        P = 1 - (0, exports.sm)(x / 0.5);
        A = (0, exports.sm)((x - 0.2) / 0.6);
    }
    else if (si === 6) {
        P = 1 - (0, exports.sm)((t - exports.T.s7tear) / 1.5);
        A = (0, exports.sm)((t - exports.T.s7tear - 0.8) / 0.8);
    }
    else if (si === 9) {
        P = 1 - (0, exports.sm)((t - exports.T.s10lose) / 1.5);
        A = (0, exports.sm)((t - exports.T.s10lose - 0.4) / 1);
    }
    return { A, P, R: 1 - 0.55 * A };
};
exports.carState = carState;
// Time since the demo hose broke (or -1 when intact).
const hoseBreak = (t) => {
    const si = (0, exports.sceneOf)(t);
    const at = [exports.T.s1snap, exports.T.s2snap, -1, -1, exports.T.s5snap, -1, exports.T.s7tear, -1, -1, exports.T.s10lose][si];
    return at >= 0 && t >= at ? t - at : -1;
};
exports.hoseBreak = hoseBreak;
const splitGap = (t) => ((0, exports.sceneOf)(t) === 6 ? Math.min(9, Math.max(0, t - exports.T.s7tear) * 3) : 0);
exports.splitGap = splitGap;
const speedAt = (t) => {
    const si = (0, exports.sceneOf)(t);
    if (si === 0)
        return 1 - 0.75 * (0, exports.sm)((t - exports.T.s1slam) / 3.2);
    if (si === 1)
        return 1 - 0.6 * (0, exports.carState)(0, t).A;
    if (si === 4)
        return 1 - (0, exports.sm)((t - exports.T.s5snap - 0.8) / 7);
    if (si === 5)
        return 1 - (0, exports.sm)((t - exports.T.s6drop - 1.4) / 6);
    if (si === 6)
        return 1 - (0, exports.sm)((t - exports.T.s7tear - 0.8) / 7);
    if (si === 9)
        return 1 - (0, exports.sm)((t - exports.T.s10lose) / 4);
    return 1;
};
const UNITS_PER_SEC = 14;
const S_TAB = [0];
for (let f = 1; f <= exports.TOTAL_FRAMES + 2; f++)
    S_TAB.push(S_TAB[f - 1] + (speedAt(f / exports.FPS) * UNITS_PER_SEC) / exports.FPS);
const distAt = (t) => S_TAB[Math.min(S_TAB.length - 1, Math.max(0, Math.round(t * exports.FPS)))];
exports.distAt = distAt;
const LOCO_Z = 13.4 * 4 + 13.4;
exports.VIEWS = {
    wide: { pos: [-30, 7, -20], look: [0, 3, 8], fov: 44, orbit: 0.4 },
    trainfront: { pos: [9, 3.2, LOCO_Z + 22], look: [0, 4, LOCO_Z - 6], fov: 46, orbit: 0.3 },
    hose: { pos: [5.5, 2.9, 11.8], look: [0.2, 1.8, 6.7], fov: 44, orbit: 0.5 },
    under: { pos: [9.5, 1.5, -6.5], look: [0, 1.6, 1.8], fov: 56, orbit: 0.5 },
    pipe: { pos: [5.2, 2.3, -10], look: [0.3, 1.7, -1], fov: 46, orbit: 0.5 },
    tank: { pos: [6.8, 2.0, 2.4], look: [0, 1.3, -1.2], fov: 46, orbit: 0.5 },
    valve: { pos: [4.8, 2.1, 5.8], look: [-0.2, 1.4, 1.4], fov: 46, orbit: 0.5 },
    cyl: { pos: [5.8, 1.9, 9.8], look: [0, 1.0, 4.6], fov: 46, orbit: 0.5 },
    shoe: { pos: [5.2, 1.5, 7.2], look: [1.2, 0.6, 3.6], fov: 44, orbit: 0.5 },
    wheel: { pos: [7.8, 1.7, 1.2], look: [1.4, 0.7, 3.2], fov: 46, orbit: 0.4 },
    top: { pos: [18, 52, -10], look: [0, 2, 16], fov: 50, orbit: 0.3 },
    portrait: { pos: [-11, 2.4, 11], look: [0, 3.3, -1], fov: 46, orbit: 0.5 },
    roof: { pos: [6.5, 9.5, -9], look: [0, 6.4, 2], fov: 46, orbit: 0.4 },
    split: { pos: [11, 5.5, 14], look: [0, 2.8, 9], fov: 48, orbit: 0.3, mirror: false },
    gaugeview: { pos: [6.5, 5.6, LOCO_Z - 12], look: [0, 4.2, LOCO_Z - 5], fov: 46, orbit: 0.3 },
    phone: { pos: [-24, 5.5, -10], look: [0, 3, 5], fov: 46, orbit: 0.3 },
};
exports.SHOTS = exports.SC.flatMap((s) => 
// eslint-disable-next-line @typescript-eslint/no-explicit-any
s.shots.filter((x) => x.cut !== false).map((x) => ({ t: x.t, view: x.view, join: x.join })));
exports.SHOTS[0].t = 0;
const OCC = [];
{
    const seen = {};
    exports.SHOTS.forEach((s, i) => { OCC[i] = seen[s.view] ?? 0; seen[s.view] = OCC[i] + 1; });
}
const COMP = new Set(["hose", "under", "pipe", "tank", "valve", "cyl", "shoe", "wheel"]);
const shotIndex = (t) => { let i = 0; exports.SHOTS.forEach((s, j) => { if (s.t <= t + 1e-6)
    i = j; }); return i; };
exports.shotIndex = shotIndex;
const camAt = (t) => {
    const i = (0, exports.shotIndex)(t);
    const sh = exports.SHOTS[i];
    const end = exports.SHOTS[i + 1]?.t ?? sh.t + 2.2;
    const u = (0, exports.clamp01)((t - sh.t) / Math.max(0.5, end - sh.t));
    const b = exports.VIEWS[sh.view];
    const occ = OCC[i];
    const mir = b.mirror !== false && occ % 2 === 1 ? -1 : 1;
    const dx = (b.pos[0] - b.look[0]) * mir, dy = b.pos[1] - b.look[1], dz = b.pos[2] - b.look[2];
    const ang = (u - 0.5) * (b.orbit ?? 0.4) * (occ % 2 ? -1 : 1);
    const c = Math.cos(ang), s = Math.sin(ang);
    const push = 1 - 0.12 * u;
    const rx = (dx * c - dz * s) * push, rz = (dx * s + dz * c) * push;
    const pos = [b.look[0] + rx, b.look[1] + dy * push, b.look[2] + rz];
    // Component close-ups: aim a little above the part so it sits low in frame, under the explainer card.
    let look = b.look;
    if (COMP.has(sh.view)) {
        const dist = Math.hypot(pos[0] - look[0], pos[1] - look[1], pos[2] - look[2]);
        look = [look[0], look[1] + 0.12 * dist * Math.tan((b.fov * Math.PI) / 360), look[2]];
    }
    return { pos, look, fov: b.fov, top: !!b.top };
};
exports.camAt = camAt;
exports.ANCHOR = {
    pipe: [0.35, 1.72, -2.5], tank: [0, 1.2, -1.2], valve: [-0.2, 1.4, 1.4], cyl: [0, 1.0, 5.0], train: [0, 6.5, 0], hose: [0.3, 1.8, 6.7],
};
const cue = (si, word, text, nth = 0) => ({ t: (0, exports.W)(si, word, nth), text });
const endOf = (si) => (si + 1 < exports.SC.length ? (0, exports.sceneStart)(si + 1) : exports.SC[si].captions.slice(-1)[0].end) - 0.12;
exports.DIAGS = [
    { kind: "straight", t0: (0, exports.W)(1, "pushes") - 0.3, t1: exports.T.s2snap + 2.6, title: "STRAIGHT AIR BRAKE", part: "cyl",
        cues: [cue(1, "pushes", "AIR PUSHED DOWN THE PIPE"), cue(1, "shoves", "PISTON SHOVES THE SHOE"), cue(1, "snaps", "HOSE SNAPS: AIR GONE"), cue(1, "nothing", "NOTHING PUSHES: BRAKES LET GO")] },
    { kind: "pipe", t0: (0, exports.W)(2, "pipe"), t1: endOf(2), title: "BRAKE PIPE", part: "pipe",
        cues: [cue(2, "pipe", "PIPE FULL OF AIR"), cue(2, "holds", "AIR HOLDS BRAKES OFF"), cue(2, "ninety", "ABOUT 90 PSI")] },
    { kind: "tank", t0: (0, exports.W)(3, "tank"), t1: (0, exports.W)(3, "between"), title: "RESERVOIR", part: "tank",
        cues: [cue(3, "tank", "EACH CAR CARRIES ITS OWN TANK"), cue(3, "stored", "STORED AIR")] },
    { kind: "valve", t0: (0, exports.W)(3, "between"), t1: endOf(4), title: "CONTROL VALVE (CUTAWAY)", part: "valve",
        cues: [cue(3, "seals", "PIPE FULL: VALVE SEALS THE TANK"), cue(3, "tops", "TANK TOPS UP"), cue(3, "referee", "REFEREE: PIPE vs TANK"),
            cue(4, "snaps", "PIPE PRESSURE FALLS"), cue(4, "stronger", "TANK BEATS PIPE: VALVE FLIPS"), cue(4, "rushes", "AIR RUSHES TO THE CYLINDER"), cue(4, "clamp", "SHOES CLAMP THE WHEELS"), cue(4, "signal", "LOSING AIR IS THE SIGNAL", 1)] },
    { kind: "rate", t0: (0, exports.W)(5, "Drop"), t1: endOf(5), title: "HOW FAST THE PIPE DROPS", part: "pipe",
        cues: [cue(5, "Drop", "SLOW DROP = GENTLE STOP"), cue(5, "Drop", "FAST DROP = EMERGENCY", 1)] },
    { kind: "drain", t0: (0, exports.W)(8, "driver"), t1: endOf(8), title: "AIR TANK", part: "tank",
        cues: [cue(8, "driver", "BRAKE AGAIN AND AGAIN"), cue(8, "drain", "TANK DRAINS FASTER THAN IT REFILLS"), cue(8, "fade", "BRAKES FADE")] },
];
const diagAt = (t) => exports.DIAGS.find((d) => t >= d.t0 && t < d.t1);
exports.diagAt = diagAt;
const focusAt = (t) => {
    const d = (0, exports.diagAt)(t);
    if (d)
        return d.part;
    const si = (0, exports.sceneOf)(t);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    for (const o of exports.SC[si].overlays) {
        if ((o.kind === "sticker" || o.kind === "arrow") && o.anchor && exports.ANCHOR[o.anchor]) {
            const t0 = (0, exports.W)(si, o.on);
            if (t >= t0 && t < t0 + 3.2)
                return o.anchor;
        }
    }
    return "";
};
exports.focusAt = focusAt;
