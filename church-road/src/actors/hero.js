// The hero. Swap makeGoat() for a GLB here; the timeline only calls the functions returned below.
import * as THREE from 'three';
import { makeGoat } from './goat.js';
import { toyify, box, cyl, ball, std, glow, group, sign, cv, tex } from '../materials.js';
import { clamp } from '../utils/easing.js';

export function createHero() {
  const root = new THREE.Group(), sq = new THREE.Group(), spin = new THREE.Group(); root.add(sq); sq.add(spin);
  const goat = makeGoat({ scale: 1.55, collar: false }); goat.rotation.y = Math.PI; goat.position.y = .275; spin.add(goat);   // faces +z (the camera)
  const D = goat.userData, head = D.headPivot;
  const scarf = (a, b) => { const c = cv(256, 32), g = c.getContext('2d'); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 16, 0, 16, 32); } const t = tex(c); t.wrapS = THREE.RepeatWrapping;
    const m = new THREE.Mesh(new THREE.TorusGeometry(.17, .048, 10, 28), std('#ffffff', { map: t })); m.rotation.x = Math.PI / 2; m.scale.set(1.12, .9, 1); m.position.y = .385; m.castShadow = true;
    const tail = box(.09, .2, .04, a, .09, .27, -.175, .02); tail.rotation.z = .12; return group(m, tail); };
  const plain = scarf('#8a2c2a', '#c9a45c'), xmas = scarf('#d8402f', '#f6ead2'); goat.add(plain, xmas);
  // santa cap, sits between the horns
  const cap = new THREE.Group(); const cone = new THREE.Mesh(new THREE.ConeGeometry(.155, .3, 20), std('#d8402f')); cone.position.y = .16; cone.castShadow = true;
  const band = new THREE.Mesh(new THREE.TorusGeometry(.15, .042, 10, 24), std('#fff8ea')); band.rotation.x = Math.PI / 2; band.position.y = .02;
  const tip = group(ball(.055, '#fff8ea', 0, 0, 0)); tip.position.set(.03, .32, 0); cap.add(cone, band, tip); cap.position.set(0, .41, -.09); cap.rotation.z = -.14; cap.scale.set(1, 1, .9); head.add(cap);
  // things he carries, held in front of the chest
  const hold = new THREE.Group(); hold.position.set(0, .23, -.31); goat.add(hold); const P = {};
  const put = (k, o) => { P[k] = o; hold.add(o); };
  const pap = () => { const c = cv(160, 210), g = c.getContext('2d'); g.fillStyle = '#fdf3dc'; g.fillRect(0, 0, 160, 210); g.fillStyle = '#5a4632'; for (let i = 0; i < 7; i++) g.fillRect(18, 74 + i * 17, i === 6 ? 60 : 122, 5);
    g.strokeStyle = '#5a4632'; g.lineWidth = 7; g.beginPath(); g.moveTo(80, 14); g.lineTo(80, 58); g.moveTo(63, 30); g.lineTo(97, 30); g.stroke();
    const m = new THREE.Mesh(new THREE.BoxGeometry(.24, .31, .012), [std('#fdf3dc'), std('#fdf3dc'), std('#fdf3dc'), std('#fdf3dc'), std('#fdf3dc'), std('#ffffff', { map: tex(c) })]); m.castShadow = true; return m; };
  const paper = pap(); paper.position.y = .04; put('paper', group(paper));
  put('bag', group(box(.26, .18, .12, '#5a3020', 0, 0, 0), box(.1, .05, .03, '#3a2016', 0, .11, 0), box(.09, .09, .02, '#f6ead2', 0, 0, -.06, .01)));
  const roll = cyl(.07, .07, .12, '#fff8ea'); roll.rotation.z = Math.PI / 2; put('bandage', group(roll, box(.12, .22, .015, '#fff8ea', 0, -.12, -.06, .005)));
  const slate = sign('A B C', .34, .25, { bg: '#2c3a38', fg: '#f6ead2', size: .46 }); slate.rotation.y = Math.PI; put('slate', group(slate, box(.38, .29, .04, '#a8703c', 0, 0, .04)));
  const flame = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8), glow('#ffcf6a', 2.4)); flame.scale.y = 1.7;  flame.position.y = .16; flame.userData.noInk = true;
  put('candle', group(cyl(.035, .035, .17, '#fff3d6', 0, .02, 0), flame));
  head.traverse(o => { if (o.geometry?.type === 'BoxGeometry' && o.geometry.parameters.depth === .012) o.userData.noInk = true; });   // crisp eyes
  const ink = new THREE.MeshBasicMaterial({ color: '#0d0807' }); head.traverse(o => { if (o.geometry?.type === 'BoxGeometry' && o.geometry.parameters.depth === .012) o.material = ink; });
  toyify(goat, { immune: true });
  return {
    root, P, flame, headWorld: v => D.headWorld(v),
    outfit(x) { plain.visible = !x; xmas.visible = cap.visible = !!x; D.shades.visible = !x; },
    carry(k) { for (const n in P) P[n].visible = n === k; },
    set({ x = 0, y = 0, z = 0, yaw = 0, sy = 1, lean = 0, roll: r = 0, pose = {}, walk = 0 }) {
      root.position.set(x, y, z); const s = 1 / Math.sqrt(clamp(sy, .4, 2)); sq.scale.set(s, sy, s); spin.rotation.set(lean, yaw, r);
      D.pose(pose); D.legs.forEach((l, i) => l.rotation.x = Math.sin(walk + i * Math.PI) * .7 * (walk ? 1 : 0)); tip.position.x = .03 + (pose.head?.[2] || 0) * .1;
    },
  };
}
