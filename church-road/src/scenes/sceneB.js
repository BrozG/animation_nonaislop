// Scene B: Christmas night on Church Road, found through the church doors.
import * as THREE from 'three';
import { npc } from '../actors/npc.js';
import { toyify, box, ball, group, glow, cv, tex, std, halo } from '../materials.js';
import * as P from './props.js';
import { hash } from '../utils/easing.js';
import { skyDome } from './sky.js';
export const B_OFF = -7.2;
export function createSceneB() {
  const root = new THREE.Group(), S = { cv, tex, cards: [] }, n = {}; n.sky = skyDome(); root.add(n.sky.mesh);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), std('#2f4a38', { kind: 'earth' })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.userData.noInk = true; ground.position.z = -12; const road = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 60), std('#8f7a6c', { kind: 'earth', film: { wet: 1 } })); road.rotation.x = -Math.PI / 2; road.position.set(0, .025, -23); road.receiveShadow = true; const vg = P.verge(-.4, -17, '#4a7450'); root.add(vg); ground.userData.mirrorHide = road.userData.mirrorHide = true; root.add(ground, road);
  const cols = ['#ffb03a', '#ff4a3a', '#5fd890', '#5fb4ff'];
  const xtree = (h, seed) => { const t = P.tree(h, seed, '#1f5a42'); for (let k = 0; k < 16; k++) { const u = k / 16, a = k * 2.4 + seed, y = h * (.27 + .6 * u), r = h * .27 * (1 - u * .86); const b = new THREE.Mesh(new THREE.SphereGeometry(.038, 14, 10), glow(cols[k % 4], 2.6)); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); b.userData.noInk = true; t.add(b); } const s = new THREE.Mesh(new THREE.OctahedronGeometry(.13), glow('#ffe08a', 2.2)); s.position.y = h * 1.02; s.userData.noInk = true; t.add(s); return t; };
  const put = (o, x, z, ry = 0) => { o.position.set(x, 0, z); o.rotation.y = ry; root.add(o); return o; };
  put(xtree(3, 1), -6.2, B_OFF + 3.4); put(xtree(3.4, 4), 6.1, B_OFF + 3.6); put(xtree(2.6, 2), -5.6, B_OFF - 4); put(xtree(3, 7), 5.7, B_OFF - 4.4);
  for (let k = 0; k < 10; k++) { const s = k % 2 ? 1 : -1; put(P.house({ wall: ['#c9b08a', '#b98a7a', '#a8b09a'][k % 3], roof: ['#7a3a34', '#2f6a5a', '#3f4f7a'][k % 3], w: 2.2, lit: true }), s * (9 + hash(k) * 3.4), B_OFF + 5 - k * 2.6, -s * .9); }
  for (const z of [B_OFF + 1.6, B_OFF - 2.4, B_OFF - 6]) for (let k = 0; k <= 14; k++) { const u = k / 14, b = new THREE.Mesh(new THREE.SphereGeometry(.042, 14, 10), glow(cols[k % 4], 2.8)); b.position.set(-2.8 + 5.6 * u, 3.75 - 1.1 * Math.sin(Math.PI * u), z); b.userData.noInk = true; const hl = halo(.26, cols[k % 4], .5); hl.position.copy(b.position); root.add(b, hl); }
  for (let k = 0; k < 5; k++) for (const s of [-1, 1]) put(P.lantern(), s * 1.8, B_OFF + 5.5 - k * 2.8);
  n.sign = P.roadSign('CHURCH ROAD', 2.35); n.sign.scale.setScalar(.88); put(n.sign, 1.03, B_OFF + 2.6, Math.PI + .1);
  const who = (o, x, z) => { const p = npc(S, o); p.group.position.set(x, 0, z); p.group.userData.yaw0 = Math.PI; root.add(p.group); return p; };
  n.cast = [who({ outfit: 'bakhu', robe: '#7a2a4a', trim: '#e8c25a', hair: 'bun', gender: 'woman', height: 1.36, seed: 9 }, 1.02, B_OFF + 1.5), who({ outfit: 'daura', robe: '#cfc4a8', trim: '#c9803c', hat: 'topi', gender: 'man', height: 1.42, seed: 4 }, 1.62, B_OFF + .8),
    who({ outfit: 'uniform', robe: '#2f5a8a', trim: '#d8402f', hair: 'long', gender: 'woman', height: 1.12, seed: 33, legs: '#2f5a8a' }, -.98, B_OFF + 1.3), who({ outfit: 'uniform', robe: '#2f5a8a', trim: '#d8402f', hair: 'bun', gender: 'woman', height: 1.12, seed: 14, legs: '#2f5a8a' }, -1.55, B_OFF + .75)];
  // the same doorway seen from this side: hidden until the camera is through
  n.door = P.doorway(); n.door.rotation.y = Math.PI; n.door.visible = false; { const c = P.bigChurch(false); c.position.z = -.1; n.door.add(c); } root.add(n.door);
  const warm = new THREE.Mesh(new THREE.ShapeGeometry(n.door.userData.hole, 20), glow('#ff9a3c', 1.7)); warm.position.z = -.3; warm.userData.noInk = true; n.door.add(warm);
  toyify(root); n.cards = S.cards;
  // stencil: drawn after Scene A, only where the doorway wrote 1
  const mats = new Set(); root.traverse(o => { o.renderOrder = 20; if (o.material) [].concat(o.material).forEach(m => mats.add(m)); });
  const own = new Map(); root.traverse(o => { if (!o.material) return; const c = m => { if (!own.has(m)) { const k = m.clone(); k.onBeforeCompile = m.onBeforeCompile; k.userData = { ...m.userData }; k.customProgramCacheKey = m.customProgramCacheKey; own.set(m, k); } return own.get(m); }; o.material = Array.isArray(o.material) ? o.material.map(c) : c(o.material); });
  S.cards.forEach(c => c.face('grin'));
  n.sky.u = own.get(n.sky.mat).uniforms;
  const stencil = on => own.forEach(m => { m.stencilWrite = on; m.stencilRef = 1; m.stencilFunc = THREE.EqualStencilFunc; });
  return { root, n, stencil };
}
export function createPortal(hole) {   // mask: writes stencil 1; punch: clears depth inside it so Scene B can draw live
  const g = new THREE.ShapeGeometry(hole, 20), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp })); m.renderOrder = 10;
  const p = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);gl_FragDepth=1.;}', colorWrite: false, depthFunc: THREE.AlwaysDepth, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc })); p.renderOrder = 11;
  return new THREE.Group().add(m, p);
}
