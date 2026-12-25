// NPCs: the goat's supporting cast, built in HIS toy style so they belong in the same world:
// rounded-box heads and bodies like the goat, black bar eyes, painted outfits, lit by the real scene lamps
// (no glow, no ink outline). The goat stays the star; NPCs set up the situation and react to him.
// Acting rules come from the Ricks Clips method (github.com/WinkLore/ricksclips-style-shorts, MIT):
// faces swap in ONE frame and hold, reactions .2-.3 s after the action, chain reactions, no statues, no trembling.
// Usage: const aunty = npc(S, { outfit: 'bakhu', robe: '#7a2a4a', trim: '#e8c25a', hair: 'bun', height: 1.45 });
//        aunty.group.position.set(x, floorY, z); set.add(aunty.group);
//        in update(t): aunty.face('laugh'); aunty.pose({ armR: [1.2, .4], lean: .05, look: .3 });
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const FACES = ['calm', 'shock', 'grin', 'angry', 'chew', 'smug', 'talk', 'laugh', 'sleepy', 'blink'];
const INK = '#15110f';   // same ink as the goat's eyes
const std = (c, r = .78, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, ...extra });
const rbox = (w, h, d, r, m) => { const g = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), m); g.castShadow = g.receiveShadow = true; return g; };

// ——— every NPC its own face: traits from the seed (deterministic) ———
const hs = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const pick = (arr, u) => arr[Math.floor(u * arr.length) % arr.length];
export function faceTraits(seed, o = {}) {
  const r = i => hs(seed * 17.3 + i * 7.1);
  return {
    eye: o.eye ?? pick(['oval', 'round', 'almond', 'dot', 'bar', 'sleepy', 'wide'], r(1)),   // eye shape
    eyeSize: .8 + .45 * r(2), eyeGap: 36 + 18 * r(3), eyeY: 96 + 16 * r(4),
    brow: pick(['thin', 'thick', 'arched', 'flat', 'bushy'], r(5)), browGap: 18 + 10 * r(6),
    nose: pick(['button', 'line', 'hook', 'dot', 'wide'], r(7)),
    mouthW: 16 + 16 * r(8), lips: r(9) > .6,
    cheeks: r(10) > .35, freckles: r(11) > .8, mole: r(12) > .75 ? [r(13) > .5 ? 1 : -1, 140 + 30 * r(14)] : null,
    glasses: o.glasses ?? (r(15) > .82 ? pick(['round', 'square'], r(16)) : null),
    stache: o.stache ?? (o.gender === 'man' && r(17) > .5 ? pick(['thin', 'thick', 'droopy'], r(18)) : null),
    lashes: o.gender === 'woman' || (o.gender !== 'man' && r(19) > .6),
    headW: .4 + .08 * r(20), headH: .4 + .08 * r(21), round: .1 + .1 * r(22), chin: r(23),
    skin: o.skin ?? pick(['#f1d2b4', '#e9c3a0', '#ddb08a', '#cf9d76', '#c08a62', '#f5dcc4'], r(24)),
    hairColor: o.hairColor ?? pick(['#1c1820', '#2a2230', '#3a2a22', '#4a3428', '#2b2b2b', '#5a4a40'], r(25)),
    width: .9 + .25 * r(26), belly: r(27) > .75,
  };
}

