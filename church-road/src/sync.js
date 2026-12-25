// Song sync. The choreography is written in "film time"; warp() maps real time onto it so every hit lands on the song's beat grid.
import SYNC from './sync.json';
import { LINES as RAW } from './words.js';
export const PERIOD = 60 / SYNC.bpm, BEAT0 = SYNC.beat0;
export const beatAt = t => (t - BEAT0) / PERIOD;                                  // beats since the first downbeat
const lerpPins = (x, a, b) => { const p = SYNC.pins; let i = 1; while (i < p.length - 1 && x > p[i][a]) i++; const [l, r] = [p[i - 1], p[i]]; return l[b] + (r[b] - l[b]) * (x - l[a]) / (r[a] - l[a]); };
export const warp = t => lerpPins(t, 1, 0);        // real time -> film time
export const unwarp = f => lerpPins(f, 0, 1);      // film time -> real time
export const LINES = RAW.map((l, i) => l.map(([w, a, b, h]) => [w, a + SYNC.lineShift[i], b + SYNC.lineShift[i], h]));   // where the words really are now
/** 1 on every beat, decaying; downbeats hit harder */
export const pulse = t => { const b = beatAt(t); if (b < -2.01) return 0; const f = b - Math.floor(b + 1e-6), d = ((Math.floor(b + 1e-6) % 4) + 4) % 4 === 0; return Math.exp(-f * 4.2) * (d ? 1 : .6); };
