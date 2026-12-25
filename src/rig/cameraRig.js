// Spline camera: Catmull-Rom through each shot's keys, banks into lateral motion, hand-held breath, kick push.
import * as THREE from 'three';
import { clamp, smooth, noise1, sin, PI } from '../utils/math.js';
const V = a => new THREE.Vector3(...a);
const cr = (a, b, c, d, k) => .5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);
function sample(keys, u) {
  let i = 0; while (i < keys.length - 2 && u > keys[i + 1].u) i++;
  const A = keys[i], B = keys[i + 1] ?? A, P = keys[i - 1] ?? A, N = keys[i + 2] ?? B; let k = B === A ? 0 : clamp((u - A.u) / (B.u - A.u)); if (keys.length === 2) k = keys[0].linear ? k : smooth(k);
  const v = n => A[n].map((_, j) => cr(P[n][j], A[n][j], B[n][j], N[n][j], k)), s = (n, d) => cr(P[n] ?? d, A[n] ?? d, B[n] ?? d, N[n] ?? d, k);
  return { p: V(v('p')), l: V(v('l')), fov: s('fov', 34), roll: s('roll', 0) };
}
export class CameraRig {
  constructor(camera) { this.camera = camera; }
  // shot.orbit = {c:[x,y,z], r, h, a0, a1, lookY} is a whip-orbit; otherwise shot.cam keys [{u,p,l,fov,roll}]
  at(shot, u) {
    if (shot.orbit) { const o = shot.orbit, e = (o.ease ?? smooth)(u), a = o.a0 + (o.a1 - o.a0) * e, r = o.r + ((o.r1 ?? o.r) - o.r) * e; return { p: new THREE.Vector3(o.c[0] + sin(a) * r, o.h + ((o.h1 ?? o.h) - o.h) * e, o.c[2] + Math.cos(a) * r), l: V([o.c[0], o.lookY, o.c[2]]), fov: o.fov ?? 34, roll: 0 }; }
    return sample(shot.cam, u);
  }
  apply(shot, u, t, audio) {
    const s = this.at(shot, clamp(u)), e = .02, a = this.at(shot, clamp(u - e)).p, b = this.at(shot, clamp(u + e)).p, dur = shot.t1 - shot.t0, c = this.camera;
    c.up.set(0, 1, 0); c.position.copy(s.p); c.lookAt(s.l);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(c.quaternion), lateral = b.sub(a).dot(right) / (2 * e * dur);     // m/s across the frame
    const bank = clamp(lateral * .028, -.13, .13), n = shot.hand ?? .012;
    c.position.x += noise1(t * 1.1, 1) * n; c.position.y += noise1(t * 1.3, 2) * n; c.rotation.z += s.roll - bank + noise1(t * .8, 3) * n * .35;
    const shake = (shot.shake ?? []).reduce((m, h) => m + (t >= h && t < h + .4 ? Math.exp(-(t - h) * 11) * sin((t - h) * 70) : 0), 0); c.position.y += shake * .06; c.rotation.z += shake * .012;
    c.fov = s.fov * (1 - audio.pulse * (shot.kick ?? .012)); c.updateProjectionMatrix(); c.updateMatrixWorld(); return s;
  }
}
