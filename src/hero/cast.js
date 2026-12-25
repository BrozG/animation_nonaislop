// Broz and Goat from by-goat-studio's approved atlas, as ink-lined billboards inside the 3D sets.
// The rig's bones are posed by hand here (IK legs, two-segment sleeves) and redrawn on twos.
import * as THREE from 'three';
import { loadAtlas, createActor } from '../../by-goat-studio/assets/rig/actors.mjs';
import { sin, cos, PI, atan2, hypot, min, clamp } from '../utils/math.js';
const W = 1200, H = 1350, K = 1.5, GY = 1300;
export const S = 0.0026;                       // metres per rig unit: Broz stands 1.8 m
let atlas;
const clean = new Map();
// The sheets were cut from white paper: peel the leftover white fringe off every sprite once.
function defringe(img, label) {
  if (clean.has(img)) return clean.get(img);
  const w = img.width, h = img.height, c = atlas.createCanvas(w, h), g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const d = g.getImageData(0, 0, w, h), a = d.data;
  for (let n = 0; n < 3; n++) {
    const kill = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = (y * w + x) * 4; if (!a[p + 3] || min(a[p], a[p + 1], a[p + 2]) < 105) continue;
      if (x && !a[p - 1] || x < w - 1 && !a[p + 7] || y && !a[p - w * 4 + 3] || y < h - 1 && !a[p + w * 4 + 3]) kill.push(p);
    }
    for (const p of kill) a[p + 3] = 0;
  }
  // some eye cells also caught the top of their printed caption: drop a thin last block below an empty gap
  if (label) { const row = Array.from({ length: h }, (_, y) => { for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 40) return 1; return 0; }); let y = h - 1; while (y > 0 && !row[y]) y--; const end = y; while (y > 0 && row[y]) y--; if (y > h * .4 && end - y < h * .16) a.fill(0, y * w * 4); }
  g.putImageData(d, 0, 0); clean.set(img, c); return c;
}
export async function loadCast(root) {
  atlas = await loadAtlas({ root });
  const raw = atlas.get; atlas.get = (...a) => defringe(raw(...a), a[1] === 'EYES');
}
const frag = `
uniform sampler2D map; uniform vec3 uKey, uAmb, uRim; uniform vec2 uRimDir; uniform float uTop, uKeySide, uFlash, uMode, uSil; varying vec2 vUv;
#include <common>
#include <fog_pars_fragment>
void main(){
  vec4 c = texture2D(map, vUv); float cov = clamp((c.a - .4) / max(fwidth(c.a), 1e-4) + .5, 0., 1.); if (cov <= 0.) discard; c.rgb /= max(c.a, .4);
  vec2 px = vec2(1./${W}., 1./${H}.);
  float s = 0.; for (int i = 1; i <= 3; i++) s += 1. - texture2D(map, vUv + uRimDir * px * float(i) * 3.6).a;
  float under = 1. - texture2D(map, vUv + vec2(0., 7.) * px).a;
  float side = smoothstep(.2, .8, uKeySide > 0. ? vUv.x : 1. - vUv.x);
  float fall = mix(mix(.16, 1.12, side), mix(.30, 1.12, smoothstep(.12, .78, vUv.y)) * mix(.62, 1.06, side), uTop);   // falls away from the one source
  vec3 lit = uAmb + uKey * fall;
  vec3 col = uMode > .5 ? vec3(.62) : max(mix(vec3(dot(c.rgb, vec3(.3,.6,.1))), c.rgb, 1.22), 0.);
  col = col * lit + uRim * (s / 3.) * .85 * (.35 + dot(col, vec3(.33))) + uKey * under * .04;
  col = mix(col, uAmb * .10, uSil);
  col += uFlash * col;
  gl_FragColor = vec4(col, cov);
  #include <fog_fragment>
}`;
export class Hero {
  constructor(id, { theme = {} } = {}) {
    this.id = id; this.goat = id === 'goat'; this.L = this.goat ? 66 : 132; this.sole = this.goat ? 18 : 22;
    this.actor = createActor(THREE, id, { atlas, inPlace: true, outfitTheme: theme });
    this.c = Object.assign(document.createElement('canvas'), { width: W, height: H }); this.g = this.c.getContext('2d', { willReadFrequently: false });
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4; this.t.generateMipmaps = true;
    this.u = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), map: { value: this.t }, uKey: { value: new THREE.Color(1, 1, 1) }, uAmb: { value: new THREE.Color(.3, .3, .3) }, uRim: { value: new THREE.Color(1, 1, 1) }, uRimDir: { value: new THREE.Vector2(1, .4) }, uTop: { value: 0 }, uKeySide: { value: -1 }, uFlash: { value: 0 }, uMode: { value: 0 }, uSil: { value: 0 } };
    this.material = new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, fog: true, alphaToCoverage: true, fragmentShader: frag, vertexShader: `varying vec2 vUv;\n#include <common>\n#include <fog_pars_vertex>\nvoid main(){ vUv = uv; vec4 mvPosition = modelViewMatrix * vec4(position,1.); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}` });
    const w = W / K * S, h = H / K * S, geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2 - (H - GY) / K * S, 0);
    this.mesh = new THREE.Mesh(geo, this.material); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: .5, side: THREE.DoubleSide });
    this.mirror = new THREE.Mesh(geo, this.material); this.mirror.scale.y = -1; this.mirror.visible = false;
    this.root = new THREE.Group(); this.root.add(this.mesh, this.mirror);
    this.head = new THREE.Object3D(); this.root.add(this.head);         // follows the drawn head; hats go here
    this.key = '';
  }
  /* pose: parts {EYES,MOUTH,HEAD,...}; crouch 0..1; x,y body offset; lean; head; squash; knees 'out'|'front';
     feet [[dx,up],[dx,up]]; walk seconds (uses the rig's own cycle); arms Broz [{at:[x,y],hand,rot,bend}], goat [{id,rot}] */
  pose(o = {}) {
    const key = JSON.stringify(o); if (key === this.key) return this; this.key = key;
    const { L, sole, goat, actor: a, g } = this, b = a.bones, B = goat ? { arm: [48, -86], head: -201 } : { arm: [82, -174], head: -321 };
    a.parts = { ...o.parts }; if (o.hide) a.parts.hideFace = true; a.view = o.view ?? 'threeQuarter';
    a.move(o.gait ?? 'walkCycle', 1, o.swagger ?? 1).seek(o.walk ?? 0);
    const chest = b.torso ?? b.torsoHoodie, head = b.squareHead ?? b.headGroup;
    if (o.walk === undefined) {
      const hip = L * (1.93 - (o.crouch ?? 0) * 1.1), bx = o.x ?? 0;
      b.body.position.set(bx, -(o.y ?? 0), 0); b.body.scale.set(1 + (o.squash ?? 0) * .5, 1 - (o.squash ?? 0), 1);
      b.legs.position.y = -hip - sole; chest.position.copy(b.legs.position);
      for (const [i, n] of ['leftLeg', 'rightLeg'].entries()) {
        const s = i ? 1 : -1, off = s * (goat ? 22 : 34), f = o.feet?.[i] ?? [s * (goat ? 26 : 42), 0];
        const dx = f[0] - bx - off, dy = hip - f[1], bend = Math.acos(min(1, hypot(dx, dy) / (2 * L))), k = o.knees === 'front' ? 1 : s;
        b[n].position.x = off; b[n].rotation.z = -atan2(dx, dy) - bend * k; b[n + 'Shin'].rotation.z = 2 * bend * k;
        b[n + 'Foot'].rotation.z = -b[n].rotation.z - b[n + 'Shin'].rotation.z + (f[2] ?? 0);
      }
    }
    chest.rotation.z = (o.walk !== undefined ? chest.rotation.z : 0) + (o.lean ?? 0);
    head.rotation.z = (o.walk !== undefined ? head.rotation.z : 0) + (o.head ?? 0);
    for (const n of ['ears', 'bell', 'hairSpikes', 'neckHeadphones', 'drawstrings']) if (b[n] && o.lag !== undefined) b[n].userData.lag = o.lag;
    if (o.lag !== undefined) a.lag = o.lag;
    const arms = o.arms; if (arms) { b.leftArm.scale.set(0, 0, 1); b.rightArmMic.scale.set(0, 0, 1); if (goat) a.parts.HANDS = 30; } else { b.leftArm.scale.set(1, 1, 1); b.rightArmMic.scale.set(1, 1, 1); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.translate(W / 2, GY); g.scale(K, K); g.imageSmoothingQuality = 'high';
    const inChest = fn => { g.save(); g.translate(b.body.position.x, b.body.position.y); g.scale(b.body.scale.x, b.body.scale.y); g.translate(chest.position.x, chest.position.y); g.rotate(chest.rotation.z); fn(); g.restore(); };
    // Goat's disguise for the sheet gag: a red shawl over the horns, and a braid
    const shawl = back => inChest(() => { g.translate(0, B.head); g.rotate(head.rotation.z); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#0d0b10'; g.fillStyle = back ? '#a3122c' : '#d81f3c'; g.beginPath();
      if (back) { g.moveTo(-62, -96); g.quadraticCurveTo(0, -128, 66, -96); g.bezierCurveTo(150, -10, 150, 120, 128, 250); g.lineTo(-126, 250); g.bezierCurveTo(-150, 120, -146, -10, -62, -96); }
      else { g.moveTo(-66, -88); g.quadraticCurveTo(0, -124, 70, -88); g.lineTo(78, -58); g.quadraticCurveTo(4, -92, -76, -56); g.closePath(); }
      g.closePath(); g.fill(); g.stroke(); if (!back) { g.fillStyle = '#ffc23a'; for (let i = -3; i <= 3; i++) { g.beginPath(); g.arc(i * 21, -84 + i * i * 2.6, 5, 0, PI * 2); g.fill(); } g.fillStyle = '#1b1620'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(-104 + (i % 2) * 7, 34 + i * 25, 17, 18, 0, 0, PI * 2); g.fill(); g.stroke(); } g.fillStyle = '#d81f3c'; g.beginPath(); g.arc(-102, 188, 15, 0, PI * 2); g.fill(); g.stroke(); } });
    if (o.shawl) shawl(true);
    if (arms) inChest(() => arms.forEach((q, i) => q && q.behind && this.arm(q, i ? 1 : -1, B.arm)));
    a.draw(g);
    if (arms) inChest(() => arms.forEach((q, i) => q && !q.behind && this.arm(q, i ? 1 : -1, B.arm)));
    if (o.shawl) shawl(false);
    // head anchor for hats, in metres on the billboard
    const r = chest.rotation.z, hx = -sin(r) * B.head + chest.position.x, hy = cos(r) * B.head + chest.position.y, q = r + head.rotation.z;
    this.head.position.set((b.body.position.x + hx * b.body.scale.x) * S, -(b.body.position.y + hy * b.body.scale.y) * S, 0); this.head.rotation.z = -q;
    this.t.needsUpdate = true; return this;
  }
  arm(q, s, [ax, ay]) {
    const g = this.g;
    if (this.goat) {                          // whole drawn arms, pinned at the shoulder tuft
      const id = q.id ?? 4, img = atlas.get('goat', 'ARMS', id), P = { 4: [.62, .08, 135], 5: [.3, .12, 118], 6: [.72, .1, 118], 7: [.25, .2, 105], 8: [.3, .25, 118], 9: [.12, .72, 92], 11: [.2, .5, 130], 12: [.15, .78, 135], 13: [.12, .55, 118], 15: [.12, .85, 142] }[id];
      const h = P[2], w = h * img.width / img.height; g.save(); g.translate(s * ax, ay); g.scale(s, 1); g.rotate(q.rot ?? 0); g.drawImage(img, -w * P[0], -h * P[1], w, h); g.restore(); return;
    }
    // Broz: shoulder -> elbow -> hand, sleeve cut from the frontal hoodie sheet
    const x0 = s * (ax - 8), y0 = ay + 14, U = 88, F = 80, tx = q.at[0] - x0, ty = q.at[1] - y0, d = clamp(hypot(tx, ty), 20, U + F - 1), k = hypot(tx, ty) || 1;
    const dir = atan2(ty, tx), A0 = Math.acos((U * U + d * d - F * F) / (2 * U * d)), fall = m => s * cos(dir + A0 * m) * .6 + sin(dir + A0 * m) * .8, A = A0 * (q.bend ?? (fall(1) > fall(-1) ? 1 : -1)), ex = x0 + cos(dir + A) * U, ey = y0 + sin(dir + A) * U, hx = x0 + tx / k * d, hy = y0 + ty / k * d;
    const shirt = atlas.get('broz', 'CHEST', 1, this.actor.outfitTheme), sw = shirt.width, sh = shirt.height;
    const seg = (x, y, X, Y, r0, r1, v0, v1) => {
      const l = hypot(X - x, Y - y), path = () => { g.beginPath(); g.arc(0, 0, r0, PI, 0); g.lineTo(r1, l); g.arc(0, l, r1, 0, PI); g.closePath(); };
      g.save(); g.translate(x, y); g.rotate(atan2(Y - y, X - x) - PI / 2); path(); g.lineWidth = 9; g.strokeStyle = '#0d0b10'; g.lineJoin = 'round'; g.stroke(); g.clip();
      g.scale(s > 0 ? -1 : 1, 1); g.drawImage(shirt, sw * .02, sh * v0, sw * .2, sh * (v1 - v0), -r0 - 3, -r0 - 2, r0 * 2 + 6, l + r0 + r1 + 4); g.restore();
    };
    seg(x0, y0, ex, ey, 34, 29, .30, .62); seg(ex, ey, hx, hy, 29, 23, .50, .84);
    const id = q.hand ?? 11, img = atlas.get('broz', 'HANDS', id), big = [1, 2, 28].includes(id), h = big ? 128 : [10, 22, 25].includes(id) ? 92 : 86, w = h * img.width / img.height, down = [16, 40, 8].includes(id);
    g.save(); g.translate(hx, hy); g.rotate(q.rot ?? (atan2(hy - ey, hx - ex) + PI / 2 + (down ? PI : 0))); if (q.flip) g.scale(-1, 1); g.drawImage(img, -w / 2, down ? -h * .12 : -h * .86, w, h); g.restore();
  }
  // rim and shading both face the source, wherever it is relative to this billboard
  look(l, camera, at = this.root) {
    for (const k of ['uKey', 'uAmb', 'uRim']) this.u[k].value.copy(l[k]);
    const d = l.src.clone().sub(at.position).applyQuaternion(camera.quaternion.clone().invert()), side = d.x > 0 ? 1 : -1, f = this.mesh.scale.x < 0 ? -1 : 1, n = Math.hypot(d.x, d.y - 1) || 1;
    this.u.uRimDir.value.set(d.x / n * f, l.top ? 1 : clamp((d.y - 1) / n, -.8, .8)); this.u.uKeySide.value = side * f; this.u.uTop.value = l.top; this.u.uFlash.value = l.flash; this.u.uMode.value = l.clay ? 1 : 0;
  }
  place(x, y, z, { flip = false, ry = 0, rz = 0, s = 1 } = {}) { this.root.position.set(x, y, z); this.root.rotation.set(0, ry, rz); this.root.scale.setScalar(s); this.mesh.scale.x = this.mirror.scale.x = flip ? -1 : 1; this.root.visible = true; return this; }
}
