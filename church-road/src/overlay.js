// 2D layer drawn over the 3D frame: callouts, stamps, captions, progress bar with the goat. Everything is a function of t.
import { W, H, DURATION, PAL, BEAT_TIMES as B } from './config.js';
import { LINES, beatAt } from './sync.js';
import { clamp, span, pop, easeOutQuint, easeOutBack, easeInCubic, mix } from './utils/easing.js';
const F = s => `700 ${s}px Display`, CF = s => `700 ${s}px Text`;
const GOLD = '#ffd278', WHITE = '#ffffff';
/** clean type: no outline, just a soft wide shadow so it reads on any picture */
const letter = (g, s, x, y, col, size) => { g.save(); g.fillStyle = col === PAL.gold ? GOLD : col === PAL.cream ? WHITE : col; g.shadowColor = 'rgba(8,10,20,.42)'; g.shadowBlur = size * .22; g.shadowOffsetY = size * .03; g.fillText(s, x, y); g.shadowColor = 'rgba(8,10,20,.45)'; g.shadowBlur = size * .07; g.shadowOffsetY = size * .02; g.fillText(s, x, y); g.restore(); };
// captions: up to 5 words, broken at punctuation
const CAPS = LINES.flatMap((l, li) => { const out = []; let cur = []; for (const w of l) { if (cur.length >= 4 && w[3] && !cur[cur.length - 1][3]) { out.push(cur); cur = []; } cur.push(w); if (/[.?]$/.test(w[0]) || /,$/.test(w[0]) && cur.length > 1 || cur.length >= 5) { out.push(cur); cur = []; } } if (cur.length === 1 && out.length) out[out.length - 1].push(cur[0]); else if (cur.length) out.push(cur); for (let i = out.length - 1; i > 0; i--) if (out[i].length === 1 && out[i - 1].length < 6) out[i - 1].push(...out.splice(i, 1)[0]); return out.map((ws, i) => ({ li, ws, t0: ws[0][1] - .04, t1: out[i + 1] ? out[i + 1][0][1] - .04 : l[l.length - 1][2] + .22 })); });
/** callouts: [t0, t1, [[text, colour], ...per run], x, y, size, rot] */
const C = [
  [-9, 2.42, [['CHURCH ROAD', PAL.cream]], 540, 232, 124], [-9, 2.42, [['HAD ', PAL.cream], ['NO CHURCH', PAL.gold]], 540, 356, 104],
  [2.83, 5.1, [['1910', PAL.gold]], 540, 235, 210],
  [6.97, 8.45, [['NOT ', PAL.gold], ['ALLOWED', PAL.cream]], 540, 300, 122],
  [8.82, 10.5, [['1923', PAL.gold]], 540, 235, 210], [10.88, 12.3, [['MARY SCOTT', PAL.gold]], 540, 222, 142],
  [12.97, 14.6, [['SHE TREATED ', PAL.cream], ['THE SICK', PAL.gold]], 540, 300, 82],
  [15.44, 16.7, [['GIRLS\u2019 SCHOOLS: ', PAL.cream], ['0', PAL.gold]], 540, 330, 100],
  [18.24, 19.45, [['2 ', PAL.gold], ['STUDENTS', PAL.cream]], 540, 262, 148],
  [22.09, 22.75, [['TRUST', PAL.gold]], 540, 262, 170],
  [23.65, 24.95, [['STILL ', PAL.gold], ['NO CHURCH', PAL.cream]], 540, 300, 98],
  [25.37, 27.75, [['1933', PAL.gold]], 540, 235, 210],
  [B.letters, 30.5, [['LETTERS', PAL.cream]], 540, 232, 104], [B.files, 30.5, [['FILES', PAL.cream]], 540, 350, 104], [B.land, 30.5, [['LAND PAPERS', PAL.gold]], 540, 468, 104],
  [30.72, B.y35 + .02, [['1934', PAL.cream]], 540, 300, 230], [B.y35 + .02, 32.1, [['1935', PAL.gold]], 540, 300, 230],
  [35.25, 37.2, [['1936', PAL.gold]], 540, 262, 230],
  [39.25, 99, [['MERRY CHRISTMAS', PAL.gold]], 540, 262, 90], [39.57, 99, [['SIKKIM', PAL.cream]], 540, 384, 130],
];
function goatIcon(g, x, y) { g.save(); g.translate(x, y); g.shadowColor = 'rgba(8,10,20,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 3; const E = (a, b, w, h, r, f) => { g.beginPath(); g.ellipse(a, b, w, h, r, 0, 7); g.fillStyle = f; g.fill(); };
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 9, -16); g.bezierCurveTo(s * 11, -36, s * 27, -38, s * 29, -23); g.lineWidth = 9; g.lineCap = 'round'; g.strokeStyle = '#8a6544'; g.stroke(); E(s * 30, 0, 14, 7, s * .6, '#ead7bb'); g.shadowBlur = 0; E(s * 31, 1, 9, 4, s * .6, '#e79a94'); } const l = g.createLinearGradient(0, -24, 0, 24); l.addColorStop(0, '#fff6e6'); l.addColorStop(1, '#dcc4a0'); g.beginPath(); g.roundRect(-24, -23, 48, 45, 12); g.fillStyle = l; g.fill();
  g.fillStyle = '#1a0e08'; g.fillRect(-14, -11, 6, 14); g.fillRect(8, -11, 6, 14); g.strokeStyle = '#1a0e08'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-4, 6); g.lineTo(0, 10); g.lineTo(4, 6); g.moveTo(0, 10); g.lineTo(0, 14); g.stroke(); g.restore(); }
