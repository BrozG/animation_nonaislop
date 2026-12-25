// Inside her heart: ribbed crimson chamber, a candy-glass heart on a plinth nobody should touch.
import * as THREE from 'three';
import { mat, sign, microGrain } from '../utils/textures.js';
import { PI } from '../utils/math.js';
import { box, mesh, at, blob, heartShape, extrude, heartGlow } from './props.js';
import { lightCone } from '../lookdev/lightingRig.js';
export function buildMutu() {
  const G = new THREE.Group(), out = { group: G, ribs: [] };
  const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 64).rotateX(-PI / 2), new THREE.MeshPhysicalMaterial({ color: '#4c4c4c', roughness: .3, clearcoat: .8, clearcoatRoughness: .2, bumpMap: microGrain(), bumpScale: .3 })); floor.receiveShadow = true; G.add(floor);
  for (let i = 0; i < 8; i++) { const m = mat(i % 2 ? '#a8a8a8' : '#6e6e6e', { rough: .38, coat: .7, emissive: 0, glow: 0 }), t = new THREE.Mesh(extrudeRing(), m); t.position.set(0, 2.05, -1.6 - i * 1.45); t.receiveShadow = true; G.add(t); out.ribs.push(t); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ color: '#1c1c1c', fog: false })); back.position.set(0, 4, -15); back.userData.noClay = true; G.add(back); out.back = back;
  const cream = mat('#a9a9a9', { rough: .5, coat: .4 }); out.plinth = new THREE.Group(); out.plinth.add(at(box(.95, .14, .8, cream, .05), 0, .07, 0), at(box(.72, .72, .6, cream, .05), 0, .5, 0), at(box(.9, .1, .76, cream, .04), 0, .9, 0));
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(.6, .19), new THREE.MeshStandardMaterial({ map: sign('NACHUNE!', '#1b1a22', '#ffc23a', 640, 200, 110), roughness: .5 })); at(pl, 0, .52, .306); out.plinth.add(pl); out.plinth.scale.set(.82, 1, .82); G.add(out.plinth);
  out.heartMat = heartGlow();
  out.heart = new THREE.Group(); const h = mesh(extrude(heartShape(.27), .10, .10, 10), out.heartMat); h.position.y = .38; out.heart.add(h); G.add(out.heart);
  out.cones = [[-2.6, 6, 1, .35], [2.6, 6, 0, -.35]].map(([x, y, z, rz]) => { const c = lightCone('#ffffff', 7, 1.7, 0); c.position.set(x, y, z); c.rotation.z = rz; G.add(c); return c; });
  return out;
}
let ringGeo; function extrudeRing() { if (ringGeo) return ringGeo; const s = heartShape(2.75), hole = heartShape(2.1); s.holes.push(new THREE.Path(hole.getPoints(40))); return ringGeo = extrude(s, .7, .03, 2); }
