import * as THREE from 'three';
import { setupRenderer, LightingRig } from './lookdev/lightingRig.js';
import { createPost } from './effects/postProcessing.js';
import { loadCast } from './hero/cast.js';
import { buildTimeline, DURATION, breathe } from './timeline.js';
import { Captions } from './hud/captions.js';
import { audioAt, source } from './utils/audioSync.js';
import { sign, FONT } from './utils/textures.js';
import { ramp, outCubic } from './utils/math.js';

const Q = new URLSearchParams(location.search), W = +(Q.get('w') ?? 1080), H = Math.round(W * 16 / 9), $ = s => document.querySelector(s);
await document.fonts.load(`40px ${FONT}`, 'DHAKA'); await loadCast(new URL(`${import.meta.env.BASE_URL}studio/`, location.href));
const renderer = new THREE.WebGLRenderer({ canvas: $('#c'), antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); setupRenderer(renderer); renderer.info.autoReset = false;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(34, W / H, .05, 140); scene.add(camera);
const light = new LightingRig(scene, renderer), film = buildTimeline(scene, camera, light), post = createPost(renderer, scene, camera, W, H), captions = new Captions();
const portalRT = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
// crisp caption layer over the graded frame
const over = new THREE.Scene(), ortho = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), card = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: captions.t, transparent: true, depthTest: false, toneMapped: false })); over.add(card);

// ---- debug looks: final / clay + wireframe / lighting only
let mode = 'final'; const clay = new THREE.MeshStandardMaterial({ color: '#b9b4ae', roughness: .8, side: THREE.DoubleSide }), wire = new THREE.LineBasicMaterial({ color: '#1a1420', transparent: true, opacity: .35 });
function setMode(m) {
  mode = m; light.look.clay = m !== 'final';
  scene.traverse(o => { if (!o.isMesh || o.material?.isShaderMaterial || o.userData.noClay || o.isLineSegments) return; o.userData.mat ??= o.material; o.material = m === 'final' ? o.userData.mat : clay; if (o.userData.wire) o.userData.wire.visible = m === 'clay'; else if (m === 'clay' && !o.isInstancedMesh) { const l = o.userData.wire = new THREE.LineSegments(new THREE.WireframeGeometry(o.geometry), wire); o.add(l); } });
}

export function updateScene(timeInSeconds) {
  const T = Math.min(Math.max(timeInSeconds, 0), DURATION), t = breathe(T), shot = film.at(T), g = post.grade; renderer.info.reset();
  // Block 5 portal: the wash-basin world is drawn first, then opens as a ring of water out of the tear's splash
  const open = ramp(T, film.DROP, film.DROP + .5), portal = T >= film.DROP && open < 1; let out;
  if (portal) {
    film.setShot(shot, t); renderer.setRenderTarget(portalRT); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
    out = film.setShot(film.SHOTS.find(s => s.portal), film.DROP - .001);
  } else out = film.setShot(shot, t);
  if (portal) out.hue = out.hue.clone().lerp(film.hueOf(shot), outCubic(open));
  g.tPortal.value = portalRT.texture; g.uPortal.value = portal ? .02 + open * open * .25 + outCubic(open) * .42 : 0; g.uTime.value = T; g.uHue.value.copy(out.hue); g.uSrc.value.copy(out.src); g.uPool.value = out.pool; g.uLeak.value = out.leak; g.uWhite.value = out.white; g.uStreakY.value = out.streakY;
  g.uAnamorphicStreak.value = portal ? 1 - open * .4 : out.streak; g.uFade.value = 0; post.composer.render();
  if (captions.draw(T, film.ringAt(), out.hue)) { const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.autoClear = false; renderer.setRenderTarget(null); renderer.render(over, ortho); renderer.autoClear = true; renderer.toneMapping = tm; }
  return { block: shot.block, shot: film.SHOTS.indexOf(shot) + 1, calls: renderer.info.render.calls };
}
window.updateScene = updateScene; window.setMode = setMode; window.SHOTS = film.SHOTS.map(s => [s.block, s.t0, s.t1]);

// ---- HUD
const audio = $('#song'), bar = $('#bar'), info = $('#info'); let speed = 1, t = +(Q.get('t') ?? 0), playing = false, last = 0;
const show = () => { const r = updateScene(t), a = audioAt(t); bar.value = t; info.textContent = `${t.toFixed(2)}s  block ${r.block}/6  shot ${r.shot}  bass ${a.bass.toFixed(2)}  ${source}`; };
const play = p => { playing = p; $('#play').textContent = p ? 'Pause' : 'Play'; if (p) { audio.playbackRate = speed; audio.currentTime = t; audio.play().catch(() => {}); last = performance.now(); requestAnimationFrame(tick); } else audio.pause(); };
function tick(n) { if (!playing) return; t += (n - last) / 1000 * speed; last = n; if (!audio.paused && Math.abs(audio.currentTime - t) > .08) t = audio.currentTime; if (t >= DURATION) t = audio.currentTime = 0; show(); requestAnimationFrame(tick); }
if (Q.has('capture')) document.body.classList.add('capture'); else {
  $('#play').onclick = () => play(!playing); bar.max = DURATION; bar.oninput = () => { t = +bar.value; audio.currentTime = t; if (!playing) show(); };
  $('#toggle').onclick = () => { const c = $('#hud').classList.toggle('closed'); $('#toggle').textContent = c ? 'Controls' : 'Hide'; $('#toggle').setAttribute('aria-expanded', !c); };
  document.querySelectorAll('[data-speed]').forEach(b => b.onclick = () => { speed = +b.dataset.speed; audio.playbackRate = speed; press(b); }); document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { setMode(b.dataset.mode); press(b); show(); });
  const press = b => b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); show();
}
window.READY = true;