function drawFace(S, face, T) {
  const c = S.cv(256, 256), g = c.getContext('2d'), cx = 128, s = T.eyeSize, ey = T.eyeY, ex = T.eyeGap;
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, r); g.fill(); };
  const line = (pts, w, col = INK) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  if (T.cheeks) { g.fillStyle = 'rgba(230,110,110,.32)'; for (const sx of [-1, 1]) { g.beginPath(); g.ellipse(cx + sx * (ex + 22), ey + 46, 18, 11, 0, 0, 7); g.fill(); } }
  if (T.freckles) { g.fillStyle = 'rgba(120,70,40,.5)'; for (let i = 0; i < 14; i++) { const sx = i % 2 ? 1 : -1; g.beginPath(); g.arc(cx + sx * (ex + 4 + 26 * hs(i * 3)), ey + 30 + 16 * hs(i * 5), 2, 0, 7); g.fill(); } }
  if (T.mole) { g.fillStyle = '#3a2620'; g.beginPath(); g.arc(cx + T.mole[0] * (ex + 10), T.mole[1], 3.5, 0, 7); g.fill(); }
  const closed = face === 'laugh' || face === 'blink' || face === 'sleepy';
  const big = face === 'shock' ? 1.35 : 1;
  for (const sx of [-1, 1]) {
    const x = cx + sx * ex;
    if (closed) { line(face === 'laugh' ? [[x - 13 * s, ey + 5], [x, ey - 8], [x + 13 * s, ey + 5]] : [[x - 13 * s, ey + 3], [x, ey + 7], [x + 13 * s, ey + 3]], 6); }
    else if (T.eye === 'bar') { g.fillStyle = INK; rr(x, ey, 15 * s * big, 30 * s * big, 4); }
    else if (T.eye === 'dot') { g.fillStyle = INK; g.beginPath(); g.arc(x, ey, 8 * s * big, 0, 7); g.fill(); }
    else {
      const w = { oval: 17, round: 19, almond: 22, sleepy: 19, wide: 22 }[T.eye] * s * big, h = { oval: 22, round: 19, almond: 12, sleepy: 13, wide: 23 }[T.eye] * s * big;
      g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, ey, w, h, 0, 0, 7); g.fill();
      const px = face === 'smug' ? sx * 3 + 6 : 0, pr = Math.min(w, h) * (face === 'shock' ? .45 : .72);
      g.save(); g.beginPath(); g.ellipse(x, ey, w, h, 0, 0, 7); g.clip();
      g.fillStyle = '#3a2418'; g.beginPath(); g.arc(x + px, ey + 2, pr, 0, 7); g.fill();
      g.fillStyle = INK; g.beginPath(); g.arc(x + px, ey + 2, pr * .55, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(x + px - pr * .35, ey - pr * .3, pr * .28, 0, 7); g.fill();
      if (T.eye === 'sleepy' || face === 'smug' || face === 'angry') { g.fillStyle = T.skin; g.fillRect(x - w - 2, ey - h - 2, 2 * w + 4, h * (face === 'angry' ? .75 : .9)); }
      g.restore();
      line([[x - w, ey - (T.eye === 'sleepy' ? 2 : 0)], [x - w * .5, ey - h], [x + w * .5, ey - h], [x + w, ey]], 3.5);   // upper lid line
      if (T.lashes) line([[x + sx * w * .8, ey - h * .7], [x + sx * (w + 7), ey - h - 4]], 3);
    }
    // brows: shape per person, angle per expression
    const tilt = face === 'angry' ? sx * 7 : face === 'shock' ? -sx * 3 : 0, by = ey - (T.eye === 'dot' || T.eye === 'bar' ? 26 : 32) * s - (face === 'shock' ? 10 : 0);
    const bw = { thin: 3, thick: 7, arched: 4, flat: 5, bushy: 9 }[T.brow], bx0 = x - 15, bx1 = x + 15;
    line(T.brow === 'arched' ? [[bx0, by + 4 + tilt], [x, by - 5], [bx1, by + 4 - tilt]] : [[bx0, by + tilt], [bx1, by - tilt]], bw, T.hairColor);
  }
  // nose (each person's own)
  const ny = ey + 34;
  if (T.nose === 'button') { g.fillStyle = 'rgba(150,80,60,.35)'; g.beginPath(); g.ellipse(cx, ny, 9, 6, 0, 0, 7); g.fill(); }
  else if (T.nose === 'line') line([[cx + 2, ny - 14], [cx - 4, ny + 2], [cx + 4, ny + 3]], 3, 'rgba(90,50,40,.7)');
  else if (T.nose === 'hook') line([[cx - 2, ny - 16], [cx + 6, ny], [cx - 2, ny + 3]], 3.5, 'rgba(90,50,40,.7)');
  else if (T.nose === 'wide') line([[cx - 9, ny + 1], [cx - 4, ny + 4], [cx + 4, ny + 4], [cx + 9, ny + 1]], 3.5, 'rgba(90,50,40,.7)');
  else { g.fillStyle = 'rgba(90,50,40,.6)'; for (const sx of [-1, 1]) { g.beginPath(); g.arc(cx + sx * 4, ny + 2, 2.2, 0, 7); g.fill(); } }
  // moustache
  if (T.stache) { g.fillStyle = T.hairColor; const w = T.stache === 'thick' ? 30 : 24, h = T.stache === 'thin' ? 4 : 8;
    g.beginPath(); g.moveTo(cx - w, ny + 18 + (T.stache === 'droopy' ? 10 : 0)); g.quadraticCurveTo(cx, ny + 6, cx + w, ny + 18 + (T.stache === 'droopy' ? 10 : 0)); g.lineTo(cx + w - 6, ny + 18 + h); g.quadraticCurveTo(cx, ny + 10 + h, cx - w + 6, ny + 18 + h); g.fill(); }
  // mouth
  const my = ny + 34, mw = T.mouthW, lip = T.lips ? '#c0505a' : INK;
  g.fillStyle = INK;
  if (face === 'shock') { g.beginPath(); g.ellipse(cx, my + 2, 10, 15, 0, 0, 7); g.fill(); }
  else if (face === 'grin' || face === 'laugh') { g.beginPath(); g.moveTo(cx - mw - 4, my - 4); g.quadraticCurveTo(cx, my + (face === 'laugh' ? 34 : 24), cx + mw + 4, my - 4); g.closePath(); g.fill(); g.fillStyle = '#fff'; g.fillRect(cx - mw, my - 4, 2 * mw, 6); }
  else if (face === 'talk') { g.beginPath(); g.ellipse(cx, my, mw * .55, 9, 0, 0, 7); g.fill(); g.fillStyle = '#d46a6a'; g.beginPath(); g.ellipse(cx, my + 4, mw * .35, 3.5, 0, 0, 7); g.fill(); }
  else if (face === 'chew') { line([[cx - mw * .6, my], [cx + mw * .7, my - 4]], 4); g.fillStyle = 'rgba(230,110,110,.55)'; g.beginPath(); g.arc(cx + ex + 18, my - 12, 13, 0, 7); g.fill(); }
  else if (face === 'angry') line([[cx - mw, my + 6], [cx, my - 2], [cx + mw, my + 6]], 5);
  else if (face === 'smug') line([[cx - mw, my], [cx + 4, my + 5], [cx + mw + 4, my - 8]], 4.5, lip);
  else line([[cx - mw, my], [cx, my + 7], [cx + mw, my]], 4.5, lip);
  if (face === 'shock') { g.fillStyle = '#9fd8ff'; g.beginPath(); g.moveTo(cx + 100, 50); g.quadraticCurveTo(cx + 114, 78, cx + 100, 84); g.quadraticCurveTo(cx + 86, 78, cx + 100, 50); g.fill(); }
  if (face === 'sleepy') { g.fillStyle = INK; g.font = '700 34px Garamond'; g.fillText('z', cx + 84, 50); }
  if (T.glasses) { g.strokeStyle = '#2a2a2a'; g.lineWidth = 4; for (const sx of [-1, 1]) { g.beginPath(); if (T.glasses === 'round') g.arc(cx + sx * ex, ey, 25 * s, 0, 7); else g.roundRect(cx + sx * ex - 26 * s, ey - 19 * s, 52 * s, 38 * s, 6); g.stroke(); }
    line([[cx - ex + 25 * s, ey - 2], [cx + ex - 25 * s, ey - 2]], 4, '#2a2a2a'); }
  return S.tex(c);
}

