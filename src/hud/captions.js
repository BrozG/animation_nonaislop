// Bold two-colour callouts, drawn over the finished frame so grading never dulls them. Pop +7%, exit on the cut.
import * as THREE from 'three';
import { canvas, tex, FONT } from '../utils/textures.js';
import { clamp, outBack, sin, TAU, cos, on12 } from '../utils/math.js';
// ICE and HUE are both the scene's light: nearly white, and its full colour
const CREAM = 'ice', GOLD = 'hue', INK = '#030819', BLUE = 'hue', WHITE = new THREE.Color('#fff');
// Titles, signs and jokes only. x,y in 1080x1920
export const CAPTIONS = [
  { t0: 0, t1: 1.62, y: 300, lines: [['DHAKA TOPI', CREAM, 128], ['MAILO', GOLD, 236]], tag: 'ANIMATED BY GOAT STUDIO', still: true },
  { t0: 3.02, t1: 4.42, y: 270, lines: [['KATA', CREAM, 150], ['JANE?', GOLD, 190]] },
  { t0: 8.31, t1: 10.1, y: 300, lines: [['NACHUNE!', GOLD, 160]] },
  { t0: 12.63, t1: 13.56, y: 320, lines: [['TRUST', CREAM, 170], ['ME', GOLD, 230]] },
  { t0: 13.62, t1: 14.5, y: 330, lines: [['"PAKKA?"', BLUE, 150]] },
  { t0: 16.51, t1: 17.51, y: 330, lines: [['MAILO', GOLD, 210], ['BHAYO!', CREAM, 150]], ring: true },
  { t0: 24.64, t1: 25.05, y: 330, lines: [['DHO!', CREAM, 230]] }, { t0: 25.1, t1: 25.55, y: 330, lines: [['DHO!', GOLD, 270]] }, { t0: 25.59, t1: 27.03, y: 330, lines: [['DHO!', CREAM, 310]] },
  { t0: 32.32, t1: 34.25, y: 320, lines: [['NACHA!', GOLD, 220]] },
  { t0: 39.5, t1: 40.94, y: 300, lines: [['SAFA', CREAM, 160], ['BHAYO!', GOLD, 190]] },
  { t0: 44.05, t1: 46, y: 330, lines: [['FERI', CREAM, 150], ['MAILO!', GOLD, 230]] },
];
export class Captions {
  constructor() { this.c = canvas(1080, 1920); this.g = this.c.getContext('2d'); this.t = tex(this.c); this.t.generateMipmaps = false; this.key = ''; }
  draw(t, ringAt, hue) {
    const css = k => '#' + hue.clone().lerp(WHITE, k).getHexString(), ink = { ice: css(.86), hue: css(.17) }; this.ink = ink;
    const list = CAPTIONS.filter(c => t >= c.t0 && t < c.t1), key = list.length ? t + '' : ''; if (key === this.key) return list.length > 0; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 1080, 1920); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    for (const c of list) {
      let y = c.y; c.lines.forEach(([s, col, size], i) => {
        const age = t - c.t0 - i * .10, k = c.still ? 1 + .05 * Math.exp(-t * 9) : age < 0 ? 0 : .55 + .45 * outBack(age / .24, 2.4); g.font = `${size}px ${FONT}`; const w = g.measureText(s).width, f = Math.min(1, 930 / w);
        if (i) y += (c.lines[i - 1][2] + size) * .5; if (k <= 0) return;
        g.save(); g.translate(540, y); g.rotate(-.035 + (i ? .012 : 0)); g.scale(k * f, k * f); g.lineWidth = size * .13; g.strokeStyle = INK; g.fillStyle = INK; g.strokeText(s, size * .045, size * .06); g.fillText(s, size * .045, size * .06); g.strokeText(s, 0, 0); g.fillStyle = ink[col]; g.fillText(s, 0, 0); g.restore();
        if (c.tag && i === c.lines.length - 1) { g.font = `50px ${FONT}`; g.lineWidth = 14; g.strokeStyle = INK; g.strokeText(c.tag, 540, y + size * .72); g.fillStyle = ink.ice; g.fillText(c.tag, 540, y + size * .72); }
      });
      if (c.ring && ringAt) this.ring(t - c.t0, ringAt);
    }
    this.t.needsUpdate = true; return list.length > 0;
  }
  // hand-inked ring and arrow onto the topi, drawn on stroke by stroke
  ring(a, [x, y, r]) {
    const g = this.g, w = on12(a) * 9, k = clamp((a - .25) / .3), q = clamp((a - .45) / .35); g.lineCap = 'round';
    for (const [lw, col, o] of [[24, INK, 0], [13, this.ink.hue, 0]]) {
      g.strokeStyle = col; g.lineWidth = lw;
      if (k > 0) { g.beginPath(); for (let i = 0; i <= 60 * k; i++) { const p = -1.9 + i / 60 * (TAU + .35), m = 1 + sin(p * 3 + w) * .02 + i * .0007; g.lineTo(x + cos(p) * r * .98 * m, y + sin(p) * r * .86 * m); } g.stroke(); }
      if (q > 0) { const A = [800, 640], C = [1010, 720], B = [x + r * .72, y - r * .78], P = u => [0, 1].map(j => (1 - u) ** 2 * A[j] + 2 * u * (1 - u) * C[j] + u * u * B[j]); g.beginPath(); for (let i = 0; i <= 24 * q; i++) g.lineTo(...P(i / 24)); g.stroke(); if (q >= 1) { g.beginPath(); g.moveTo(B[0] + 62, B[1] - 14); g.lineTo(...B); g.lineTo(B[0] + 10, B[1] - 66); g.stroke(); } }
    }
  }
}
