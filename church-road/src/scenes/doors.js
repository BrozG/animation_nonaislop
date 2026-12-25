// Connected doors: every hop goes through an opening, and the opening shows the next place live, with its own light and sky.
import * as THREE from 'three';
import { box, cyl, ball, group, mesh, std, glow, sign, halo, cv, tex, soft } from '../materials.js';
import { npc } from '../actors/npc.js';
import { hash } from '../utils/easing.js';

export const NEXT = { tNext: { value: null }, uFlat: { value: 0 }, uRes: { value: new THREE.Vector2(1080, 1920) } };   // the next place, drawn first from the same camera
const seeThrough = () => new THREE.ShaderMaterial({ uniforms: NEXT, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform sampler2D tNext; uniform float uFlat; uniform vec2 uRes; void main(){ gl_FragColor=mix(texture2D(tNext,gl_FragCoord.xy/uRes),vec4(.95,.72,.42,1.),uFlat); }' });
const rect = (w, h, y = 0) => { const s = new THREE.Shape(); s.moveTo(-w / 2, y); s.lineTo(w / 2, y); s.lineTo(w / 2, y + h); s.lineTo(-w / 2, y + h); return s; };
export const arch = (w, h) => { const s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(-w, h); s.absarc(0, h, w, Math.PI, 0, true); s.lineTo(w, 0); return s; };
const slab = (shape, d, c, z = 0) => { const m = mesh(new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: 24 }), typeof c === 'string' ? std(c) : c); m.position.z = z; return m; };

