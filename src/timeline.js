// The song, 45 s, in six blocks. updateScene(timeInSeconds) sets every object from time alone:
// any frame can be rendered in any order and comes out the same.
import * as THREE from 'three';
import { audioAt, beats } from './utils/audioSync.js';
import { sin, cos, PI, TAU, abs, floor, min, max, lerp, clamp, ramp, smooth, outBack, outCubic, outBounce, inQuad, on12, rng, hash } from './utils/math.js';
import { Hero, S } from './hero/cast.js';
import { makeTopi } from './hero/topi.js';
import { buildDanda } from './scenes/danda.js';
import { buildMutu } from './scenes/mutu.js';
import { buildStage, runStage, runFoam } from './scenes/stage.js';
import { blob, heartShape, extrude, heartGlow } from './scenes/props.js';
import { dhaka, canvas, tex } from './utils/textures.js';
import { CameraRig } from './rig/cameraRig.js';
import { Dust, PALETTES } from './lookdev/lightingRig.js';

export const DURATION = 45;
const WHITE = new THREE.Color('#fff'), DROP = 24.07, V3 = (...a) => new THREE.Vector3(...a), M = new THREE.Object3D();
// 2-frame slow-motion breath: the last two frames before the portal drop crawl at a quarter speed
export const breathe = t => { const a = DROP - 2 / 30; return t > a && t < DROP ? a + (t - a) * .25 : t; };

