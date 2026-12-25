// The goat mascot (Brojen's DP), built from his model sheet (goat_sheet.png): cube head, block body, brown curled horns,
// floppy ears with pink insides, black bar eyes, a Y nose, a beard tuft, stubby limbs with brown hooves. No mouth that talks.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const CREAM = 0xefe1cc, HOOF = 0x5a3a28, HORN = 0x7a5236, PINK = 0xf0a6a2, INK = 0x15110f;
const mat = (c, r = .72, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
const M = { cream: mat(CREAM, .78), hoof: mat(HOOF, .6), horn: mat(HORN, .55), pink: mat(PINK, .8), ink: mat(INK, .35), gold: mat(0xd9b25a, .25, { metalness: .9 }), lens: mat(0x2a2012, .04, { metalness: .85 }) };
const rbox = (w, h, d, r, m) => { const g = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m); g.castShadow = g.receiveShadow = true; return g; };

function plaidTex() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#8a2c2a'; x.fillRect(0, 0, 128, 128);
  x.fillStyle = 'rgba(30,50,40,.65)'; for (let i = 0; i < 128; i += 32) { x.fillRect(i, 0, 12, 128); x.fillRect(0, i, 128, 12); }
  x.fillStyle = 'rgba(230,200,120,.6)'; for (let i = 16; i < 128; i += 32) { x.fillRect(i, 0, 2, 128); x.fillRect(0, i, 128, 2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1); t.colorSpace = THREE.SRGBColorSpace; return t;
}

// units: metres; origin = seat contact (bottom of body), facing -z (forward)
export function makeGoat(o = {}) {
  const G = new THREE.Group(), s = o.scale || 1;
  const body = rbox(.36, .40, .30, .05, M.cream); body.position.set(0, .2, 0); G.add(body);
  const headPivot = new THREE.Group(); headPivot.position.set(0, .40, -.02); G.add(headPivot);
  const head = rbox(.46, .40, .40, .07, M.cream); head.position.set(0, .2, -.04); headPivot.add(head);
  // eyes (bars) on the front face (-z)
  const eyes = [-1, 1].map(sx => { const e = new THREE.Mesh(new THREE.BoxGeometry(.05, .11, .012), M.ink); e.position.set(sx * .105, .24, -.245); headPivot.add(e); return e; });
  // Y nose
  const ny = .135, nz = -.246;
  const seg = (x0, y0, x1, y1) => { const L = Math.hypot(x1 - x0, y1 - y0), m = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, L, 6), M.ink); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, nz); m.rotation.z = Math.atan2(x1 - x0, y1 - y0) * -1; headPivot.add(m); };
  seg(0, ny, 0, ny - .04); seg(0, ny, -.028, ny + .026); seg(0, ny, .028, ny + .026);
  // beard tuft
  const beard = new THREE.Mesh(new THREE.ConeGeometry(.06, .13, 7), M.cream); beard.rotation.x = Math.PI; beard.position.set(0, -.01, -.2); beard.castShadow = true; headPivot.add(beard);
  // horns: curled tubes going up and back
  for (const sx of [-1, 1]) {
    const pts = [[0, 0, 0], [sx * .012, .075, .015], [sx * .03, .125, .07], [sx * .05, .125, .14], [sx * .062, .085, .19]].map(p => new THREE.Vector3(...p));
    const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .034, 10, false), M.horn); tube.castShadow = true;
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.034, 10, 8), M.horn); cap.position.copy(pts[4]); tube.add(cap);
    tube.position.set(sx * .12, .38, -.1); headPivot.add(tube);
  }
  // ears: floppy, pink inside
  const ears = [-1, 1].map(sx => { const g = new THREE.Group(); g.position.set(sx * .23, .29, -.03);
    const e = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), M.cream); e.scale.set(.13, .04, .085); e.position.x = sx * .11; e.castShadow = true; g.add(e);
    const p = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), M.pink); p.scale.set(.095, .02, .06); p.position.set(sx * .115, -.012, -.035); p.rotation.x = .9; g.add(p);
    g.rotation.z = -sx * .85; g.rotation.y = sx * .35; headPivot.add(g); return g; });
  // gold aviators pushed up on the head
  const shades = new THREE.Group(); shades.position.set(0, .41, -.16); shades.rotation.x = -.5;
  for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(.062, .008, 6, 24), M.gold); r.position.x = sx * .1; r.scale.y = .82; shades.add(r);
    const l = new THREE.Mesh(new THREE.CircleGeometry(.06, 24), M.lens); l.position.set(sx * .1, 0, -.002); l.scale.y = .82; l.rotation.y = Math.PI; shades.add(l); }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(.08, .008, .008), M.gold); bridge.position.y = .02; shades.add(bridge);
  if (o.shades !== false) headPivot.add(shades);
  // plaid bathrobe collar
  if (o.collar !== false) { const col = new THREE.Mesh(new THREE.TorusGeometry(.17, .045, 10, 28), mat(0xffffff, .9, { map: plaidTex() })); col.rotation.x = Math.PI / 2; col.scale.set(1.1, .85, 1); col.position.set(0, .38, 0); col.castShadow = true; G.add(col); }
  // arms: pivot at the shoulder
  const arms = [-1, 1].map(sx => { const p = new THREE.Group(); p.position.set(sx * .2, .34, -.02);
    const a = rbox(.1, .22, .1, .03, M.cream); a.position.y = -.1; p.add(a); const h = rbox(.1, .06, .1, .025, M.hoof); h.position.y = -.22; p.add(h); G.add(p); return p; });
  // legs
  const legs = [[-.1, 0], [.1, 0]].map(([lx, lz]) => { const p = new THREE.Group(); p.position.set(lx, .02, lz);
    const l = rbox(.1, .14, .1, .03, M.cream); l.position.y = -.07; p.add(l); const h = rbox(.1, .05, .1, .02, M.hoof); h.position.y = -.15; p.add(h); G.add(p); return p; });
  const tail = new THREE.Mesh(new THREE.ConeGeometry(.04, .1, 6), M.cream); tail.position.set(0, .3, .17); tail.rotation.x = -1; G.add(tail);
  G.scale.setScalar(s);
  // pose control
  G.userData.headPivot = headPivot; G.userData.legs = legs; G.userData.shades = shades;
  G.userData.headWorld = (v = new THREE.Vector3()) => headPivot.localToWorld(v.set(0, .2, -.04));   // head centre, world space (focus target)
  G.userData.pose = ({ armL = [0, 0], armR = [0, 0], head = [0, 0, 0], eye = 'open', earFlop = 0, t = 0, shadesDown = 0 } = {}) => {
    const u = shadesDown; shades.position.set(0, .41 + (.24 - .41) * u, -.16 + (-.258 + .16) * u); shades.rotation.x = -.5 * (1 - u);
    arms[0].rotation.set(armL[0], 0, armL[1]); arms[1].rotation.set(armR[0], 0, armR[1]);
    headPivot.rotation.set(head[0], head[1], head[2]);
    const ey = eye === 'blink' ? .08 : eye === 'squint' ? .35 : 1; eyes.forEach(e => e.scale.y = ey);
    ears.forEach((e, i) => e.rotation.z = -(i ? 1 : -1) * (.85 + earFlop + Math.sin(t * 11 + i) * .04));
  };
  G.userData.pose();
  return G;
}