// Outfit painted onto the torso box (front faces the camera). Sikkim outfits.
function drawOutfit(S, o) {
  const c = S.cv(256, 256), g = c.getContext('2d'), out = o.outfit ?? 'robe';
  g.fillStyle = o.robe; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '0,0,0'},.04)`; g.fillRect((i * 47) % 256, (i * 29) % 256, 50, 26); }   // painted variation
  if (out === 'bakhu') { g.fillStyle = o.blouse ?? '#f2d8e0'; g.beginPath(); g.moveTo(96, 0); g.lineTo(128, 50); g.lineTo(160, 0); g.fill();
    const st = ['#c23a30', '#1d6fb8', '#f0c040', '#2a8a4a', '#7a3a9a', '#ffffff']; for (let x = 84; x < 172; x += 11) { g.fillStyle = st[((x - 84) / 11) % 6]; g.fillRect(x, 150, 11, 106); }
    g.fillStyle = o.trim; g.fillRect(0, 132, 256, 18); }
  else if (out === 'daura') { g.fillStyle = o.vest ?? '#2a2a34'; g.fillRect(40, 0, 60, 150); g.fillRect(156, 0, 60, 150); g.fillStyle = o.trim; g.fillRect(0, 140, 256, 20);
    g.strokeStyle = INK; g.lineWidth = 4; for (const y of [30, 70, 110]) { g.beginPath(); g.moveTo(112, y); g.lineTo(136, y + 10); g.stroke(); } }
  else if (out === 'monk') { g.fillStyle = o.trim ?? '#e8a72a'; g.beginPath(); g.moveTo(70, 0); g.lineTo(130, 0); g.lineTo(200, 140); g.lineTo(140, 140); g.fill(); }
  else if (out === 'uniform') { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, 256, 150); g.fillStyle = o.trim; g.fillRect(120, 10, 16, 120); }
  else if (out === 'jacket') { g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 4; for (let y = 24; y < 256; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); } g.fillStyle = o.trim; g.fillRect(124, 0, 8, 256); }
  else { g.fillStyle = o.trim; g.save(); g.translate(128, 128); g.rotate(-.7); g.fillRect(-200, -14, 400, 28); g.restore(); g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 168, 256, 10); }   // diagonal sash
  return S.tex(c);
}

function topiTex(S) {
  const c = S.cv(128, 64), g = c.getContext('2d'), cols = ['#c23a30', '#1d3f8a', '#f0c040', '#ffffff', '#2a7a3a', '#111'];
  for (let y = 0; y < 64; y += 8) for (let x = 0; x < 128; x += 8) { g.fillStyle = cols[((x + y) / 8 | 0) % 6]; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + 4, y); g.lineTo(x + 8, y + 4); g.lineTo(x + 4, y + 8); g.fill(); }
  return S.tex(c);
}

/** Make an NPC. o: { outfit: 'robe'|'bakhu'|'daura'|'monk'|'uniform'|'jacket', robe, trim, blouse, vest, skin,
 *  hair: 'short'|'bun'|'topknot'|'long'|'ponytail'|'cap'|'bald', hat: 'topi'|'monk', height (m, default 1.45), seed,
 *  gender: 'man'|'woman' (moustaches / lashes), and optional face overrides: eye, glasses, stache, skin, hairColor }.
 *  EVERY seed gives a different person: face shape, eyes, brows, nose, mouth, cheeks, freckles, moles, glasses, skin, build.
 *  Two neighbours are never identical: vary hair, hat, colours and height. */
export function npc(S, o) {
  const T = faceTraits(o.seed ?? 1, o), k = (o.height ?? 1.45) / 1.45, skinM = std(T.skin, .7), hairM = std(T.hairColor, .55);
  const group = new THREE.Group(), root = new THREE.Group(); group.add(root); root.scale.setScalar(k);
  // legs + shoes
  const legM = std(o.outfit === 'monk' ? o.robe : (o.legs ?? '#2e2a36'), .8), shoeM = std('#2a1c16', .6);
  for (const sx of [-1, 1]) { const l = rbox(.13, .36, .14, .04, legM); l.position.set(sx * .085, .2, 0); root.add(l); const sh = rbox(.15, .07, .2, .03, shoeM); sh.position.set(sx * .085, .035, -.03); root.add(sh); }
  // torso: a rounded box wearing the painted outfit on the front, the robe colour elsewhere
  const front = std('#ffffff', .82, { map: drawOutfit(S, o) }), side = std(o.robe, .82);
  const torso = rbox(.42 * T.width, .5, T.belly ? .36 : .28, .07, [side, side, side, side, front, side]); torso.position.y = .62;   // +z face = front (faces camera when yaw = 0)
  const tw = new THREE.Group(); tw.position.y = 0; tw.add(torso); root.add(tw);
  // arms: shoulder + elbow pivots, sleeve + hand blocks (goat-like stubby limbs)
  const sleeveM = std(o.outfit === 'uniform' ? '#f4f2ec' : o.robe, .82), arms = [], hand = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * (.21 * T.width + .06), .82, 0);
    const up = rbox(.11, .2, .12, .04, sleeveM); up.position.y = -.09;
    const elbow = new THREE.Group(); elbow.position.y = -.19;
    const lo = rbox(.105, .17, .115, .04, sleeveM); lo.position.y = -.07;
    const hd = rbox(.1, .09, .1, .035, skinM); hd.position.y = -.18;
    const hg = new THREE.Group(); hg.position.copy(hd.position);
    elbow.add(lo, hd, hg); pivot.add(up, elbow); tw.add(pivot); arms.push({ pivot, elbow }); hand.push(hg);
  }
  // head: big rounded cube like the goat's, face decal on the front, hair blocks
  const neck = new THREE.Group(); neck.position.y = .9; tw.add(neck);
  const hw = T.headW, hh = T.headH, hd = .38, hy = .04 + hh / 2;                  // a rounder, human head: shape per person
  const head = rbox(hw, hh, hd, Math.min(T.round + .05, hw / 2 - .01, hh / 2 - .01), skinM); head.position.y = hy; neck.add(head);
  for (const sx of [-1, 1]) { const ear = rbox(.05, .1, .07, .02, skinM); ear.position.set(sx * (hw / 2 + .01), hy - .01, 0); neck.add(ear); }
  const faces = {}; for (const f of FACES) faces[f] = drawFace(S, f, T);
  const decalM = new THREE.MeshStandardMaterial({ map: faces.calm, transparent: true, roughness: .7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(hw * .92, hh * .92), decalM); decal.position.set(0, hy, hd / 2 + .002); neck.add(decal);
  const hair = o.hair ?? 'short';
  if (hair !== 'bald' && o.hat !== 'monk' && o.hat !== 'topi') {
    const cap = rbox(hw + .02, .085, hd + .02, .04, hairM); cap.position.set(0, hy + hh / 2 - .015, -.01); neck.add(cap);
    const part = (hs((o.seed ?? 1) * 3.3) - .5) * .12, fr = rbox(hw * .55, .06, .04, .02, hairM); fr.position.set(part, hy + hh / 2 - .06, hd / 2 - .005); fr.rotation.z = part * 2; neck.add(fr);   // fringe, parted per person
    if (hair !== 'cap') { const back = rbox(hw + .02, hair === 'long' ? hh + .1 : hh * .6, .08, .035, hairM); back.position.set(0, hair === 'long' ? hy - .03 : hy + hh * .2, -hd / 2 - .01); neck.add(back); }
    if (hair === 'long') for (const sx of [-1, 1]) { const sd = rbox(.06, hh + .04, hd * .7, .025, hairM); sd.position.set(sx * (hw / 2 + .02), hy - .03, -.05); neck.add(sd); }
    if (hair === 'bun' || hair === 'topknot') { const b = new THREE.Mesh(new THREE.SphereGeometry(.09, 16, 12), hairM); b.position.set(0, hair === 'bun' ? .42 : .56, hair === 'bun' ? -.24 : -.02); b.castShadow = true; neck.add(b); }
    if (hair === 'ponytail') { const p = rbox(.09, .28, .09, .04, hairM); p.position.set(0, .22, -.27); p.rotation.x = .3; neck.add(p); }
    if (hair === 'cap') { const brim = rbox(.3, .03, .16, .01, hairM); brim.position.set(0, .41, .26); neck.add(brim); }
  }
  if (o.hat === 'topi') { const hb = rbox(hw + .03, .1, hd + .03, .04, hairM); hb.position.set(0, hy + hh / 2 - .06, -.01); neck.add(hb); const t = rbox(hw - .02, .16, hd - .04, .03, std('#ffffff', .8, { map: topiTex(S) })); t.position.set(0, hy + hh / 2 + .04, -.01); t.rotation.z = .1; neck.add(t); }
  root.traverse(m => { if (m.isMesh && m !== decal) m.castShadow = m.receiveShadow = true; });

  let P = {}, cur = 'calm';
  const N = {
    group, hand, neck, headTop: hy + hh / 2, H: 1.45 * k, traits: T,   // hand[1] = right hand: attach props (a kettle, a phone, a khata scarf)
    /** Swap the face in ONE frame and hold. calm shock grin angry chew smug talk laugh sleepy blink */
    face(f) { if (f !== cur) { cur = f; decalM.map = faces[f]; decalM.needsUpdate = true; } },
    /** { yaw (body turn, needs a reason), look (head turn), lean, sx, sy (squash/stretch), armL/armR [shoulder, elbow],
     *    headTilt, headNod, headDrop 0..1 (turtle), faceCam 0..1 (how much the whole body turns toward the camera, default .5) } */
    pose(p = {}) { P = p; },
    /** Called by studio after the camera is placed. */
    faceCamera(cam) {
      const wp = group.getWorldPosition(new THREE.Vector3()), cp = cam.getWorldPosition(new THREE.Vector3());
      const parentYaw = group.parent ? new THREE.Euler().setFromQuaternion(group.parent.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y : 0;
      const toCam = Math.atan2(cp.x - wp.x, cp.z - wp.z) - parentYaw, base = group.userData.yaw0 ?? 0;
      group.rotation.y = base + (P.faceCam ?? .5) * Math.atan2(Math.sin(toCam - base), Math.cos(toCam - base)) + (P.yaw ?? 0);
      tw.rotation.set(P.lean ?? 0, 0, 0); root.scale.set(k * (P.sx ?? 1), k * (P.sy ?? 1), k);
      neck.rotation.set(P.headNod ?? 0, P.look ?? 0, P.headTilt ?? 0); neck.position.y = .9 - .14 * (P.headDrop ?? 0);
      const A = [P.armL ?? [-.12, -.1], P.armR ?? [.12, .1]];   // left: negative = outward; right: positive = outward; ~2.8 overhead
      arms.forEach((a, i) => { a.pivot.rotation.z = A[i][0]; a.elbow.rotation.z = A[i][1]; });
    },
  };
  (S.cards ||= []).push(N);
  return N;
}
