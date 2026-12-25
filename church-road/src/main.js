import * as THREE from 'three';
import { W, H, FPS, DURATION, TOTAL, BEAT_TIMES, BPM, beat } from './config.js';
import { createHero } from './actors/hero.js';
import { createSceneA, DOOR_Z } from './scenes/sceneA.js';
import { createSceneB, createPortal, B_OFF } from './scenes/sceneB.js';
import { skyDome } from './scenes/sky.js';
import { mountains } from './scenes/props.js';
import { cv, tex, glow } from './materials.js';
import { createPost } from './effects/postProcessing.js';
import { createTimeline } from './timeline.js';
import { drawOverlay } from './overlay.js';

for (const [n, u] of [['Display', 'Display.ttf'], ['Text', 'Text.ttf']]) { const f = new FontFace(n, `url(./${u})`, { weight: '100 900' }); await f.load(); document.fonts.add(f); }
const photo = async u => { const i = new Image(); i.src = u; await i.decode(); const c = cv(i.width - 12, i.height - 12); c.getContext('2d').drawImage(i, -6, -6); return tex(c); };
const photos = await Promise.all(['02_palace_view_1938', '10_royal_chapel_1938', '03_gangtok_house_1938'].map(n => photo(`./photos/${n}.jpg`))).then(([a, b, c]) => [a, c, b]);
const gl = document.createElement('canvas'), renderer = new THREE.WebGLRenderer({ canvas: gl, antialias: false, stencil: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.localClippingEnabled = true; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.info.autoReset = true;
const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#ffe6b8', 11, 46); const camera = new THREE.PerspectiveCamera(45, W / H, .1, 200); scene.add(camera);
const key = new THREE.DirectionalLight('#fff', 2.6), hemi = new THREE.HemisphereLight('#cfe6ff', '#b9a070', 1.5); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); Object.assign(key.shadow.camera, { left: -4.6, right: 4.6, top: 5.6, bottom: -3.6, near: .5, far: 24 }); key.shadow.bias = -.0004; key.shadow.normalBias = .025; key.shadow.radius = 5; scene.add(key, key.target, hemi); const warm = [0, 1].map(() => { const l = new THREE.PointLight('#ff9a42', 0, 7, 1.7); scene.add(l); return l; });
{ // soft studio sky for reflections and fill: cool above, warm horizon, one big soft window for the catch in eyes and gold
  const e = new THREE.Scene(), m = new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;void main(){vec3 d=normalize(v);vec3 c=mix(vec3(.42,.33,.24),vec3(.95,.86,.74),smoothstep(-.4,.08,d.y));c=mix(c,vec3(.42,.62,.95),smoothstep(.05,.75,d.y));c+=vec3(9.,7.6,5.8)*smoothstep(.90,.965,dot(d,normalize(vec3(.55,.62,.62))));c+=vec3(2.2,2.8,3.8)*smoothstep(.86,.97,dot(d,normalize(vec3(-.75,.45,.35))));gl_FragColor=vec4(c,1.);}' }); e.add(new THREE.Mesh(new THREE.SphereGeometry(5, 32, 24), m)); const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(e, .02).texture; }
const sky = skyDome(), hero = createHero(), A = createSceneA(photos), SB = createSceneB(), portal = createPortal(A.n.door.userData.hole); SB.root.position.z = DOOR_Z; portal.position.z = DOOR_Z - .02; hero.root.traverse(o => { o.renderOrder = 30; });
const mts = new THREE.Group(); mts.add(mountains(-66, 5, 34, '#fff', 3, 64), mountains(-54, 7, 19, '#fff', 11, 56), mountains(-43, 9, 10, '#fff', 23, 46)); scene.add(sky.mesh, mts, A.root, SB.root, portal, hero.root);
// effects geometry: rings, sparks, foreground wipe pillars
const rings = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(.955, 1, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 1.1, .6), transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); return m; });
const N = 260, geo = new THREE.SphereGeometry(.55, 10, 8), inst = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: '#fff' }), N); inst.frustumCulled = false; inst.renderOrder = 25; const cols = [new THREE.Color(3.2, 1.7, .5), new THREE.Color(3.0, .9, .35), new THREE.Color(2.4, 2.0, 1.3)]; for (let i = 0; i < N; i++) inst.setColorAt(i, cols[0]); scene.add(inst);
const M4 = new THREE.Matrix4(), sparks = { k: 0, begin() { this.k = 0; }, add(x, y, z, s, c) { if (this.k >= N || s <= 0) return; M4.makeScale(s, s, s).setPosition(x, y, z); inst.setMatrixAt(this.k, M4); inst.setColorAt(this.k++, cols[c]); }, end() { inst.count = this.k; inst.instanceMatrix.needsUpdate = true; inst.instanceColor.needsUpdate = true; } };
const pt = (() => { const c = cv(256, 4), g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 256, 0); for (const [o, a] of [[0, 0], [.16, 1], [.84, 1], [1, 0]]) l.addColorStop(o, `rgba(20,14,12,${a})`); g.fillStyle = l; g.fillRect(0, 0, 256, 4); return tex(c); })();
const pillars = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 4), new THREE.MeshBasicMaterial({ map: pt, transparent: true, depthTest: false, fog: false })); m.renderOrder = 99; camera.add(m); return m; });
const post = createPost(renderer, scene, camera, W, H), updateScene = createTimeline({ scene, camera, hero, A, SB, portal, sky, mts, lights: { key, hemi, warm }, post, fx3: { rings, sparks, pillars } });
const out = document.getElementById('view'); out.width = W; out.height = H; const g = out.getContext('2d', { alpha: false });
function draw(t) { const k = updateScene.next(t); if (k) { updateScene(t, k); post.drawNext(); } const api = updateScene(t); post.fx.uSeed.value = Math.round(t * FPS) % 97; post.render(); g.drawImage(gl, 0, 0); drawOverlay(g, api.film, api, t); }

window.__VIDEO_META__ = { width: W, height: H, fps: FPS, totalFrames: TOTAL, duration: DURATION };
window.__renderFrame = i => { draw(i / FPS); return true; };
window.__frameJPEG = (i, q = .94) => { draw(i / FPS); return out.toDataURL('image/jpeg', q); };
window.__DBG__ = { updateScene, scene, renderer, post };
window.__BEATS__ = BEAT_TIMES;
if (!new URLSearchParams(location.search).has('capture')) (await import('./hud.js')).createHUD({ draw, fps: FPS, duration: DURATION, beats: Array.from({ length: 80 }, (_, n) => 1.486 + (n - 2) * 60 / BPM).filter(t => t < DURATION), bpm: BPM, beat });
window.READY = true;
