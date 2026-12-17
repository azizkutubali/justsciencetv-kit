// Cockpit-style instruments drawn in 2D (generic, not a copy of a real display).
import { X, COL, FONT_MONO, lerp, seg, ss, eio, eo } from '../core/engine.js';

// airspeed tape: scrolls, drops fast at tDrop, blanks with red dashes at tBlank. Numerals are small instrument marks.
export function speedTape(t, o) {
  const { x = 150, y = 230, w = 210, h = 620, t0, tDrop, tBlank, vFrom = 275, vTo = 60 } = o;
  const cy = y + h / 2, ppk = 4.2;
  const v = t < tDrop ? vFrom + 0.6 * Math.sin(t * 7) : lerp(vFrom, vTo, eio(seg(t, tDrop, tBlank)));
  const blank = ss(seg(t, tBlank, tBlank + 0.12)), intro = eo(seg(t, t0, t0 + 0.25));
  X.save(); X.globalAlpha = intro;
  X.fillStyle = 'rgba(4,8,14,.88)'; X.strokeStyle = '#3c4a5c'; X.lineWidth = 2;
  X.beginPath(); X.roundRect(x, y, w, h, 10); X.fill(); X.stroke();
  X.beginPath(); X.rect(x + 2, y + 2, w - 4, h - 4); X.clip();
  X.globalAlpha = intro * (1 - blank);
  for (let k = Math.floor((v - 80) / 10) * 10; k <= v + 80; k += 10) {
    const yy = cy - (k - v) * ppk; if (k < 0) continue;
    X.strokeStyle = COL.t2; X.lineWidth = 2; X.beginPath(); X.moveTo(x + w - 46, yy); X.lineTo(x + w - (k % 20 === 0 ? 4 : 22), yy); X.stroke();
    if (k % 20 === 0) { X.fillStyle = COL.t2; X.font = `400 30px ${FONT_MONO}`; X.textAlign = 'right'; X.textBaseline = 'middle'; X.fillText(String(k), x + w - 56, yy); }
  }
  const tr = seg(t, tDrop, tDrop + .08) * (1 - blank);
  if (tr > 0) { X.globalAlpha = tr; X.strokeStyle = COL.warm; X.lineWidth = 4; X.beginPath(); X.moveTo(x + w - 28, cy); X.lineTo(x + w - 28, cy + 210); X.stroke();
    X.beginPath(); X.moveTo(x + w - 40, cy + 192); X.lineTo(x + w - 28, cy + 214); X.lineTo(x + w - 16, cy + 192); X.stroke(); }
  X.restore();
  X.save(); X.globalAlpha = intro;
  X.strokeStyle = COL.warm; X.lineWidth = 3; X.beginPath(); X.moveTo(x - 14, cy); X.lineTo(x + w + 14, cy); X.stroke();
  X.fillStyle = COL.warm; X.beginPath(); X.moveTo(x + w + 14, cy); X.lineTo(x + w + 34, cy - 12); X.lineTo(x + w + 34, cy + 12); X.fill();
  if (blank > 0) { X.globalAlpha = blank; X.strokeStyle = COL.red; X.lineWidth = 3; X.setLineDash([16, 12]);
    X.beginPath(); X.moveTo(x + 24, cy - 90); X.lineTo(x + w - 24, cy - 90); X.moveTo(x + 24, cy + 90); X.lineTo(x + w - 24, cy + 90); X.stroke(); X.setLineDash([]);
    X.beginPath(); X.roundRect(x + 4, y + 4, w - 8, h - 8, 8); X.stroke(); }
  X.restore();
}
