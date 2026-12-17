// AF447 film: one page, rendered per chapter. ?ch=c00 | c01 | all (default all). Each chapter is a module in chapters/;
// a later chapter adds itself to CHAPTERS below and to build/captions.py; the render resumes per chapter (build/render.sh).
import * as E from './core/engine.js';
import * as c00 from './chapters/c00.js';
import * as c01 from './chapters/c01.js';
import * as c02 from './chapters/c02.js';
import * as c03 from './chapters/c03.js';
import * as c04 from './chapters/c04.js';
import * as c05 from './chapters/c05.js';
import * as c06 from './chapters/c06.js';
import * as c07 from './chapters/c07.js';
import * as c08 from './chapters/c08.js';
import * as c09 from './chapters/c09.js';
const CHAPTERS = [c00, c01, c02, c03, c04, c05, c06, c07, c08, c09];

E.finalize();
if (!new URLSearchParams(location.search).get('nocap')) await E.loadCaptions('/@film/data/captions.json');   // ?nocap=1 for thumbnail stills
const q = new URLSearchParams(location.search), want = q.get('ch') || 'all';
const chs = want === 'all' ? CHAPTERS : CHAPTERS.filter(c => c.CH.id === want);
if (!chs.length) throw new Error('unknown chapter ' + want);
const f0 = chs[0].CH.f0, f1 = chs[chs.length - 1].CH.f1;
window.DUR = (f1 - f0) / E.FPS;
window.render = t => E.renderGlobal(f0 / E.FPS + t);
window.EV = chs.flatMap(c => c.CUES.map(e => ({ ...e, t: e.t - f0 / E.FPS, t1: e.t1 !== undefined ? e.t1 - f0 / E.FPS : undefined })));
window.SHOTLIST = E.SHOTS.filter(s => s.t0 >= f0 / E.FPS - 1e-6 && s.t0 < f1 / E.FPS).map(s => ({ id: s.id, t0: s.t0, frame: Math.round(s.t0 * E.FPS) }));
window.CHAPTER = { want, f0, f1 };
await document.fonts.ready;
window.READY = true;
