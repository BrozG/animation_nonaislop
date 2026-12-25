import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mat, canvas, tex, softDot, sign } from '../utils/textures.js';
import { TAU, sin, cos, noise1, PI } from '../utils/math.js';
export const box = (w, h, d, m, r = .04) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w * .49, h * .49, d * .49)), m); o.castShadow = o.receiveShadow = true; return o; };
export const mesh = (g, m, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; };
export const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };
export const add = (g, ...o) => { g.add(...o); return g; };
export function blob(r = .6, k = .55) { const o = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 1.1), new THREE.MeshBasicMaterial({ map: softDot(), color: '#08040a', transparent: true, opacity: k, depthWrite: false })); o.rotation.x = -PI / 2; o.position.y = .012; o.renderOrder = 1; o.userData.noClay = true; return o; }
export function heartShape(s = 1) { const h = new THREE.Shape(); h.moveTo(0, -.9 * s); h.bezierCurveTo(-.35 * s, -.55 * s, -1 * s, -.15 * s, -1 * s, .35 * s); h.bezierCurveTo(-1 * s, .78 * s, -.68 * s, .95 * s, -.48 * s, .95 * s); h.bezierCurveTo(-.22 * s, .95 * s, -.06 * s, .78 * s, 0, .56 * s); h.bezierCurveTo(.06 * s, .78 * s, .22 * s, .95 * s, .48 * s, .95 * s); h.bezierCurveTo(.68 * s, .95 * s, 1 * s, .78 * s, 1 * s, .35 * s); h.bezierCurveTo(1 * s, -.15 * s, .35 * s, -.55 * s, 0, -.9 * s); return h; }
// the glowing heart: brightest where it faces you, falling to deep colour at the bevel, so it keeps its shape while it lights the room
export const heartGlow = () => new THREE.ShaderMaterial({ uniforms: { uI: { value: 1 } }, vertexShader: 'varying vec3 vN, vV; void main(){ vec4 p = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix*p; }', fragmentShader: 'uniform float uI; varying vec3 vN, vV; void main(){ vec3 n = normalize(vN), v = normalize(vV); float d = clamp(dot(n, v), 0., 1.); float s = pow(clamp(dot(reflect(-v, n), normalize(vec3(-.55,.65,.6))), 0., 1.), 26.); gl_FragColor = vec4(vec3((.10 + .62*pow(d, 2.2))*uI + s*.8), 1.); }' });
export const extrude = (shape, depth, bevel, seg = 5) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: seg, curveSegments: 24 }); g.translate(0, 0, -depth / 2); return g; };