function stamp(g, t, t0, t1, s, col, x, y, size, rot) { if (t < t0 || t > t1) return; const u = span(t, t0, t0 + .13), k = mix(2.4, 1, easeOutQuint(u)), o = 1 - easeInCubic(span(t, t1 - .12, t1)); g.save(); g.globalAlpha = Math.min(1, u * 3) * o; g.translate(x, y); g.scale(k, k); g.font = `800 ${size}px Display`; letter(g, s, 0, 0, col, size); g.restore(); }
export function drawOverlay(g, t, api, real) {   // t = film time (callouts), real = real time (captions, progress)
  g.textAlign = 'center'; g.textBaseline = 'middle';
  { const s = g.createLinearGradient(0, 0, 0, 760), k = .1 + .44 * span(t, 40.2, 40.7); s.addColorStop(0, `rgba(8,12,34,${k})`); s.addColorStop(.55, `rgba(8,12,34,${k * .8})`); s.addColorStop(1, 'rgba(8,12,34,0)'); g.fillStyle = s; g.fillRect(0, 0, W, 760); }
  for (const [t0, t1, runs, x, y, size0] of C) { if (t < t0 || t > t1) continue; const inn = t0 < 0 ? 1 : .82 + .18 * easeOutBack(span(t, t0, t0 + .26), 2.2), out = 1 - easeInCubic(span(t, t1 - .1, t1)); const punch = t0 < 0 ? 1 + .09 * Math.exp(-9 * Math.max(0, t - B.rip)) * (t > B.rip) : 1;
    g.font = F(size0); const full = runs.reduce((a, r) => a + g.measureText(r[0]).width, 0), size = size0 * Math.min(1, 950 / full); g.save(); g.translate(x, y); g.scale(inn * punch, inn * punch); g.globalAlpha = (t0 < 0 ? 1 : easeOutQuint(span(t, t0, t0 + .16))) * out; g.font = F(size); g.textAlign = 'left'; let px = -runs.reduce((a, r) => a + g.measureText(r[0]).width, 0) / 2; for (const [s, c] of runs) { letter(g, s, px, 0, c, size); px += g.measureText(s).width; } g.restore(); }
  stamp(g, t, B.no, 6.5, 'NO', '#ff4b3a', 540, 470, 430, 0); stamp(g, t, B.yes, 35.0, 'YES', '#7df0a8', 540, 360, 350, 0);
  // P N G, one letter per spoken letter
  B.png.forEach((b, i) => { if (t < b || t > 20.95) return; const k = pop(t - b, .28) * (1 - easeInCubic(span(t, 20.85, 20.95))); if (k <= 0) return; g.save(); g.translate(540 + (i - 1) * 235, 262); g.scale(k, k); g.font = F(250); letter(g, 'PNG'[i], 0, 0, PAL.gold, 250); g.restore(); });
  // hand-drawn ring on the CHURCH ROAD sign as it's named
  if (t > 40.9 && api.sign) { const u = easeOutQuint(span(t, 40.95, 41.35)), { x, y, w, h } = api.sign; g.save(); g.shadowColor = 'rgba(255,190,90,.9)'; g.shadowBlur = 22; g.strokeStyle = GOLD; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); const bw = w * 1.04, bh = h * 1.02, P = 2 * (bw * 2 + bh * 2); g.roundRect(x - bw, y - bh, bw * 2, bh * 2, 18); g.setLineDash([P * u, P]); g.stroke(); g.restore(); }
  // captions (line 1 is already the hook text)
  const cap = CAPS.find(c => c.li > 0 && real >= c.t0 && real < c.t1);
  { const s = g.createLinearGradient(0, 1330, 0, 1920); s.addColorStop(0, 'rgba(24,12,4,0)'); s.addColorStop(.45, 'rgba(24,12,4,.34)'); s.addColorStop(1, 'rgba(24,12,4,.46)'); g.fillStyle = s; g.fillRect(0, 1330, W, 590); }
  if (cap) { let fs = 70; const lines = []; g.font = CF(fs); let cur = [], w = 0; const sp = g.measureText(' ').width; for (const wd of cap.ws) { const ww = g.measureText(wd[0]).width; if (w + ww > 860 && cur.length) { lines.push([cur, w - sp]); cur = []; w = 0; } cur.push([wd, ww]); w += ww + sp; } lines.push([cur, w - sp]);
    const k = .92 + .08 * easeOutBack(span(real, cap.t0, cap.t0 + .14)); g.save(); g.translate(540, 1562); g.scale(k, k); g.textAlign = 'left';
    for (const pass of [0, 1]) lines.forEach(([ws, tw], i) => { let x = -tw / 2; const y = (i - (lines.length - 1) / 2) * fs * 1.16; for (const [wd, ww] of ws) { if (pass === 0) { g.save(); g.fillStyle = 'rgba(8,10,20,.5)'; g.shadowColor = 'rgba(8,10,20,.8)'; g.shadowBlur = 24; g.shadowOffsetY = 3; g.fillText(wd[0], x, y); g.restore(); } else { g.globalAlpha = real >= wd[1] - .05 ? 1 : .72; g.fillStyle = wd[3] && real >= wd[1] - .05 ? GOLD : WHITE; g.fillText(wd[0], x, y); g.globalAlpha = 1; } x += ww + sp; } }); g.restore(); }
  // progress bar, goat walking on it
  const p = clamp(real / DURATION); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(0, 1910, W, 10); g.fillStyle = GOLD; g.fillRect(0, 1910, W * p, 10); goatIcon(g, clamp(W * p, 46, W - 46), 1884 - 7 * Math.abs(Math.sin(Math.PI * beatAt(real))));
}