export function buildTimeline(scene, camera, light) {
  const rig = new CameraRig(camera), A = buildDanda(), H = buildMutu(), B = buildStage(), sets = { danda: A.group, mutu: H.group, stage: B.group }; Object.values(sets).forEach(g => scene.add(g));
  const broz = new Hero('broz'), goat = new Hero('goat'), extras = [0, 1, 2].map(() => new Hero('goat')), topi = makeTopi(0), hat = makeTopi(0); scene.add(broz.root, goat.root, topi);
  broz.head.add(hat); hat.position.set(-.012, .135, .0); hat.scale.setScalar(1.12); hat.rotation.z = .10;
  const shade = [blob(.62), blob(.5)]; scene.add(...shade); const dust = new Dust(); scene.add(dust.o);
  const love = new THREE.Mesh(extrude(heartShape(.13), .03, .035, 6), heartGlow()); scene.add(love);
  const tear = new THREE.Mesh(new THREE.SphereGeometry(.03, 20, 14), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .04, clearcoat: 1, emissive: '#ffffff', emissiveIntensity: .35 })); scene.add(tear);
  const ripple = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 48).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#dff6ff', transparent: true })); scene.add(ripple);
  // crowd: nine goats drawn from three canvases
  const crowd = Array.from({ length: 9 }, (_, i) => { const h = extras[i % 3], o = new THREE.Mesh(h.mesh.geometry, h.material); o.castShadow = true; o.customDepthMaterial = h.mesh.customDepthMaterial; B.group.add(o); return o; });
  // block 3 wipe: a bolt of Dhaka cloth whipping past the lens, pre-smeared for speed
  const wipeCloth = (() => { const c = canvas(1024, 512), g = c.getContext('2d'); g.drawImage(dhaka(0).image, 0, 0); g.globalAlpha = .12; for (let i = 1; i < 26; i++) g.drawImage(c, i * 3, 0); g.globalAlpha = 1; const q = g.createLinearGradient(0, 0, 1024, 0); for (const [k, a] of [[0, .85], [.08, .1], [.3, .45], [.5, 0], [.72, .5], [.92, .1], [1, .85]]) q.addColorStop(k, `rgba(20,4,16,${a})`); g.fillStyle = q; g.fillRect(0, 0, 1024, 512); return new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.5), new THREE.MeshBasicMaterial({ map: tex(c), fog: false })); })(); scene.add(wipeCloth);

  // ---------- acting ----------
  let a = audioAt(0);
  const VOX = { A: 3, E: 4, O: 6, M: 8 }, GOATVOX = { A: 7, E: 8, O: 9, M: 10 };
  const sing = (rest = 1) => a.mid < .12 ? rest : VOX[a.mouth], bleat = () => GOATVOX[a.mouth];
  const mic = (dx = 0, dy = 0) => ({ at: [-24 + dx, -168 + dy], hand: 1, rot: .32, bend: 1 }), rest = s => ({ at: [s * 104, -28], hand: 16 });
  const beatQ = t => { const b = audioAt(on12(t)).beat; return max(0, b.pos); };
  const dip = b => abs(cos(PI * b)) ** .8;                                       // 1 on the beat, 0 between
  // dance phrases, all read from the beat position b
  const DANCE = {
    pump: b => { const k = floor(b) % 2 ? 1 : -1, d = dip(b); return { crouch: .10 + .26 * d, x: k * 16 * (1 - d), lean: k * .07, head: -k * .09, knees: 'out', feet: [[-52, k < 0 ? 26 * (1 - d) : 0], [52, k > 0 ? 26 * (1 - d) : 0]], arms: [k < 0 ? { at: [-150, -330 + 60 * d], hand: 49 } : { at: [-160, -110], hand: 12 }, k > 0 ? { at: [150, -330 + 60 * d], hand: 49 } : { at: [160, -110], hand: 12 }], lag: .7 - d }; },
    nepali: b => { const s = sin(PI * b), d = dip(b); return { crouch: .08 + .2 * d, x: s * 22, lean: s * .10, head: -s * .16, knees: 'out', feet: [[-46, 0], [46, 0]], arms: [{ at: [-96 + s * 18, -352 - 14 * d], hand: 43, rot: -.5 + s * .8 }, { at: [96 + s * 18, -352 - 14 * d], hand: 43, rot: .5 + s * .8, flip: true }], lag: s }; },
    side: b => { const s = floor(b / 2) % 2 ? 1 : -1, d = dip(b); return { crouch: .14 + .22 * d, x: s * 24 * (1 - d * .4), lean: s * .13, head: s * .08, knees: 'out', feet: [[-60, s > 0 ? 18 * (1 - d) : 0], [60, s < 0 ? 18 * (1 - d) : 0]], arms: [{ at: [s > 0 ? -10 : -200, (s > 0 ? -120 : -190) - 80 * (1 - d)], hand: 10 }, { at: [s > 0 ? 200 : 10, (s > 0 ? -190 : -120) - 80 * (1 - d)], hand: 10 }], lag: s * d }; },
  };
  const GDANCE = {
    pump: b => { const k = floor(b) % 2 ? 1 : 0, d = dip(b); return { crouch: .1 + .4 * d, y: 16 * (1 - d), x: (k ? 1 : -1) * 10, lean: (k ? .1 : -.1), head: k ? -.12 : .12, knees: 'out', feet: [[-30, 0], [30, 0]], arms: [{ id: k ? 4 : 15, rot: k ? .1 : -.1 }, { id: k ? 15 : 4, rot: k ? -.1 : .1 }], lag: .8 - d * 1.4 }; },
    flail: b => { const s = sin(PI * b), d = dip(b); return { crouch: .15 + .45 * d, y: 26 * (1 - d), lean: s * .16, head: -s * .2, knees: 'out', feet: [[-34, 10 * max(0, s)], [34, 10 * max(0, -s)]], arms: [{ id: 13, rot: -.5 + s * .5 }, { id: 13, rot: -.5 - s * .5 }], lag: s * 1.2 }; },
    cool: b => { const d = dip(b); return { crouch: .1 + .28 * d, head: sin(PI * b) * .1, knees: 'out', feet: [[-26, 0], [26, 0]], lag: .7 - d }; },
  };
  const dance = (h, set, name, t, parts, more) => h.pose({ ...set[name](beatQ(t)), parts, ...more });
  const worn = (d, on = true) => { hat.visible = on; hat.dirt(d); };
  const splash = (t, t0, x, y, z, on = true) => { const r = rng(9), u = t - t0; for (let i = 0; i < 110; i++) { const an = r() * TAU, v = .5 + r() * 1.5, up = 1.3 + r() * 2.1, s = .4 + r() * r() * 2.2, k = u < 0 || !on ? 0 : 1, yy = up * u - 4.6 * u * u; M.position.set(x + cos(an) * v * u, max(.02, y + yy), z + sin(an) * v * u * .7); M.scale.set(k * s + 1e-4, k * s * (y + yy < .02 ? .3 : 1 + min(1.6, abs(up - 9.2 * u) * .35)) + 1e-4, k * s + 1e-4); M.updateMatrix(); A.splash.setMatrixAt(i, M.matrix); } A.splash.instanceMatrix.needsUpdate = true; };
  // the hats land here
  const MUD = [1.1, .03, .95];

  // ---------- shots ----------
  const K = (u, p, l, fov = 34, roll = 0) => ({ u, p, l, fov, roll });
  const SHOTS = [
    // BLOCK 1 — which way? up the danda, or into your heart
    { block: 1, t0: 0, t1: 1.05, set: 'danda', look: ['dusk'], focus: MUD, size: 2.4, cam: [K(0, [1.32, .50, 3.25], [1.1, .34, .95], 32), K(1, [.96, .40, 2.75], [1.1, .30, .95], 32)],
      act(t) { topi.visible = true; topi.dirt(.95); topi.position.set(...MUD); topi.rotation.set(-.10, .5 + t * .25, .16); } },
    { block: 1, t0: 1.05, t1: 3.02, set: 'danda', look: ['dusk'], focus: [0, .8, 0], cam: [K(0, [.9, 1.55, 6.6], [.05, 1.48, 0], 34), K(.5, [.4, 1.4, 5.9], [.05, 1.40, 0], 34), K(1, [-.1, 1.35, 5.5], [.05, 1.36, 0], 34)],
      act(t, u) { const b = beatQ(t), d = dip(b); worn(0); broz.place(-.52, 0, .1).pose({ crouch: .06 + .1 * d, lean: sin(PI * b) * .05, head: sin(PI * b / 2) * .12, feet: [[-34, 0], [34, 0]], arms: [mic(0, d * 4), { at: [170, -150 - 70 * sin(PI * b)], hand: 32 }], parts: { EYES: 33, MOUTH: sing() }, lag: .6 - d });
        goat.place(.62, 0, .25).pose({ ...GDANCE.cool(b), parts: { EYES: floor(b) % 2 ? 3 : 4, MOUTH: 1 } }); A.post.arms.forEach((m, i) => { m.rotation.y = [0, PI, .5][i] + (i % 2 ? -1 : 1) * TAU * smooth(u, .05, 1) * (1 + i % 2); }); } },
    { block: 1, t0: 3.02, t1: 4.42, set: 'danda', look: ['dusk'], focus: [.1, 1.8, -1], size: 3, cam: [K(0, [.9, 1.75, 3.2], [.38, 2.12, -1.1], 38), K(1, [-.25, 1.7, 2.8], [.34, 2.10, -1.1], 38)], shake: [3.99],
      act(t, u) { worn(0); const sp = (1 - outCubic(ramp(t, 3.02, 3.95))) * TAU * 1.5; A.post.arms.forEach((m, i) => { m.rotation.y = [0, PI, .4][i] + (i % 2 ? -1 : 1) * sp + (t > 3.99 ? sin((t - 3.99) * 26) * .16 * Math.exp(-(t - 3.99) * 6) : 0); });
        const s = t < 3.95 ? (floor(t * 6) % 2 ? 3 : 4) : 27; goat.place(.42, .2, .35, { s: 1.12 }).pose({ parts: { EYES: s, MOUTH: t < 3.95 ? 1 : 12, HEAD: t < 3.95 ? 3 : 11 }, head: t < 3.95 ? sin(t * 19) * .14 : 0, lag: sin(t * 20) * .7 }); broz.place(-.62, 0, .1).pose({ arms: [mic(), { at: [150, -200], hand: 4 }], parts: { EYES: 5, MOUTH: sing() } }); } },
    { block: 1, t0: 4.42, t1: 6.38, set: 'danda', look: ['dusk'], focus: [60, 3.4, 0], far: 60, cam: [K(0, [61.9, 2.9, 7.0], [60.2, 4.05, 0], 34), K(.55, [60.6, 2.85, 6.1], [60.15, 4.0, 0], 34), K(1, [59.7, 3.0, 5.6], [60.1, 4.0, 0], 34)],
      act(t, u) { worn(0); const hy = (x, z) => 3.12 * Math.sqrt(max(0, 1 - (x * x + z * z) / 36)), x = lerp(.05, .72, u); goat.place(60 + x, hy(x, .5), .5).pose({ walk: on12(t - 4.42) * 1.06, swagger: 1.4, parts: { EYES: 12, MOUTH: 5 } });
        const bx = lerp(-1.05, -.38, u); broz.place(60 + bx, hy(bx, .3) - .12, .3).pose({ walk: on12(t - 4.42) * 1.06 + .5, lean: .34, parts: { EYES: 35, MOUTH: sing(50), HEAD: 43 } }); } },
    { block: 1, t0: 6.38, t1: 7.99, set: 'danda', look: ['dusk', 'heart', u => smooth(u, .3, 1)], light: (t, u) => ({ inside: smooth(t, 6.6, 7.5), src: smooth(t, 6.6, 7.5) > 0 ? [0, 1.25, .9] : null, power: .8 }), focus: [0, 1.1, 0], size: 2.6, cam: [K(0, [.55, 1.45, 3.9], [.05, 1.33, 0], 34), K(.6, [.2, 1.35, 2.7], [.0, 1.25, 0], 34), K(1, [.0, 1.115, .55], [0, 1.115, 0], 34)], kick: 0,
      act(t, u) { worn(0); const b = beatQ(t), p = a.pulse; broz.place(0, 0, 0).pose({ crouch: .05, lean: sin(PI * b) * .05, head: -.08 + sin(PI * b) * .07, arms: [mic(-6, 6), { at: [62, -92], hand: 43, rot: -.9, flip: true }], parts: { EYES: 29, MOUTH: sing(14) } });
        goat.place(.82, 0, -.55).pose({ parts: { EYES: 18, MOUTH: 1 } }); const k = outBack(ramp(t, 6.45, 6.75)); love.visible = k > 0; love.position.set(.0, 1.10, .22); love.scale.setScalar((k + p * .22) * (1 + inQuad(ramp(t, 7.45, 7.99)) * 2.2)); love.rotation.set(0, sin(t * 5) * .25 * (1 - u), 0); }, white: t => inQuad(ramp(t, 7.92, 7.99)) * .4 },
    // BLOCK 2 — nothing is broken so far
    { block: 2, t0: 7.99, t1: 10.1, set: 'mutu', look: ['heart'], focus: [0, .9, 0], cam: [K(0, [.9, 1.7, 6.8], [0, 1.36, 0], 35), K(.5, [.1, 1.45, 5.9], [0, 1.3, 0], 35), K(1, [-.4, 1.35, 5.5], [0, 1.28, 0], 35)],
      act(t, u) { worn(0); const hits = [8.78, 9.26, 9.75], b = beatQ(t); let w = 0, poke = 0; hits.forEach((h, i) => { const q = t - h; if (q > 0) w += sin(q * 17) * Math.exp(-q * 3.2) * (.10 + i * .06); poke = max(poke, Math.exp(-(((t - h) / .10) ** 2))); });
        H.heart.position.set(0, .96, 0); H.heart.rotation.set(0, sin(t * .9) * .25, w); H.heart.scale.setScalar(1 + a.pulse * .07); goat.place(.74 - poke * .08, 0, .34, { flip: true }).pose({ lean: .08 + poke * .16, crouch: .1, parts: { EYES: 2, MOUTH: 14 }, arms: [{ id: 4 }, { id: 9, rot: -.25 - poke * .1 }], lag: poke });
        const pan = t > 8.8; broz.place(-.72, 0, .16).pose({ crouch: pan ? .22 : .05, lean: pan ? .1 : 0, head: pan ? sin(on12(t) * 40) * .05 : .05, arms: pan ? [{ at: [-150, -250], hand: 25 }, { at: [165, -215], hand: 9 }] : [mic(), rest(1)], parts: { EYES: pan ? 8 : 1, MOUTH: pan ? sing(23) : sing() } }); }, white: t => (1 - ramp(t, 7.99, 8.15)) * .4 },
    { block: 2, t0: 10.1, t1: 11.68, set: 'mutu', look: ['heart'], focus: [-.2, .8, .2], cam: [K(0, [.5, 1.25, 5.4], [-.05, 1.35, 0], 35), K(1, [-.75, .85, 5.0], [-.28, 1.22, .3], 35)], shake: [11.19],
      act(t, u) { worn(0); const f = ramp(t, 10.22, 11.16), hx = lerp(0, -.44, f), hy = .95 + 1.5 * f - 1.36 * f * f * 1.0 - .02, c = t > 11.16, sq = c ? sin((t - 11.16) * 24) * .10 * Math.exp(-(t - 11.16) * 7) : 0;
        const slide = smooth(t, 10.3, 11.1); broz.place(lerp(-.80, -.44, slide), 0, .42).pose({ crouch: .34 + sq * 2 + (c ? .1 : 0), squash: sq * .5, lean: c ? 0 : .12, knees: 'out', feet: [[-80, 0], [80, 0]], arms: [{ at: [-66, -368 + sq * 120], hand: 9, rot: .1 }, { at: [66, -368 + sq * 120], hand: 9, rot: -.1, flip: true }], parts: { EYES: c ? 17 : 48, MOUTH: c ? 21 : 19 } });
        const py = broz.head.position.y + .20; H.heart.position.set(c ? -.44 : hx, c ? py : max(py, hy), lerp(0, .42, f)); H.heart.rotation.set(0, 0, c ? sin((t - 11.16) * 14) * .12 * Math.exp(-(t - 11.16) * 4) : -TAU * smooth(f)); H.heart.scale.setScalar(1); hat.visible = false;
        goat.place(.46, 0, .75, { flip: true }).pose({ parts: { EYES: 5, MOUTH: 6 }, head: .06 }); } },
    { block: 2, t0: 11.68, t1: 12.63, set: 'mutu', look: ['heart'], focus: [0, 1, .4], size: 2.6, cam: [K(0, [.35, 1.55, 2.9], [.05, 1.42, .3], 33), K(1, [-.1, 1.5, 2.45], [.02, 1.44, .3], 33)],
      act(t) { worn(0); const b = beatQ(t); H.plinth.visible = false; H.heart.position.set(.30, .80, .62); H.heart.rotation.set(0, sin(t * 3) * .2, -.12); H.heart.scale.setScalar(.62 + a.pulse * .04); broz.place(-.02, 0, .3).pose({ head: -.10 + .06 * sin(PI * b), lean: -.04, arms: [mic(-4), { at: [150, -88], hand: 24 }], parts: { EYES: t > 12.1 ? 12 : 1, MOUTH: sing(14) } }); } },
    // BLOCK 3 — trust me. Parallax wipes on 13.58 and 14.52
    { block: 3, t0: 12.63, t1: 13.58, set: 'danda', look: ['dusk', 'heart', () => .18], focus: [-.1, 1, 0], size: 3, cam: [K(0, [-.55, 1.35, 3.3], [-.05, 1.60, 0], 36), K(1, [.35, 1.32, 3.0], [-.02, 1.58, 0], 36)],
      act(t) { worn(0); const b = beatQ(t); broz.place(-.02, 0, 0).pose({ lean: -.05, head: .05 + sin(PI * b) * .05, arms: [{ at: [-10, -118], hand: 43, rot: .8 }, { at: [120, -260], hand: 9, flip: true }], parts: { EYES: 26, MOUTH: sing(14) } }); } },
    { block: 3, t0: 13.58, t1: 14.52, set: 'danda', look: ['dusk', 'blue', () => .35], focus: [1.6, .8, 0], size: 2.4, cam: [K(0, [1.15, .95, 2.35], [1.62, .92, 0], 33), K(1, [1.75, .96, 1.95], [1.62, .95, 0], 33)],
      act(t) { goat.place(1.6, 0, 0).pose({ head: .05 - .1 * smooth(t, 13.7, 14.0), parts: { EYES: t < 13.95 ? 1 : 4, MOUTH: t < 14.1 ? 2 : 1, HEAD: 3 }, lag: sin(t * 9) * .3 }); } },
    { block: 3, t0: 14.52, t1: 16.45, set: 'danda', look: ['dusk'], focus: [-.6, .7, .2], cam: [K(0, [.45, 1.3, 5.4], [-.35, 1.18, .2], 36), K(.45, [.0, 1.2, 5.0], [-.5, 1.1, .2], 36), K(1, [-.9, .65, 4.2], [-.95, .55, .2], 36)], shake: [16.0],
      act(t) { const f = inQuad(ramp(t, 15.28, 15.98)), land = t > 15.98, bounce = land ? abs(sin((t - 15.98) * 13)) * .07 * Math.exp(-(t - 15.98) * 7) : 0; worn(0, !land);
        broz.place(.12, .22 * f, .2, { rz: (PI / 2 - .03) * f - bounce }).pose({ view: 'profile', head: land ? .12 : -.06, squash: 0, arms: [{ at: [-190, -190 - 30 * f], hand: 22 }, { at: [190, -190 - 30 * f], hand: 22 }], parts: land ? { EYES: 50, MOUTH: 39 } : { EYES: 50, MOUTH: 38 } });
        const s = smooth(t, 15.36, 15.7); goat.place(lerp(-1.02, -1.16, s), 0, lerp(.1, -.85, s), { flip: s > .5 }).pose({ crouch: .08 + .12 * sin(PI * s), arms: s < .3 ? [{ id: 5, rot: -.4 }, { id: 5, rot: -.4 }] : undefined, parts: { EYES: s < .3 ? 5 : t < 15.9 ? 18 : 12, MOUTH: s < .3 ? 6 : 14 } });
        if (land) { topi.visible = true; topi.dirt(0); const q = t - 15.98; topi.position.set(-1.66 + q * 3.6, .35 + q * 6.2 - q * q * 4, .5); topi.rotation.set(q * 6, q * 3, -q * 11); } } },
    // BLOCK 4 — the topi is dirty and she is gone
    { block: 4, t0: 16.45, t1: 17.51, set: 'danda', look: ['dusk', 'blue', u => .35 + u * .25], focus: MUD, size: 2.2, cam: [K(0, [1.75, .55, 3.1], [1.1, .36, .95], 33), K(1, [.75, .42, 2.75], [1.1, .28, .95], 33)], shake: [16.52], kick: 0,
      act(t) { const f = ramp(t, 16.45, 16.52), q = max(0, t - 16.52); topi.visible = true; topi.dirt(smooth(q, 0, .16) * .95); topi.position.set(MUD[0], MUD[1] + (1 - f) * .8 + abs(sin(q * 15)) * .06 * Math.exp(-q * 8), MUD[2]); topi.rotation.set(-.10, .8 + q * .15, .16 + sin(q * 22) * .2 * Math.exp(-q * 7)); splash(t, 16.52, ...MUD); } },
    { block: 4, t0: 17.51, t1: 18.46, set: 'danda', look: ['blue'], focus: [0, 1, 0], size: 2.6, cam: [K(0, [.5, 1.35, 3.0], [.05, 1.22, 0], 33), K(1, [.3, 1.42, 2.55], [.03, 1.28, 0], 33)], kick: .004,
      act(t) { broz.place(0, 0, 0).pose({ lean: .05, head: .13, crouch: .05, arms: [{ at: [-74, -70], hand: 9, rot: .5 }, { at: [82, -70], hand: 9, rot: -.5, flip: true }], parts: { EYES: 18, MOUTH: a.mid > .35 ? 33 : 17 } }); topi.visible = true; topi.dirt(.95); topi.position.set(.01, .90, .22); topi.rotation.set(.35, .5 + sin(t) * .1, .05); goat.place(.80, 0, -.5).pose({ parts: { HEAD: 12, EYES: 26, MOUTH: 29 } }); } },
    { block: 4, t0: 18.46, t1: 20.41, set: 'danda', look: ['blue', 'hush', () => .45], focus: [-1.5, 1.2, -1.6], cam: [K(0, [-1.05, 1.5, 3.3], [-1.5, 1.42, -1.9], 34), K(1, [-1.6, 1.4, 2.35], [-1.5, 1.35, -1.9], 34)], kick: 0, light: t => ({ inside: 1, src: [-1.5, 1.4, -1.1], power: .75 * (1 - .75 * ramp(t, 19.62, 20.35)) }),
      act(t) { const f = ramp(t, 19.62, 20.35); A.sheet.o.visible = f < 1; A.sheet.draw(on12(t), 'wash', .62 * (1 - f * .4), 1 - smooth(t, 19.38, 19.7)); A.line.visible = true; A.sheet.o.wave(t, .7 + f * 5); A.sheet.o.position.set(f * f * 3.4, 2.31 + sin(f * 2.2) * .9, f * .5); A.sheet.o.rotation.set(-f * 1.2, f * .9, -f * .9);
        broz.place(-1.98, 0, .30).pose({ parts: { HEAD: 35, CHEST: 20, HIPS: 46 }, hide: 1, head: .05 + smooth(t, 19.7, 20.2) * .1, lean: .02 }); broz.dark = .72; } },
    { block: 4, t0: 20.41, t1: 22.5, set: 'danda', look: ['blue'], focus: [1.5, .8, -.4], size: 6, turn: -1.19, cam: [K(0, [-4.4, 1.5, 1.7], [2.0, 1.22, -.8], 36), K(1, [-4.9, 1.75, 1.95], [2.0, 1.2, -.8], 35)], kick: 0, hand: .02,
      act(t, u) { const x = 1.3 + 7.5 * ((t - 20.41) / 2.1) ** 1.35; A.jeep.visible = true; A.jeep.position.set(x, abs(sin(t * 11)) * .02, -.8 - (x - 1.3) * .2); A.jeep.rotation.set(sin(t * 9) * .006, -PI / 2 + .2, 0); A.jeep.wheels.forEach(w => { w.children[1].rotation.y = -t * 9; }); A.jeep.shawl.wave(t, 1);
        broz.place(-1.77, 0, .12).pose({ parts: { HEAD: 35, CHEST: 20, HIPS: 46 }, hide: 1, lean: .06, arms: [{ at: [-176, -290 + sin(on12(t) * 9) * 14], hand: 25 }, { at: [104, -28], hand: 16 }] }); broz.dark = .25; goat.place(-1.85, 0, 1.12).pose({ parts: { HEAD: 25, CHEST: 15, HIPS: 30 }, hide: 1, arms: [{ id: 4 }, { id: 13, rot: -.8 + sin(on12(t) * 14) * .35 }] }); goat.dark = .25; } },
    // the held breath
    { block: 5, t0: 22.5, t1: DROP, set: 'danda', look: ['blue', 'hush', u => smooth(u)], focus: [-1.15, .9, -.9], size: 2.6, cam: [K(0, [-1.05, 1.62, 1.55], [-1.13, 1.52, -.9], 33), K(.5, [-1.12, 1.45, 1.15], [-1.13, 1.22, -.8], 33), K(1, [-1.15, 1.12, .52], [-1.15, .18, -.42], 33)], kick: 0, hand: .005, town: .4, portal: true,
      act(t) { broz.place(-1.15, 0, -.95).pose({ head: .09, lean: .05, parts: { EYES: t < 23.1 ? 18 : 15, MOUTH: 17 }, arms: [{ at: [-70, -52], hand: 9, rot: .5 }, { at: [82, -52], hand: 9, rot: -.5, flip: true }] }); topi.visible = true; topi.dirt(.95); topi.position.set(-1.14, .83, -.72); topi.rotation.set(.3, .5, .04); A.sheet.o.visible = false; A.bucket.position.set(.35, .15, 1.48);
        const q = ramp(t, 23.12, DROP), y = lerp(1.47, .235, q * q); tear.visible = t > 23.0; tear.position.set(-1.10, y, lerp(-.88, -.42, smooth(q, 0, .5))); tear.scale.set(1, 1 + q * .5, 1).multiplyScalar(smooth(t, 23.0, 23.15) * .85); } },
    // BLOCK 5 — portal drop: wash it with tears
    { block: 5, t0: DROP, t1: 27.03, set: 'stage', look: ['night'], focus: [0, .8, .2], cam: [K(0, [0, 2.9, 5.6], [0, .95, 0], 36), K(.22, [.15, 1.75, 5.1], [0, 1.12, 0], 36), K(1, [-.95, 1.35, 4.9], [0, 1.08, 0], 35)], shake: [24.64, 25.1, 25.59],
      act(t) { const b = beatQ(t), d = dip(b), s = sin(TAU * b * 2); runFoam(B, t, .55 + .45 * smooth(t, 24.1, 26), 1); broz.place(-.05, .16, -.28).pose({ crouch: .08 + .10 * d, lean: .16 + .10 * d, head: .05 + .06 * s, arms: [{ at: [-30 + s * 26, -34], hand: 11, rot: PI }, { at: [58 - s * 26, -34], hand: 11, rot: PI }], parts: { EYES: 47, MOUTH: sing(21) }, lag: 1 - d * 2 }); topi.visible = true; topi.dirt(.95 - .35 * smooth(t, 24.6, 27)); topi.position.set(.02 + s * .05, .74 - d * .13, .26); topi.rotation.set(.5, .4 + s * .5, s * .3);
        goat.place(.70, 0, .82, { flip: true }).pose({ ...GDANCE.cool(b), arms: [{ id: 4 }, { id: 15, rot: .1 }], parts: { EYES: 10, MOUTH: 5 } }); B.soap.visible = true; B.soap.scale.setScalar(.62); B.soap.position.set(.50, 1.18 + d * .03, .80); B.soap.rotation.set(.05, -.1, 2.0 + s * .12); powder(t, .26, 1.08, .70); }, streak: t => Math.exp(-max(0, t - DROP) * 5), white: t => .35 * Math.exp(-max(0, t - DROP) * 14) },
    { block: 5, t0: 27.03, t1: 30.39, set: 'stage', look: ['night'], focus: [0, .9, .2], orbit: { c: [0, 0, .1], r: 4.9, r1: 4.2, h: 1.0, h1: 1.75, a0: -.62, a1: .55, lookY: 1.18, fov: 35 },
      act(t) { const b = beatQ(t), d = dip(b), lv = smooth(t, 27, 30); runFoam(B, t, 1 + lv * .5, .6); broz.place(0, .16, -.1).pose({ crouch: .06 + .08 * d, head: -.12 + sin(PI * b) * .08, lean: sin(PI * b) * .05, arms: [{ at: [-120, -250], hand: 24 }, { at: [120, -250], hand: 24, flip: true }], parts: { HEAD: 3, EYES: 18, MOUTH: a.mid > .15 ? 20 : 33 }, lag: d - .5 }); topi.visible = true; topi.dirt(.6 - .6 * smooth(t, 27.4, 30)); topi.position.set(.02, .66 + sin(t * 3) * .02, .5); topi.rotation.set(.12, t * .8, sin(t * 2.4) * .12); fountain(t);
        goat.place(.74, 0, .95, { flip: true }).pose({ ...GDANCE.cool(b), parts: { EYES: floor(b / 2) % 2 ? 19 : 4, MOUTH: 6 } }); } },
    { block: 5, t0: 30.39, t1: 30.86, set: 'stage', look: ['night'], focus: [.3, 1, .6], size: 2.4, cam: [K(0, [.42, 1.0, 2.5], [.3, .98, .5], 32), K(1, [.36, 1.0, 2.2], [.3, .98, .5], 32)], act(t) { goat.place(.3, 0, .5).pose({ head: -.06, parts: { EYES: 5, MOUTH: 1, HEAD: 11 } }); runFoam(B, t, 1); }, streak: t => .45 * Math.exp(-(t - 30.39) * 9) },
    { block: 5, t0: 30.86, t1: 31.35, set: 'stage', look: ['night'], focus: [0, .9, .3], size: 2, cam: [K(0, [.25, .95, 2.0], [0, .82, .2], 32), K(1, [-.1, 1.05, 1.75], [0, .86, .2], 32)], act(t, u) { runFoam(B, t, 1.2); topi.visible = true; topi.dirt(0); topi.position.set(0, .58 + .26 * outBack(u), .2); topi.rotation.set(.15, .4 + u * 1.3, .06); }, streak: t => .5 * Math.exp(-(t - 30.86) * 9) },
    { block: 5, t0: 31.35, t1: 31.83, set: 'stage', look: ['night'], focus: [0, 1.4, 0], size: 2.2, cam: [K(0, [-.3, 1.72, 2.0], [0, 1.62, -.1], 30), K(1, [-.1, 1.70, 1.75], [0, 1.62, -.1], 30)], act(t) { broz.place(0, .16, -.1).pose({ head: .04, parts: { EYES: 27, MOUTH: 14 }, arms: [rest(-1), rest(1)] }); runFoam(B, t, 1); }, streak: t => .45 * Math.exp(-(t - 31.35) * 9) },
    { block: 5, t0: 31.83, t1: 32.2, set: 'stage', look: ['night', 'hush', () => .8], focus: [0, 1.6, 0], dim: .55, size: 3, cam: [K(0, [0, .75, 3.4], [0, 1.9, 0], 38), K(1, [0, .65, 3.6], [0, 2.1, 0], 38)], kick: 0, act(t, u) { runFoam(B, t, 1); topi.visible = true; topi.dirt(0); topi.position.set(0, 1.35 + u * .85, 0); topi.rotation.set(.1, u * 5, .08); broz.place(0, .1, -.4).pose({ head: -.12, parts: { HEAD: 3, EYES: 5, MOUTH: 18 }, arms: [{ at: [-120, -345], hand: 25 }, { at: [120, -345], hand: 25, flip: true }] }); } },
    // BLOCK 6 — dance
    { block: 6, t0: 32.2, t1: 34.71, set: 'stage', look: ['night'], focus: [0, .8, .4], hide: ['basin'], cam: [K(0, [0, .65, 4.4], [0, 1.35, 0], 38), K(.25, [.2, 1.1, 5.8], [0, 1.28, 0], 37), K(1, [-1.1, 1.5, 5.6], [0, 1.2, 0], 35)], shake: [32.32],
      act(t) { worn(0); const b = beatQ(t); broz.place(-.44, 0, .2); dance(broz, DANCE, floor(b / 4) % 2 ? 'pump' : 'nepali', t, { EYES: 16, MOUTH: sing(13) }); goat.place(.58, 0, .55); dance(goat, GDANCE, 'pump', t, { EYES: 21, MOUTH: bleat() }); float(t, .8); }, streak: t => .8 * Math.exp(-(t - 32.2) * 5) },
    { block: 6, t0: 34.71, t1: 36.15, set: 'stage', look: ['night'], focus: [0, .7, .6], hide: ['basin'], size: 3, orbit: { c: [0, 0, .5], r: 3.0, r1: 2.7, h: .38, h1: .55, a0: .75, a1: -.55, lookY: .86, fov: 36, ease: x => outCubic(x) },
      act(t) { goat.place(0, 0, .5); dance(goat, GDANCE, 'flail', t, { EYES: 11, MOUTH: 11 }); float(t, 1); }, streak: t => .4 * Math.exp(-(t - 34.71) * 7) },
    { block: 6, t0: 36.15, t1: 37.55, set: 'stage', look: ['night'], focus: [0, 1, .4], hide: ['basin'], size: 3, orbit: { c: [0, 0, .2], r: 4.3, r1: 3.5, h: .5, h1: .9, a0: -.85, a1: .45, lookY: 1.22, fov: 35, ease: x => outCubic(x) },
      act(t) { worn(0); broz.place(0, 0, .2); dance(broz, DANCE, 'side', t, { EYES: 1, MOUTH: sing(14) }); float(t, 1); }, streak: t => .4 * Math.exp(-(t - 36.15) * 7) },
    { block: 6, t0: 37.55, t1: 39.39, set: 'stage', look: ['hush'], focus: [0, 1, -.6], hide: ['basin'], light: t => ({ inside: 1, src: [.1, lerp(1.5, .35, ramp(t, 38.36, 38.62)), -.45], power: .8 }), dark: true, cam: [K(0, [.55, 1.5, 4.9], [0, 1.45, -.9], 35), K(.45, [.3, 1.42, 4.2], [0, 1.4, -.9], 35), K(.62, [.3, 1.2, 3.6], [.1, 1.12, -.9], 35), K(1, [.3, 1.15, 3.1], [.16, 1.08, -.9], 34)], kick: 0, hand: .006,
      act(t) { worn(0); const f = ramp(t, 38.36, 38.62); B.sheet.o.visible = B.rail.visible = true; B.sheet.o.position.set(0, lerp(2.71, .16, f * f), -.9); B.sheet.o.scale.set(1, 1 - .93 * f * f, 1); B.sheet.draw(on12(t) * .5, 'dance', .60); B.sheet.o.wave(t, .5 + f * 3); const rv = f > .25; goat.root.visible = rv; if (rv) goat.place(.22, 0, -1.05, { s: 1.35 }).pose({ shawl: 1, crouch: .05, head: sin(max(0, t - 38.8) * 9) * .06, parts: { EYES: 5, MOUTH: 6 }, arms: [{ id: 13, rot: -.7 }, { id: 13, rot: -.7 }] });
         const w = smooth(t, 37.65, 38.3) * (1 - smooth(t, 38.66, 38.82)); broz.place(lerp(-.98, -.62, w), 0, .55).pose({ parts: { HEAD: 35, CHEST: 20, HIPS: 46 }, hide: 1, lean: .06, arms: [rest(-1), { at: [lerp(110, 190, w), lerp(-40, -215, w)], hand: 25 }] }); broz.dark = .55; } },
    { block: 6, t0: 39.39, t1: 42.4, set: 'stage', look: ['night'], focus: [0, .8, .3], hide: ['basin'], cam: [K(0, [0, .55, 3.6], [0, 1.2, 0], 40), K(.2, [.1, 1.25, 5.9], [0, 1.18, 0], 38), K(.6, [1.2, 1.7, 5.9], [0, 1.12, 0], 37), K(1, [1.5, 1.35, 5.0], [0, 1.15, 0], 36)], shake: [39.5],
      act(t) { worn(0); const b = beatQ(t); broz.place(-.30, 0, .55); dance(broz, DANCE, ['pump', 'side', 'nepali'][floor(b / 2) % 3], t, { EYES: 16, MOUTH: sing(13) }); goat.place(.64, 0, .95); dance(goat, GDANCE, floor(b / 4) % 2 ? 'flail' : 'pump', t, { EYES: 12, MOUTH: bleat() }); party(t); }, streak: t => .9 * Math.exp(-(t - 39.39) * 4.5), white: t => .3 * Math.exp(-(t - 39.39) * 14) },
    { block: 6, t0: 42.4, t1: 44.02, set: 'stage', look: ['night', 'dusk', u => .25 * smooth(u)], focus: [0, 1.2, .4], hide: ['basin'], size: 3, cam: [K(0, [.7, 1.0, 4.2], [0, 1.25, .2], 35), K(1, [-.12, 1.42, 2.7], [.02, 1.44, .2], 34)],
      act(t) { worn(0); const b = beatQ(t), d = dip(b); broz.place(0, 0, .3).pose({ crouch: .05 + .08 * d, head: -.05 + sin(PI * b) * .06, lean: sin(PI * b) * .04, arms: [mic(), { at: [104, -330 - 8 * d], hand: 13, rot: -.5 }], parts: { EYES: b % 4 > 2 ? 13 : 41, MOUTH: sing(14) }, lag: .5 - d }); party(t); } },
    { block: 6, t0: 44.02, t1: 46, set: 'danda', look: ['dusk'], focus: MUD, size: 2.4, cam: [K(0, [.9, .62, 3.35], [1.18, .48, .8], 34), K(1, [1.2, .55, 3.0], [1.18, .45, .8], 34)], shake: [44.3], kick: 0,
      act(t) { const f = ramp(t, 44.02, 44.3), q = max(0, t - 44.3); topi.visible = true; topi.dirt(smooth(q, 0, .12) * .95); topi.position.set(MUD[0] - .12, MUD[1] + (1 - f * f) * 1.0 + abs(sin(q * 15)) * .05 * Math.exp(-q * 8), MUD[2]); topi.rotation.set(-.10, .5 + (1 - f) * 2, .16 + (1 - f) * 1.4); splash(t, 44.3, topi.position.x, .03, MUD[2]); goat.place(1.42, -.02, .3, { s: .78 }).pose({ parts: { EYES: q > .2 ? 3 : 1, MOUTH: 1 }, head: q > .1 ? .06 : 0 }); } },
  ];
  // ---------- small deterministic sims ----------
  function tears(fn) { for (let i = 0; i < 130; i++) { const p = fn(i); if (p) { M.position.set(p[0], p[1], p[2]); M.scale.set(p[4] ?? p[3], p[3], p[3]); M.rotation.set(0, 0, p[5] ?? 0); } else { M.rotation.set(0, 0, 0); M.scale.setScalar(1e-4); } M.updateMatrix(); B.tears.setMatrixAt(i, M.matrix); } B.tears.instanceMatrix.needsUpdate = true; }
  function fountain(t) { const e = broz.head.position; tears(i => { const s = i % 2 ? 1 : -1, k = (t * 1.35 + i / 130 * 1) % 1, u = k * .82, v = .62 + hash(i) * .34; return [broz.root.position.x + e.x + .05 + s * (.09 + v * u), broz.root.position.y + e.y + .02 + 1.55 * u - 4.4 * u * u, broz.root.position.z + .12 + u * (.35 + hash(i + 9) * .5), .95 - k * .35, 2.4, Math.atan2(1.55 - 8.8 * u, s * v)]; }); }
  function powder(t, x, y, z) { tears(i => { const k = (t * 2.1 + hash(i * 3)) % 1; return [x + (hash(i) - .5) * .10 * (1 + k * 2) - .16 * k, y - k * .60, z + (hash(i + 5) - .5) * .08 - k * .25, .42]; }); }
  function float(t, k) { B.floaters.forEach((h, i) => { const an = i / 9 * TAU + t * .35, r = 2.1 + (i % 3) * .5; h.visible = true; h.dirt(0); h.position.set(cos(an) * r, 2.6 + sin(t * 1.4 + i * 1.7) * .35 + (i % 3) * .4 + a.pulse * .1 * k, -1.6 + sin(an) * 1.0); h.rotation.set(.25 * sin(t + i), t * 1.2 + i, .2 * cos(t * 1.1 + i)); h.scale.setScalar(1.35); }); }
  function party(t) { const b = beatQ(t); extras.forEach((h, i) => { h.pose({ ...GDANCE[['pump', 'flail', 'pump'][i]](b + i), parts: { EYES: [12, 21, 10][i], MOUTH: [11, 7, 25][i] } }); h.used = true; }); crowd.forEach((o, i) => { const h = extras[i % 3], row = i < 4 ? 0 : 1, x = row ? (i - 6) * .92 : (i - 1.5) * 1.02, z = row ? -2.35 : -1.25; o.visible = true; o.position.set(x, row ? .32 : 0, z); o.scale.x = i % 2 ? -1 : 1; const T = B.floaters[i]; T.visible = true; T.dirt(0); T.scale.setScalar(.95); T.position.set(x + h.head.position.x * o.scale.x, o.position.y + h.head.position.y + .16, z + .02); T.rotation.set(0, i, h.head.rotation.z * o.scale.x); }); }

  // ---------- one frame ----------
  function setShot(shot, t) {
    const u = ramp(t, shot.t0, shot.t1); a = audioAt(t);
    for (const [k, g] of Object.entries(sets)) g.visible = k === shot.set;
    for (const o of [topi, love, tear, ripple, wipeCloth, broz.root, goat.root, B.soap, B.sheet.o, B.rail, A.jeep, ...crowd, ...B.floaters]) o.visible = false;
    broz.dark = goat.dark = 0; broz.boost = goat.boost = 1; hat.visible = false; hat.glow(0); topi.glow(0); topi.scale.setScalar(1); topi.rotation.set(0, 0, 0); A.sheet.o.visible = true; A.bucket.position.set(.35, .15, -.7); B.basin.visible = !(shot.hide ?? []).includes('basin'); B.basin.scale.setScalar(.66); tears(() => null); splash(0, 1, 0, 0, 0, false);
    shot.act(t, u);
    const s = rig.apply(shot, u, t, a), [p, q = p, f] = shot.look, stage = shot.set === 'stage', lit = shot.light?.(t, u) ?? {};
    if (shot.set === 'mutu') { lit.inside = 1; lit.src = [H.heart.position.x, H.heart.position.y + .62, H.heart.position.z + .95]; }
    light.set(p, q, f ? f(u) : 0, { focus: shot.focus, top: stage && !lit.inside ? 1 : 0, ...lit, bass: a.bass, flash: (shot.white?.(t) ?? 0), size: shot.size ?? 5, dim: shot.dim ?? 1 });
    if (shot.set === 'danda') {
      const fx = shot.far ?? 0; A.far.position.set(fx, fx ? 1.2 : 0, 0); A.far.rotation.y = shot.turn ?? 0; A.sky.position.set(camera.position.x, 0, 0); const night = p === 'blue' ? (q === 'hush' ? lerp(.55, 1, f(u)) : .55) : q === 'blue' ? f(u) * .55 : 0; A.sky.material.uniforms.uNight.value = night; A.sky.material.uniforms.uMoon.value = 1 - (lit.inside ?? 0); A.ridges.forEach((m, i) => m.material.color.setScalar([.62, .46, .34][i] * (1 - .3 * night))); 
      A.flags.forEach(g => g.wave(t, 1)); A.hillFlags.forEach(g => g.wave(t, 1)); if (shot.t0 !== 18.46) { A.sheet.draw(0, 'wash', .02, 0); A.sheet.o.position.set(0, 2.31, 0); A.sheet.o.rotation.set(0, 0, 0); A.sheet.o.wave(t, .8); }
      A.line.visible = shot.t0 >= 17.5 && shot.t0 < 24; A.post.visible = (shot.t0 > 0 && shot.t0 < 5) || (shot.t0 > 12 && shot.t0 < 16); A.jeep.visible = A.jeep.visible && shot.block === 4;
    }
    H.plinth.visible = shot.t0 < 11.5; if (shot.set === 'mutu') { H.ribs.forEach((r, i) => r.scale.setScalar(1 + a.pulse * .035 * (1 + i * .15))); H.heartMat.uniforms.uI.value = 1.05 + a.bass * .45; H.cones.forEach(c => { c.material.uniforms.uT.value = t; c.material.uniforms.uI.value = 0; }); }
    if (shot.set === 'stage') { runStage(B, t, a, shot.dark ? { bulbs: .12, bubbles: .5, tiles: .25, dim: .12 } : { dim: shot.dim ?? 1 }); }
    // billboards square up to the lens, get lit, and drop a contact shadow
    [broz, goat].forEach((h, i) => { const r = h.root; if (r.visible) { r.rotation.y = Math.atan2(camera.position.x - r.position.x, camera.position.z - r.position.z) * .9; h.look(light.look, camera); h.u.uSil.value = h.dark; h.u.uKey.value.multiplyScalar(h.boost); } h.mirror.visible = shot.set === 'stage' && !B.basin.visible; const m = shade[i]; m.visible = r.visible && r.position.y < .3; m.position.set(r.position.x, r.position.y + .02, r.position.z + .05); m.scale.setScalar(r.scale.x); });
    extras.forEach(h => { h.look(light.look, camera, goat.root); h.u.uKey.value.multiplyScalar(.55); h.u.uAmb.value.multiplyScalar(.7); }); crowd.forEach(o => { o.rotation.y = Math.atan2(camera.position.x - o.position.x, camera.position.z - o.position.z) * .7; });
    dust.set(t, [shot.focus[0], shot.focus[1] > 2 ? shot.focus[1] - 1 : 0, shot.focus[2] + .6], WHITE, shot.set === 'mutu' ? .5 : .8);
    // parallax wipes
    const w = [13.58, 14.52].find(x => abs(t - x) < .2), out = { u, look: s, streak: shot.streak?.(t) ?? 0, white: shot.white?.(t) ?? 0, leak: 0, streakY: .5, hue: light.p.hue, src: new THREE.Vector2(.5, .5), pool: .85 };
    { const S = light.src.clone(); if (shot.set === 'danda' && !lit.inside) out.src.set(.12, .93); else if (stage && !lit.inside) out.src.set(.46, .72); else { S.project(camera); out.src.set(clamp(S.x * .5 + .5, -.2, 1.2), clamp(S.y * .5 + .5, -.2, 1.2)); } }
    if (w) { const k = (t - w) / .2; wipeCloth.visible = true; wipeCloth.position.copy(V3(-k * 1.25, 0, -.95).applyMatrix4(camera.matrixWorld)); wipeCloth.quaternion.copy(camera.quaternion); out.leak = .55 * Math.exp(-(((t - w) / .09) ** 2)); out.streak = max(out.streak, .85 * Math.exp(-(((t - w) / .1) ** 2))); }
    return out;
  }
  const at = t => SHOTS.find(s => t < s.t1) ?? SHOTS.at(-1), project = new THREE.Vector3();
  return {
    SHOTS, DROP, at, setShot, hueOf: s => PALETTES[s.look[0]].hue, heroes: [broz, goat, ...extras], block: t => at(t).block,
    ringAt() { project.copy(topi.position); project.y += .1; project.project(camera); const d = camera.position.distanceTo(topi.position), r = .25 / (d * Math.tan(camera.fov * PI / 360)) * 960; return [(project.x * .5 + .5) * 1080, (.5 - project.y * .5) * 1920, r]; },
  };
}
