// Shots with slow drift, whip transitions, spline rush, orbit, FOV punch, trauma shake. Pure functions of time.
import * as THREE from 'three';
import { mix, span, easeInOutExpo, easeInOutSine, easeInOutQuint, dampedTraumaShake } from '../utils/easing.js';
const L = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
/** shots: [{ t0, tr, a:[px,py,pz,lx,ly,lz,fov], b, end, ease }] in world space */
export function evalShots(shots, t) {
  let i = shots.length - 1; while (i > 0 && t < shots[i].t0) i--;
  const at = (s, end) => L(s.a, s.b, easeInOutSine(span(t, s.t0, end))), endOf = k => shots[k + 1] ? shots[k + 1].t0 + shots[k + 1].tr : shots[k].end;
  const cur = at(shots[i], endOf(i)); const s = shots[i]; if (i === 0 || !s.tr || t >= s.t0 + s.tr) return cur;
  return L(at(shots[i - 1], endOf(i - 1)), cur, easeInOutQuint(span(t, s.t0, s.t0 + s.tr)));
}
export class Rush {   // CatmullRom path with a steep speed ramp
  constructor(pts) { this.c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .4); }
  ramp(u) { const k = span(u, .2, 1); return .05 * easeInOutSine(u / .2) + .95 * (easeInOutQuint(k) * .75 + easeInOutSine(k) * .25); }
  at(u) { return this.c.getPointAt(Math.min(1, Math.max(0, u))); }
}
/** aggressive orbit progress: slow, violent middle, soft landing */
export const whip = u => u <= 0 ? 0 : u >= 1 ? 1 : easeInOutExpo(u) * .7 + easeInOutSine(u) * .3;
export function applyShake(cam, hits, t) { for (const [h, k, d = 7] of hits) { if (t < h || t > h + 1.2) continue; const s = dampedTraumaShake(t - h, d); cam.position.x += s[0] * .12 * k; cam.position.y += s[1] * .14 * k; cam.rotation.z += s[2] * .025 * k; } }