// hanging cloth that waves from its top edge; cloth.wave(t, amount)
export function cloth(w, h, material, nx = 16, ny = 14) {
  const g = new THREE.PlaneGeometry(w, h, nx, ny); g.translate(0, -h / 2, 0); const rest = g.attributes.position.array.slice(), o = mesh(g, material);
  o.wave = (t, k = 1, seed = 0) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = rest[i * 3], y = rest[i * 3 + 1], d = -y / h; p.setXYZ(i, x + sin(t * 1.7 + y * 2 + seed) * .03 * d * k, y + d * d * .03 * k * sin(t * 2.3 + x * 2), (sin(x * 3.1 + t * 2.1 + seed) * .07 + sin(y * 4 - t * 2.9 + x * 1.7) * .045) * (d * k + .12)); } p.needsUpdate = true; g.computeVertexNormals(); return o; };
  return o;
}
// ribbon streaming along +x from its left edge
export function ribbon(len, w, material) {
  const g = new THREE.PlaneGeometry(len, w, 26, 3); g.translate(len / 2, 0, 0); const rest = g.attributes.position.array.slice(), o = mesh(g, material);
  o.wave = (t, k = 1) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = rest[i * 3], y = rest[i * 3 + 1], q = x / len; p.setXYZ(i, x, y * (1 - q * .35) + sin(t * 9 - x * 5) * .13 * q * k, sin(t * 7 - x * 4 + y * 3) * .16 * q * k); } p.needsUpdate = true; g.computeVertexNormals(); return o; }; return o;
}
const FLAG = ['#2f62c4', '#f7f0e2', '#d8322e', '#2b8f4e', '#f3bd2b'];
export function prayerFlags(a, b, n = 18, sag = .7, size = .3) {
  const g = new THREE.Group(), A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), dir = B.clone().sub(A), im = new THREE.InstancedMesh(new THREE.PlaneGeometry(size, size * 1.1, 4, 3).translate(0, -size * .55, 0), new THREE.MeshStandardMaterial({ roughness: .9, side: THREE.DoubleSide }), n);
  const pt = k => A.clone().lerp(B, k).add(new THREE.Vector3(0, -sag * 4 * k * (1 - k), 0)), yaw = Math.atan2(-dir.z, dir.x), M = new THREE.Object3D();
  for (let i = 0; i < n; i++) im.setColorAt(i, new THREE.Color(FLAG[i % 5])); im.castShadow = true; im.frustumCulled = false;
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 12 }, (_, i) => pt(i / 11))), 24, .008, 5), new THREE.MeshStandardMaterial({ color: '#d8c8b0' })), im);
  g.wave = (t, k = 1) => { for (let i = 0; i < n; i++) { M.position.copy(pt((i + .5) / n)); M.rotation.set((.35 + .3 * sin(t * 3.4 + i * .8) + .15 * noise1(t * 2 + i, 3)) * k, yaw, .08 * sin(t * 2.6 + i)); M.updateMatrix(); im.setMatrixAt(i, M.matrix); } im.instanceMatrix.needsUpdate = true; }; return g;
}
export function signpost() {
  const wood = mat('#7a4a2c', { rough: .8, coat: .08 }), g = new THREE.Group(), pole = mesh(new THREE.CylinderGeometry(.055, .07, 2.75, 14), wood); pole.position.y = 1.37; g.add(pole, at(box(.2, .12, .2, wood, .03), 0, 2.78, 0));
  const arm = (text, bg, y, dir) => {
    const w = 1.12, h = .33, s = new THREE.Shape(); s.moveTo(-.1, -h / 2); s.lineTo(w - .2, -h / 2); s.lineTo(w, 0); s.lineTo(w - .2, h / 2); s.lineTo(-.1, h / 2); s.closePath();
    const piv = new THREE.Group(), side = mat(bg, { rough: .55, coat: .4 }), body = mesh(extrude(s, .035, .014, 3), side); body.position.z = .085; piv.add(body);
    for (const f of [1, -1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(.86, h * .84), new THREE.MeshStandardMaterial({ map: sign(text, bg, '#fff0d2', 620, 200, 120, false), roughness: 1, envMapIntensity: .4 })); p.position.set(.36, 0, .085 + f * .034); if (f < 0) p.rotation.y = PI; piv.add(p); }
    piv.position.y = y; piv.rotation.y = dir; g.add(piv); return piv;
  };
  g.arms = [arm('DANDA', '#1f6f5c', 2.45, 0), arm('MUTU', '#c8283f', 2.02, PI), arm('GHAR', '#274a86', 1.6, .5)]; return g;
}
export function jeep() {
  const g = new THREE.Group(), body = mat('#e9e2d2', { rough: .35, coat: .9, coatRough: .12, bump: .15 }), green = mat('#1c6b57', { rough: .35, coat: .9, coatRough: .12, bump: .15 }), dark = mat('#17151c', { rough: .7 }), steel = mat('#8d939c', { rough: .4, metal: .8, brushed: true }), glass = new THREE.MeshStandardMaterial({ color: '#a6a6a6', roughness: .55 });
  g.add(at(box(1.8, .62, 3.6, body, .1), 0, .82, 0), at(box(1.82, .16, 3.62, green, .05), 0, .95, 0), at(box(1.62, .72, 2.4, body, .13), 0, 1.45, .28), at(box(1.3, .44, .04, glass, .05), 0, 1.5, 1.48), at(box(.04, .4, 1.9, glass, .03), .81, 1.5, .3), at(box(.04, .4, 1.9, glass, .03), -.81, 1.5, .3), at(box(1.84, .14, .18, dark, .05), 0, .52, 1.82));
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.36, .29), new THREE.MeshStandardMaterial({ map: sign('PHERI BHETAULA', '#c8283f', '#ffe3a0', 900, 200, 96), roughness: .6 })); at(plate, 0, .99, 1.835); g.add(plate);
  for (const x of [-.76, .76]) { const l = box(.16, .3, .06, new THREE.MeshStandardMaterial({ color: '#4a4a4a', roughness: .25 }), .03); g.add(at(l, x, .98, 1.81)); }
  g.wheels = [[-.8, -1.15], [.8, -1.15], [-.8, 1.15], [.8, 1.15]].map(([x, z]) => { const w = new THREE.Group(), t = mesh(new THREE.TorusGeometry(.3, .13, 12, 28), dark), h = mesh(new THREE.CylinderGeometry(.18, .18, .16, 16), steel); h.rotation.x = PI / 2; w.add(t, h); w.rotation.y = PI / 2; at(w, x, .42, z, PI / 2); g.add(w); return w; });
  const rack = steel; for (const x of [-.7, .7]) g.add(at(box(.04, .05, 2.2, rack, .02), x, 1.95, .28)); for (const z of [-.7, 0, .7, 1.3]) g.add(at(box(1.44, .04, .04, rack, .02), 0, 1.93, z));
  g.add(at(box(.7, .34, .5, mat('#b5452f', { rough: .7 }), .08), -.3, 2.12, .9, .1), at(box(.55, .28, .7, mat('#3a6ea5', { rough: .7 }), .1), .38, 2.09, .7, -.15), at(box(.5, .4, .42, mat('#d9a441', { rough: .8 }), .12), .1, 2.15, .1, .3));
  // two heads in the back window: her braid, his topi
  const c = canvas(520, 180), x = c.getContext('2d'); x.fillStyle = '#2a0d14'; for (const [cx, girl] of [[180, 1], [345, 0]]) { x.beginPath(); x.ellipse(cx, 92, 34, 42, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(cx, 190, 74, 60, 0, 0, TAU); x.fill(); if (girl) { x.lineWidth = 20; x.lineCap = 'round'; x.strokeStyle = '#2a0d14'; x.beginPath(); x.moveTo(cx - 4, 66); x.quadraticCurveTo(cx - 14, 120, cx + 4, 178); x.stroke(); } else { x.beginPath(); x.moveTo(cx - 36, 72); x.lineTo(cx - 28, 34); x.lineTo(cx + 26, 22); x.lineTo(cx + 36, 72); x.fill(); } }
  const pair = new THREE.Mesh(new THREE.PlaneGeometry(1.24, .43), new THREE.MeshBasicMaterial({ map: tex(c), transparent: true })); at(pair, 0, 1.5, 1.505); g.add(pair); g.pair = pair;
  g.shawl = ribbon(1.5, .34, new THREE.MeshStandardMaterial({ color: '#d81f3c', roughness: .8, side: THREE.DoubleSide })); at(g.shawl, .86, 1.42, 1.1, -.9); g.add(g.shawl); return g;
}
// her: only ever a shadow on a backlit sheet, scrubbing the topi (or standing, dancing)
export class ShadowSheet {
  constructor(w = 2.3, h = 1.8) {
    this.c = canvas(920, 720); this.t = tex(this.c); this.w = w; this.h = h;
    this.m = new THREE.MeshStandardMaterial({ color: '#000', emissive: '#ffffff', emissiveMap: this.t, emissiveIntensity: 1, roughness: 1, side: THREE.DoubleSide }); this.o = cloth(w, h, this.m, 22, 18);
  }
  draw(t, mode = 'wash', glow = 1, alpha = 1) {
    const g = this.c.getContext('2d'), W = 920, H = 720; g.globalAlpha = 1; g.filter = 'none'; const q = g.createRadialGradient(470, 380, 60, 470, 380, 620); q.addColorStop(0, '#f4f4f4'); q.addColorStop(.5, '#b4b4b4'); q.addColorStop(1, '#5c5c5c'); g.fillStyle = q; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(120,40,20,.16)'; g.lineWidth = 3; for (const x of [230, 460, 690]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); }
    if (alpha > 0) {
      g.globalAlpha = alpha; g.filter = 'blur(2.5px)'; g.fillStyle = g.strokeStyle = '#0c0c0c'; g.lineCap = g.lineJoin = 'round'; const s = sin(t * TAU * 2.06), f = p => { g.beginPath(); p(); g.fill(); }, line = (w, ...p) => { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); };
      const headF = (x, y, r = 1) => { g.save(); g.translate(x, y); g.rotate(r); f(() => { g.moveTo(-40, -8); g.bezierCurveTo(-46, -62, 34, -70, 42, -22); g.lineTo(46, -10); g.lineTo(61, 10); g.lineTo(47, 17); g.lineTo(50, 27); g.lineTo(43, 33); g.lineTo(44, 45); g.bezierCurveTo(34, 60, 10, 54, 4, 46); g.lineTo(-22, 50); g.closePath(); }); f(() => g.arc(-44, -16, 25, 0, TAU)); g.restore(); };
      if (mode === 'wash') {
        const b = s * 7;
        f(() => { g.moveTo(205, 640); g.bezierCurveTo(200, 540, 250, 470, 330, 470); g.bezierCurveTo(420, 490, 470, 560, 500, 640); g.closePath(); });      // skirt over folded knees
        f(() => { g.moveTo(258, 520); g.bezierCurveTo(262, 430, 310, 340, 372 + b, 306); g.bezierCurveTo(420 + b, 300, 446 + b, 330, 436 + b, 372); g.bezierCurveTo(420, 430, 400, 480, 392, 530); g.closePath(); });
        line(30, 402 + b, 330, 412 + b, 300, 420 + b, 280); headF(432 + b, 232, .2 + s * .03);
        line(19, 384 + b, 238, 318 + b, 292, 306 + s * 9, 400); line(13, 306 + s * 9, 400, 300 + s * 12, 440, 290 + s * 14, 474); f(() => g.arc(289 + s * 14, 484, 13, 0, TAU));
        const hx = 598 + s * 26, hy = 486 - s * 9; line(27, 418 + b, 350, 452, 452, 520, 470); line(23, 520, 470, 560, 478, hx, hy); line(23, 430 + b, 356, 486, 440, 612 - s * 24, 480 + s * 8);
        f(() => { g.moveTo(hx - 34, hy + 10); g.lineTo(hx - 24, hy - 40); g.lineTo(hx + 36, hy - 54); g.lineTo(hx + 50, hy + 8); g.closePath(); });
        f(() => { g.moveTo(498, 500); g.lineTo(770, 500); g.lineTo(728, 640); g.lineTo(540, 640); g.closePath(); }); f(() => g.ellipse(634, 500, 140, 12, 0, 0, TAU));
        for (let i = 0; i < 7; i++) { const k = (t * .55 + i * .143) % 1; f(() => g.arc(560 + i * 27 + sin(t * 2 + i) * 14, 482 - k * 190, (4 + i % 3 * 4) * (1 - k * .5), 0, TAU)); }
      } else {
        const x = 460 + s * 12;
        f(() => { g.moveTo(330, 700); g.bezierCurveTo(360, 590, 410, 520, x - 34, 440); g.lineTo(x + 36, 440); g.bezierCurveTo(520, 530, 570, 600, 600, 700); g.closePath(); });
        f(() => { g.moveTo(x - 38, 450); g.bezierCurveTo(x - 60, 380, x - 62, 330, x - 40, 300); g.lineTo(x + 42, 300); g.bezierCurveTo(x + 62, 330, x + 54, 390, x + 40, 450); g.closePath(); });
        line(28, x, 310, x + 2, 280, x + 4, 262); headF(x + 8, 214, s * .06); line(18, x - 34, 214, x - 76, 280, x - 62 - s * 16, 400); f(() => g.arc(x - 62 - s * 18, 412, 14, 0, TAU));
        for (const m of [-1, 1]) { const hx = x + m * (118 + s * m * 14), hy = 178 - s * m * 22; line(23, x + m * 44, 318, x + m * 150, 330, x + m * 146, 262); line(17, x + m * 146, 262, x + m * 140, 214, hx, hy); if (m < 0) for (const k of [-.5, -.1, .3, .7]) line(7, hx, hy, hx + sin(k) * 16, hy - 20, hx + sin(k + s * .3) * 34, hy - cos(k) * 36); }
        f(() => { const tx = x + 118 + s * 14, ty = 172 - s * 22; g.moveTo(tx - 46, ty + 14); g.lineTo(tx - 36, ty - 36); g.lineTo(tx + 32, ty - 56); g.lineTo(tx + 44, ty + 10); g.closePath(); });
      }
    }
    g.globalAlpha = 1; g.filter = 'none'; this.t.needsUpdate = true; this.m.emissiveIntensity = glow;
  }
}