export const seeThrough_ = shape => { const v = new THREE.Mesh(new THREE.ShapeGeometry(shape, 24), seeThrough()); v.position.z = -.02; v.visible = false; v.userData.noInk = true; return v; };
/** Adds the live opening to g. leaves swing toward the camera. */
function finish(g, holeShape, leaves, mid) { const v = seeThrough_(holeShape); g.add(v, ...leaves); g.userData = { ...g.userData, view: v, leaves, mid }; return g; }
/** plain double door, w x h, in a frame */
export function doubleDoor({ w = 2, h = 2.8, c = '#7a3a20', frame = '#5a3020', metal = '#e8b23c', bars = 3, panel } = {}) {
  const g = new THREE.Group(); for (const s of [-1, 1]) g.add(box(.2, h + .2, .34, frame, s * (w / 2 + .1), (h + .2) / 2, 0, .03)); g.add(box(w + .62, .24, .42, frame, 0, h + .12, 0, .03));
  const leaves = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * w / 2, 0, .02); p.add(box(w / 2 - .015, h, .09, c, -s * w / 4, h / 2, .04, .02)); for (let i = 0; i < bars; i++) p.add(box(w / 2 - .16, panel ? (h - .5) / bars - .14 : .08, .05, panel || metal, -s * w / 4, .3 + (i + .5) * (h - .5) / bars, .09, .015)); p.add(ball(.06, metal, -s * (w / 2 - .14), h * .45, .15)); return p; });
  return finish(g, rect(w, h), leaves, h * .5);
}
/** a framed picture that splits down the middle and opens */
export function pictureDoor(t, w, h, y0, { label, frame = '#6a3a24', mat = '#fff6e2', posts = true } = {}) {
  const g = new THREE.Group(), F = (W, H, b, d, z, c) => { const o = rect(W + b * 2, H + b * 2, y0 - b); o.holes.push(rect(W, H, y0)); g.add(slab(o, d, c, z)); }; F(w, h, .13, .14, -.05, frame);
  const leaves = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * w / 2, 0, .02); p.add(box(w / 2 + .006, h, .05, frame, -s * w / 4, y0 + h / 2, -.012, .004), box(w / 2 - .004, h, .04, mat, -s * w / 4, y0 + h / 2, .0, .004)); const pg = new THREE.PlaneGeometry(w / 2 - .034, h - .06), uv = pg.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * .5 + (s < 0 ? 0 : .5)); const m = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: t, color: '#f6e6cc' })); m.position.set(-s * (w / 4 + .015), y0 + h / 2, .024); m.userData.noInk = true; p.add(m); return p; });
  if (label) { const l = sign(label, 1.05, .2, { bg: '#f8f1e2', fg: '#2a1c14', size: .5 }); l.position.set(.62, y0 + h - .14, .07); leaves[0].add(l); }
  if (posts) for (const s of [-1, 1]) g.add(cyl(.06, .07, y0 + .1, '#5a3020', s * (w / 2 - .1), y0 / 2, -.02)); return finish(g, rect(w, h, y0), leaves, y0 + h / 2);
}
/** the stone arch and doors of the church, standing by themselves */
export function churchDoor() {
  const W = 1, HH = 1.9, g = new THREE.Group(), fr = arch(W + .22, HH); fr.holes.push(arch(W, HH)); g.add(slab(fr, .6, '#a89078', -.3), box(2.9, .12, 1.1, '#a89078', 0, .05, .35, .03));
  const leaves = [-1, 1].map(s => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, HH); for (let i = 0; i <= 12; i++) { const a = Math.PI / 2 * i / 12; sh.lineTo(-s * (W - W * Math.cos(a)), HH + W * Math.sin(a)); } sh.lineTo(-s * W, 0); const p = new THREE.Group(); p.position.set(s * W, 0, 0); p.add(slab(sh, .09, std('#7a3a20', { side: THREE.DoubleSide }))); for (const y of [.45, 1.6]) p.add(box(.8, .08, .13, '#3a2a24', -s * .48, y, .05, .02)); p.add(ball(.05, '#f3d27a', -s * .88, 1.05, .14)); return p; });
  return finish(g, arch(W, HH), leaves, 1.45);
}
/** full size church body around a 2 x 2.9 m door: people look small in front of it */
export function churchBody({ glass, wall = '#efe0c4', roof = '#8a3a2c', trim = '#a89078', tower = true } = {}) {
  const g = new THREE.Group(), hw = 4.1, ev = 4.9, rg = 8.6, L = 13, face = new THREE.Shape(); face.moveTo(-hw, 0); face.lineTo(-hw, ev); face.lineTo(0, rg); face.lineTo(hw, ev); face.lineTo(hw, 0); face.holes.push(arch(1, 1.9)); g.add(slab(face, .5, wall, -.55));
  for (const s of [-1, 1]) { g.add(box(.4, ev, L, wall, s * (hw - .2), ev / 2, -L / 2 - .3, .03), box(.5, ev * .82, .8, wall, s * (hw - .02), ev * .41, .05, .05), box(.6, .12, .95, trim, s * (hw - .02), ev * .82 + .05, .05, .03)); const r = box(5.75, .22, L + 1, roof, s * 2.2, 6.72, -L / 2 - .1, .05); r.rotation.z = -s * .733; g.add(r); }
  const G = new THREE.MeshBasicMaterial({ color: glass ?? new THREE.Color(2.3, 1.45, .6) }), win = (x, y, w, h) => { const o = arch(w + .13, h); o.holes.push(arch(w, h)); const f = slab(o, .2, trim, -.05); f.position.x = x; f.position.y = y; const p = new THREE.Mesh(new THREE.ShapeGeometry(arch(w, h), 20), G); p.position.set(x, y, -.03); p.userData.noInk = true; g.add(f, p, box(.05, h + w, .06, trim, x, y + (h + w) / 2 - .02, .0, .01), box(w * 2, .05, .06, trim, x, y + h * .55, 0, .01), box(w * 2 + .4, .12, .3, trim, x, y - .05, .05, .03)); }; for (const s of [-1, 1]) win(s * 2.55, 1.35, .42, 1.55);
  const rs = mesh(new THREE.TorusGeometry(.62, .1, 14, 48), trim, 0, 5.5, -.02), rp = new THREE.Mesh(new THREE.CircleGeometry(.6, 32), G); rp.position.set(0, 5.5, -.03); rp.userData.noInk = true; g.add(rs, rp); for (let i = 0; i < 4; i++) { const b = box(1.2, .05, .06, trim, 0, 5.5, 0, .01); b.rotation.z = i * Math.PI / 4; g.add(b); }
  if (tower) { g.add(box(1.7, 2.2, 1.7, wall, 0, 9.1, -1.5, .04), box(2, .16, 2, trim, 0, 10.2, -1.5, .03)); const sp = mesh(new THREE.ConeGeometry(1.35, 3.1, 4, 1), roof, 0, 11.8, -1.5); sp.rotation.y = Math.PI / 4; g.add(sp, box(.1, 1, .1, '#f3d27a', 0, 13.7, -1.5, .02), box(.6, .1, .1, '#f3d27a', 0, 13.85, -1.5, .02)); }
  return g;
}
/** a room the camera stands in. zb = back wall. hole = [w, h, y0] */
export function room({ wall = '#e6d3b0', low = '#a8703c', trim = '#6a3a24', floor = '#8a5a34', beam = '#5a3020', zb = -4.2, hole = [2, 2.8, 0], hw = 2.7, H = 4.5 } = {}) {
  const g = new THREE.Group(), zf = 8.4, L = zf - zb, o = rect(hw * 2, H); if (hole) o.holes.push(rect(hole[0], hole[1], hole[2])); const soft_ = m => { m.castShadow = false; return m; };
  g.add(soft_(slab(o, .1, wall, zb - .1))); for (const s of [-1, 1]) { g.add(soft_(box(.1, H, L, wall, s * (hw + .05), H / 2, (zf + zb) / 2, .01)), soft_(box(.06, .9, L, low, s * (hw - .02), .45, (zf + zb) / 2, .01)), soft_(box(.1, .09, L, trim, s * (hw - .03), .93, (zf + zb) / 2, .02)), soft_(box(.12, .14, L, trim, s * (hw - .04), H - .5, (zf + zb) / 2, .02))); const e = (hole ? hole[0] / 2 + .2 : 0), wd = hw - e; if (!hole || hole[2] < .5) g.add(soft_(box(wd, .9, .06, low, s * (e + wd / 2), .45, zb + .03, .01)), soft_(box(wd, .09, .1, trim, s * (e + wd / 2), .93, zb + .03, .02))); }
  if (hole && hole[2] >= .5) g.add(soft_(box(hw * 2, .6, .06, low, 0, .3, zb + .03, .01)), soft_(box(hw * 2, .08, .1, trim, 0, .62, zb + .03, .02))); g.add(soft_(box(hw * 2, .14, .12, trim, 0, H - .5, zb + .05, .02)));
  const cl = soft_(box(hw * 2, .08, L, beam, 0, H + .04, (zf + zb) / 2, .01)); g.add(cl); for (let z = zb + .7; z < zf; z += 1.5) g.add(soft_(box(hw * 2, .2, .2, beam, 0, H - .1, z, .02)));
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2, L), std(floor, { kind: 'plain', film: { wet: 2, roughness: .5 } })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, .032, (zf + zb) / 2); fl.receiveShadow = true; fl.userData.mirrorHide = true; g.add(fl); return g;
}
export const windowPane = (w, h, c = [1.7, 1.75, 1.6]) => { const g = group(box(w + .16, h + .16, .08, '#6a3a24', 0, 0, -.03, .02)), p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) })); p.position.z = .015; p.userData.noInk = true; g.add(p, box(.05, h, .04, '#6a3a24', 0, 0, .03, .01), box(w, .05, .04, '#6a3a24', 0, 0, .03, .01)); return g; };
/** butter lamps on a little altar table */
function altar() { const g = group(box(.72, .08, .4, '#b8392c', 0, .72, 0, .02), box(.64, .68, .34, '#7a2a22', 0, .35, 0, .02), box(.66, .05, .36, '#e8b23c', 0, .6, 0, .01)); for (let i = 0; i < 4; i++) { const x = -.24 + i * .16; g.add(cyl(.05, .03, .1, '#e8b23c', x, .81, 0, 16)); const f = new THREE.Mesh(new THREE.SphereGeometry(.022, 10, 8), glow('#ffc05a', 2.4)); f.scale.y = 1.7; f.position.set(x, .9, 0); g.add(f); } const h = halo(.55, '#ff9a3c', .5); h.position.set(0, .95, .06); g.add(h); return g; }
const hang = (c, h = 1.5) => group(box(.5, h, .03, '#2f5a6a', 0, -h / 2, 0, .005), box(.36, h * .6, .04, c, 0, -h * .46, .004, .005), box(.6, .05, .06, '#e8b23c', 0, .02, 0, .01), box(.56, .05, .05, '#6a3a24', 0, -h - .02, 0, .01), ball(.07, '#ffd35a', 0, -h * .46, .03));
/** the Chogyal on his throne. A toy figure like everyone else here, not a likeness. */
export function chogyal(S, seed, old = false) {   // old: the 1910 king was a different man from the one who said yes
  const g = new THREE.Group(); g.add(box(1.5, .16, 1.35, '#7a2a22', 0, .08, 0, .03), box(1.3, .16, 1.15, '#8a2a22', 0, .23, -.02, .03), box(1.52, .04, 1.37, '#e8b23c', 0, .165, 0, .01));
  g.add(box(1.14, 1.75, .12, '#e8b23c', 0, 1.2, -.42, .06), box(.96, 1.55, .1, '#8a1f1c', 0, 1.18, -.36, .04), ball(.1, '#ffd35a', 0, 2.14, -.42), box(1.0, .26, .7, '#2f6f8a', 0, .44, -.05, .06), box(.92, .12, .62, '#e8b23c', 0, .58, -.05, .05)); for (const s of [-1, 1]) g.add(box(.12, .5, .7, '#b8392c', s * .54, .68, -.05, .04), ball(.07, '#ffd35a', s * .54, .97, .28));
  const n = npc(S, { outfit: 'robe', robe: old ? '#7d4a2a' : '#d09a2c', trim: old ? '#e8b23c' : '#8a2c2a', gender: 'man', height: 1.5, seed, hair: 'short', skin: '#e0ab80', ...(old ? { stache: 'droopy', hairColor: '#a39c92' } : { stache: false }) }), hat = group(cyl(.25, .25, .15, '#3a2418', 0, 0, 0, 24), cyl(.17, .235, .17, old ? '#c9963a' : '#c02f26', 0, .14, 0, 24), cyl(.08, .16, .08, old ? '#8a2c2a' : '#e8b23c', 0, .26, 0, 20), ball(.055, '#ffd35a', 0, .34, 0)); n.group.position.set(0, .2, .02); g.add(n.group);
  hat.position.set(0, n.headTop + .03, 0); n.neck.add(hat);
  g.add(box(.94, .36, .34, '#8a2a22', 0, .47, .47, .03), box(1.02, .06, .4, '#e8b23c', 0, .67, .47, .02)); g.userData = { n, hat }; return g;
}
export function palaceHall(S, { zb, hole, seed = 11, old = false }) {
  const g = room({ wall: '#4d2b26', low: '#33201d', trim: '#c9963a', floor: '#57382a', beam: '#26484a', zb, hole, hw: 2.7, H: 4.6 });
  for (const z of [zb + .5, .2, 3.4]) for (const s of [-1, 1]) g.add(cyl(.15, .17, 3.9, '#a5342a', s * 2.35, 1.95, z, 24), box(.44, .16, .44, '#c9963a', s * 2.35, 3.92, z, .03), box(.62, .16, .5, '#2f6f8a', s * 2.35, 4.08, z, .03), box(.4, .14, .4, '#8a7a6a', s * 2.35, .1, z, .03));
  for (const s of [-1, 1]) { const h1 = hang(s < 0 ? '#c9963a' : '#3f7d6a'); h1.position.set(s * 1.88, 3.75, zb + .08); if (!hole || hole[0] < 2.4) g.add(h1); const a = altar(); a.position.set(s < 0 ? -1.85 : 1.9, .03, zb + .5); if (s < 0) g.add(a); }
  const k = chogyal(S, seed, old); g.add(k); g.userData = { king: k }; return g;
}
export { hang, altar };
