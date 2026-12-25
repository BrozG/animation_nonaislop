// Scene A: Church Road, 1910 to 1936. One station per spoken line, strung along the road (-z = forward in time).
import * as THREE from 'three';
import { npc } from '../actors/npc.js';
import { toyify, box, cyl, ball, group, sign, glow, cv, tex, std, soft, mesh, fur, halo } from '../materials.js';
import * as P from './props.js';
import * as D from './doors.js';
import { hash } from '../utils/easing.js';
export const GAP = 14, DOOR_Z = -(GAP * 11 + 36), Z = i => i === 12 ? DOOR_Z : -GAP * i;

const C0 = -6.7;   // front wall of the full-size church in the hook
export function createSceneA(photos) {
  const root = new THREE.Group(), sc = [], st = [], S = { cv, tex, cards: [] };
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 300, 1, 1), std('#4f7038', { kind: 'earth' })); ground.rotation.x = -Math.PI / 2; ground.position.z = -110; ground.receiveShadow = true; ground.userData.noInk = true;
  const road = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 300), std('#b98d5e', { kind: 'earth', film: { wet: 1 } })); road.rotation.x = -Math.PI / 2; road.position.set(0, .025, -110); road.receiveShadow = true; ground.userData.mirrorHide = road.userData.mirrorHide = true; root.add(ground, road);
  // roadside: stones, bushes, trees. Seeded, so every render is identical.
  for (let i = 0; i <= 12; i++) { const s = new THREE.Group(); s.position.z = Z(i); st.push(s); root.add(s); const e = new THREE.Group(); e.position.z = Z(i); sc.push(e); root.add(e); }
  const scatter = (s, seed, z0, z1, n, dens = 1) => { for (let k = 0; k < n; k++) { const r = j => hash(seed * 31 + k * 7.7 + j), side = k % 2 ? 1 : -1, z = z0 + (z1 - z0) * (k + r(1) * .8) / n;
    { const st = mesh(soft(.2 + r(2) * .2, .16 + r(5) * .1, .2 + r(6) * .14, 2.6, 24), '#b9ac98', side * (1.72 + r(3) * .14), .04, z); st.rotation.y = r(7) * 6; s.add(st); }
    if (r(4) < .75 * dens) { const t = P.tree(1.7 + r(5) * 1.9, r(6) * 6, r(7) > .5 ? '#2f6b4a' : '#3f7d4d'); t.position.set(side * (3.3 + r(8) * 2.8), 0, z - 1 * r(9)); s.add(t); } else { const b = P.bush(.28 + r(5) * .22, r(7) > .5 ? '#5a9a50' : '#6fae52'); b.position.set(side * (2.5 + r(8) * 1), 0, z); s.add(b); } } };
  for (let i = 0; i < 12; i++) { scatter(sc[i], i + 1, 3, -9, 8); sc[i].add(P.verge(4, -10)); } sc[12].add(P.verge(36, 18), P.verge(18, 0));
  const n = {};
  // 0 the empty slope
  n.sign = P.roadSign(); n.sign.scale.setScalar(.82); n.sign.position.set(1.12, 0, -.9); n.sign.rotation.y = -.12; n.ghost = P.ghostChurch(); n.ghost.position.set(0, 0, -12.2); n.church = P.bigChurch(); n.church.position.set(0, 0, C0); st[0].add(n.sign, n.ghost, n.church);
  // 1 the palace photo   3 old Gangtok   11 the royal chapel
  const F = [], door = (k, d, z) => { d.position.set(0, 0, z); st[k - 1].add(d); F[k] = { k, d, z: Z(k - 1) + z, y: d.userData.mid }; return d; };   // F[k]: the opening from place k-1 to place k
  const board = (i, t, w, y, z, l) => { const b = P.photoBoard(t, w, l); b.position.set(0, y, z); st[i].add(b); return b; };
  const ph = t => 2.75 * t.image.height / t.image.width, HALL = { w: 2.75, h: ph(photos[0]) };
  door(1, D.churchDoor(), C0); n.hall1 = D.palaceHall(S, { zb: -2.75, hole: [2.75, HALL.h, 1.05], seed: 26, old: true }); st[1].add(n.hall1); n.b1 = door(2, D.pictureDoor(photos[0], 2.75, HALL.h, 1.05, { label: 'PALACE, 1938', frame: '#c9963a', posts: false }), -2.7);
  door(3, D.doubleDoor({ w: 2.2, h: 3, c: '#7a4a2c', bars: 3 }), -4.4); n.b3 = door(4, D.pictureDoor(photos[1], 2.75, ph(photos[1]), 1.05, { label: 'GANGTOK, 1938' }), -1.9);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const q = cyl(.1, .11, 2.1 + .22 * hash(i * 3 + s), '#6a3a24', s * (1.42 + i * .215), 1.05, -4.4 - .04 * hash(i), 14); st[2].add(q); } { const rf = P.gable(4, 1.05, .9, '#3f4f7a'); rf.position.set(0, 3.3, -4.4); st[2].add(rf); }
  door(5, D.doubleDoor({ w: 1.9, h: 2.7, c: '#3f8f6a', frame: '#6a3a24', bars: 2, panel: '#2f6a5a' }), -4.15); door(6, D.doubleDoor({ w: 1.9, h: 2.7, c: '#2f6f8a', frame: '#f6ead2', bars: 2, panel: '#3f7ea0' }), -4.4); door(8, P.gateDoor(), -3); door(9, D.doubleDoor({ w: 1.6, h: 2.45, c: '#7a3a24', bars: 2, panel: '#6a3020' }), -1.95); door(10, D.doubleDoor({ w: 2.2, h: 3, c: '#8a2a22', frame: '#c9963a', bars: 3 }), -4.15);
  n.b11 = D.pictureDoor(photos[2], 2.75, ph(photos[2]), 1.05, { label: 'ROYAL CHAPEL, 1938' }); n.b11.position.z = -1.7; st[11].add(n.b11);
  // 2 the barrier
  n.bar2 = P.barrier(); n.bar2.position.z = -.75; n.case = group(mesh(soft(.42, .32, .17, 4.5, 36), std('#7a4020', { kind: 'leather', film: { roughness: .42 } }), 0, .17, 0), mesh(new THREE.TorusGeometry(.06, .012, 12, 28, Math.PI), std('#4a2614', { kind: 'leather' }), 0, .33, 0), ...[-1, 1].flatMap(s => [box(.03, .335, .176, '#4a3020', s * .12, .17, 0, .008), box(.038, .03, .012, '#e8b23c', s * .12, .2, .09, .004)])); n.case.position.set(.7, 0, .75); st[2].add(n.bar2, n.case);
  n.bar3 = P.barrier(); n.bar3.position.z = -.8; st[3].add(n.bar3);
  // Mary Scott: always seen from behind, no face
  const mary = () => { const m = npc(S, { outfit: 'robe', robe: '#4a5a86', trim: '#4a5a86', hair: 'bun', gender: 'woman', height: 1.62, seed: 21, hairColor: '#9a6a44', legs: '#4a5a86', skin: '#f5dcc4' }); m.group.add(box(.5, .52, .34, '#4a5a86', 0, .42, 0, .08));
    const hat = group(cyl(.3, .3, .035, '#e8d3a8', 0, 0, 0, 20), cyl(.17, .19, .15, '#e8d3a8', 0, .08, 0, 16), cyl(.192, .192, .05, '#8a2c2a', 0, .035, 0, 16)); hat.position.set(0, 1.62, -.02); m.group.add(hat); m.group.userData.yaw0 = Math.PI; return m; };
  n.mary3 = mary(); st[3].add(n.mary3.group); n.mary4 = mary(); st[4].add(n.mary4.group); n.mary9 = mary(); st[9].add(n.mary9.group);
  // 4 her house, with the queue
  n.house4 = D.room({ zb: -4.2, hole: [1.9, 2.7, 0], wall: '#eadbbd' }); for (const [x, y] of [[-1.85, 1.75], [1.85, 1.75]]) { const w = D.windowPane(.95, 1.15); w.position.set(x, y, -4.12); n.house4.add(w); } st[4].add(n.house4);
  n.uncle = npc(S, { outfit: 'daura', robe: '#cfc4a8', trim: '#c9803c', hat: 'topi', gender: 'man', height: 1.42, seed: 4 }); n.aunty = npc(S, { outfit: 'bakhu', robe: '#7a2a4a', trim: '#e8c25a', hair: 'bun', gender: 'woman', height: 1.36, seed: 9 });
  n.uncle.group.position.set(-1.12, 0, -.15); n.aunty.group.position.set(-.98, 0, -1.25); const wrap = box(.5, .1, .43, '#fff8ea', 0, 0, 0, .03); wrap.position.set(0, 1.2, 0); n.uncle.group.add(wrap); st[4].add(n.uncle.group, n.aunty.group);
  const table = group(box(.8, .07, .45, '#a8703c', 0, .5, 0, .02), ...[-.32, .32].map(x => box(.07, .5, .36, '#7a4a2c', x, .25, 0, .02))), jar = (c, x, h) => { const gl = std(c, { film: { roughness: .06, transparent: true, opacity: .82, metalness: .1 } }), b = mesh(soft(.12, h, .12, 4, 28), gl, x, .54 + h / 2, 0); return group(b, cyl(.03, .034, .05, '#a8875a', x, .55 + h, 0), box(.07, h * .4, .004, '#fdf3dc', x, .54 + h * .45, .061, .002)); };
  n.pops4 = [table, jar('#5aa8a0', -.22, .2), jar('#d8783c', 0, .26), jar('#8a6ac0', .2, .17), P.lantern(), group(mesh(new THREE.LatheGeometry([[.1, 0], [.15, .08], [.175, .19], [.185, .2], [.17, .19], [.14, .08], [.001, .02]].map(p => new THREE.Vector2(...p)), 40), std('#c99a5a', { kind: 'cloth' })), ball(.055, '#e08a2c', .05, .19, 0), ball(.055, '#d8782c', -.05, .19, .03), ball(.055, '#e89a3c', 0, .2, -.05))]; n.pops4.forEach((p, i) => { p.position.set(i < 4 ? 1.22 : i === 4 ? 1.62 : -1.42, 0, i < 4 ? -.45 : i === 4 ? -.8 : .55); st[4].add(p); });
  // 5 nothing here
  n.empty = group(...[[-1, -1.2], [.1, -1.6], [1.1, -1.1]].map(([x, z]) => { const s = box(.95, .02, .5, '#a8875a', x, .035, z, .005); s.castShadow = false; return s; })); st[5].add(n.empty);
  // 6 the school
  n.bb = door(7, D.pictureDoor(P.boardTex(), 2.5, 1.5, .85, { frame: '#a8703c', mat: '#26433c' }), -2); n.bench = P.bench(2.1); n.bench.position.set(0, 0, -.35); n.desk = P.bench(.7, '#8a5a34'); n.desk.position.set(-1.35, 0, -1.3); n.globe = (() => { const c = cv(512, 256), g = c.getContext('2d'); g.fillStyle = '#2f7ea8'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 150; i++) { const a = Math.floor(hash(i * 9.1) * 7), x = 40 + a * 70 + 60 * (hash(i) - .5), y = 90 + 40 * Math.sin(a * 2.1) + 80 * (hash(i * 3.3) - .5); g.fillStyle = ['#c9b06a', '#8aa858', '#b88a4a'][i % 3]; g.beginPath(); g.arc(x, y, 6 + 14 * hash(i * 2.2), 0, 7); g.fill(); } const b = mesh(new THREE.SphereGeometry(.16, 40, 28), std('#ffffff', { map: tex(c), kind: 'plain', film: { roughness: .25 } }), 0, .72, 0), ar = mesh(new THREE.TorusGeometry(.178, .008, 10, 40, Math.PI), '#e8b23c', 0, .72, 0); ar.rotation.z = -Math.PI / 2 + .4; return group(b, ar, cyl(.02, .09, .1, '#5a3020', 0, .51, 0)); })(); n.globe.position.copy(n.desk.position);
  const girl = (seed, hair, x) => { const g = npc(S, { outfit: 'uniform', robe: '#2f5a8a', trim: '#d8402f', hair, gender: 'woman', height: 1.12, seed, legs: '#2f5a8a' }); g.group.position.set(x, .13, -.28); for (const q of [-1, 1]) { const rb = box(.09, .07, .05, '#d8402f', q * .06, 1.13, .1, .02); rb.rotation.z = q * .5; g.group.add(rb); } st[6].add(g.group); return g; }; n.g1 = girl(33, 'long', -.72); n.g2 = girl(14, 'bun', .72);
  n.png = sign('PNG SCHOOL', 2.5, .55, { bg: '#d8402f', size: .58 }); n.png.position.set(0, 2.72, -1.95); st[6].add(n.bench, n.desk, n.globe, n.png);
  // 7 + 9 the palace gate
  n.hall9 = D.palaceHall(S, { zb: -4.2, hole: [2.2, 3, 0], seed: 11 }); st[9].add(n.hall9); n.kings = [n.hall1, n.hall9].map(h => h.userData.king); n.kings[0].position.set(1.12, .03, -1.35); n.kings[0].rotation.y = -.3; n.kings[1].position.set(1.2, .03, -1.7); n.kings[1].rotation.y = -.3;
  // 8 her house at night, full
  n.house8 = P.bigHouse({ wall: '#b9a98c', roof: '#2f6a5a' }); n.house8.position.set(0, 0, -2); n.lan8 = P.lantern(); n.lan8.position.set(1.5, 0, -.9); n.lan8b = P.lantern(); n.lan8b.position.set(-1.3, 0, -.6); st[8].add(n.house8, n.lan8, n.lan8b);
  // 10 the paperwork
  const desk = group(box(2.9, .1, .95, '#8a5a34', 0, .62, 0, .03), ...[-1.3, 1.3].map(x => box(.12, .6, .8, '#5a3020', x, .3, 0, .02))); desk.position.set(0, 0, -.95); n.desk10 = desk;
  n.piles = [P.stack(24, '#f6ead2', .66, 2), P.stack(28, '#f0c878', .7, 5), P.stack(22, '#c8dcc0', .62, 8)]; n.piles.forEach((p, i) => p.position.set((i - 1) * .92, .67, -.95)); st[10].add(desk, ...n.piles);
  // 11 finished light: cones and lanterns
  const cone = x => { const m = new THREE.Mesh(new THREE.ConeGeometry(.95, 5, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffcf73', transparent: true, opacity: .06, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x, 2.5, -1); m.rotation.z = x * .16; m.userData.noInk = true; return m; }; n.cones = [cone(-1.2), cone(1.2)]; st[11].add(...n.cones);
  n.king11 = D.chogyal(S, 11); n.king11.position.set(1.12, .03, -.75); n.king11.rotation.y = -.25; st[11].add(n.king11);
  // 12 the run up to the doors
  const run = st[12]; for (let k = 0; k < 13; k++) for (const s of [-1, 1]) { const l = group(cyl(.045, .05, 1.5, '#4a3020', 0, .75, 0, 8), P.lantern()); l.children[1].position.y = 1.48; l.position.set(s * 1.85, 0, 2.6 + k * 2.6); run.add(l); } scatter(sc[12], 40, 34, 1, 24, 1.2);
  n.door = P.doorway(); run.add(n.door); { const b = P.bigChurch(false); b.position.z = -.1; n.nave = b; run.add(b); }
  toyify(root); n.cards = S.cards;
  return { root, st, sc, n, F };
}
