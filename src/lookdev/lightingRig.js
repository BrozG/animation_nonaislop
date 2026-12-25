// One source per scene, cool and saturated. The moon, the heart, the lit sheet or the stage lamp is the only thing
// that emits; the IBL and the hemisphere are that same source bounced off the set, and the grade gives the frame its hue.
import * as THREE from 'three';
import { rng, lerp, sin, noise1 } from '../utils/math.js';
const C = h => new THREE.Color(h);
// hue: colour of the source. key/amb: direct and bounced strength. haze: how bright the air gets with distance.
export const PALETTES = {
  dusk:  { hue: C('#00a9d6'), key: 3.3, amb: .62, haze: .30, near: 8,  far: 46, env: .50 },   // moonrise, teal
  heart: { hue: C('#5a3dff'), key: 0,   amb: .34, haze: .05, near: 5,  far: 20, env: .34 },   // the heart, violet
  blue:  { hue: C('#1472ff'), key: 2.7, amb: .46, haze: .22, near: 7,  far: 44, env: .40 },   // high moon, azure
  night: { hue: C('#0094ff'), key: 4.3, amb: .30, haze: .07, near: 6,  far: 24, env: .40 },   // stage lamp, electric blue
  hush:  { hue: C('#2b45ff'), key: .55, amb: .17, haze: .03, near: 5,  far: 20, env: .16 },   // nearly out, ultramarine
};
const mix = (a, b, k) => { const o = {}; for (const n in a) o[n] = a[n].isColor ? a[n].clone().lerp(b[n], k) : lerp(a[n], b[n], k); return o; };

export function setupRenderer(r) {
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = THREE.SRGBColorSpace;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
}
// a dark room with one large softbox, baked with PMREM
export function StudioEnvironment(renderer) {
  const s = new THREE.Scene(); s.background = C('#0b0b0d');
  const m = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), new THREE.MeshBasicMaterial({ color: C('#fff').multiplyScalar(13), side: THREE.DoubleSide })); m.position.set(-6, 6, 3.5); m.lookAt(0, 0, 0); s.add(m);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .038).texture; g.dispose(); return t;
}
export class LightingRig {
  constructor(scene, renderer) {
    this.scene = scene; this.renderer = renderer; scene.environment = StudioEnvironment(renderer);
    const key = this.key = new THREE.DirectionalLight('#fff', 1); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: .5, far: 30 }); key.shadow.bias = -.0004; key.shadow.normalBias = .025; key.shadow.radius = 5;
    this.lamp = new THREE.PointLight('#fff', 0, 15, 1.35);           // used instead of the key when the source is inside the set
    this.fill = new THREE.HemisphereLight('#fff', '#3a3a3a', 1); scene.add(key, key.target, this.lamp, this.fill); scene.fog = new THREE.Fog('#000', 5, 50);
    this.look = { uKey: C('#fff'), uAmb: C('#fff'), uRim: C('#fff'), src: new THREE.Vector3(), top: 0, flash: 0, clay: false };
  }
  // src: where the light comes from. inside: 0 = the far key, 1 = a lamp at src (heart, sheet)
  set(a, b, k, { focus = [0, 0, 0], src = null, inside = 0, power = 1, bass = 0, flash = 0, size = 5, dim = 1, top = 0 } = {}) {
    const p = this.p = k <= 0 ? PALETTES[a] : k >= 1 ? PALETTES[b] : mix(PALETTES[a], PALETTES[b], k), F = new THREE.Vector3(...focus), I = (1 + flash * .5) * dim, l = this.look;
    const S = src ? new THREE.Vector3(...src) : F.clone().add(top ? new THREE.Vector3(-2.2, 9, 2.8) : new THREE.Vector3(-7, 7.5, 3.2)); l.src.copy(S); this.src = S;
    const beat = 1 + bass * (top ? .38 : .10);
    this.key.intensity = p.key * I * beat * (1 - inside); this.key.position.copy(inside ? F.clone().add(new THREE.Vector3(-7, 7.5, 3.2)) : S); this.key.target.position.copy(F);
    const c = this.key.shadow.camera; if (c.right !== size) { c.left = c.bottom = -size; c.right = c.top = size; c.updateProjectionMatrix(); }
    this.lamp.intensity = 6.2 * inside * power * I * (1 + bass * .35); this.lamp.position.copy(S);
    this.fill.intensity = p.amb * I * beat; this.scene.fog.color.setScalar(p.haze * dim); this.scene.fog.near = p.near; this.scene.fog.far = p.far; this.scene.environmentIntensity = p.env * dim;
    const d = lerp(p.key, 2.6 * power, inside) * I * beat; l.uKey.setScalar(d * .235); l.uAmb.setScalar(p.amb * .36 * dim); l.uRim.setScalar(d * .25); l.flash = flash * .25; l.top = top;
  }
}
// additive fake volumetric cone: Fresnel-soft edge, fades down its length
export function lightCone(color, len = 6, r = 1.6, strength = .5) {
  const g = new THREE.CylinderGeometry(.08, r, len, 40, 1, true); g.translate(0, -len / 2, 0);
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uC: { value: C(color) }, uI: { value: strength }, uT: { value: 0 } },
    vertexShader: 'varying vec3 vN, vV; varying float vH; void main(){ vH = uv.y; vec4 p = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-p.xyz); gl_Position = projectionMatrix*p; }',
    fragmentShader: 'uniform vec3 uC; uniform float uI, uT; varying vec3 vN, vV; varying float vH; void main(){ float f = pow(clamp(abs(dot(normalize(vN), normalize(vV))), 0., 1.), 2.4); float h = pow(clamp(vH, 0., 1.), 1.6); gl_FragColor = vec4(uC * uI * f * h * (.9 + .1*sin(vH*22. + uT*1.3)), 1.); }',
  });
  const c = new THREE.Mesh(g, m); c.renderOrder = 5; c.userData.noClay = true; return c;
}
export class Dust {
  constructor(n = 260, box = [9, 5, 7]) {
    const r = rng(77); this.seed = Array.from({ length: n }, () => [r(), r(), r(), r()]); this.box = box;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('a', new THREE.BufferAttribute(new Float32Array(n).map((_, i) => this.seed[i][3]), 1));
    this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: C('#ffd9a8') }, uS: { value: 1 } }, vertexShader: 'attribute float a; varying float vA; uniform float uS; void main(){ vec4 p = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*p; float d = -p.z; vA = (.25+.75*a)*smoothstep(1.2,3.2,d); gl_PointSize = uS*(5.+a*14.)*2.2/max(d,.6); }', fragmentShader: 'uniform vec3 uC; varying float vA; void main(){ float d = length(gl_PointCoord-.5)*2.; gl_FragColor = vec4(uC*vA*.32*pow(max(0.,1.-d),2.), 1.); }' });
    this.o = new THREE.Points(g, this.m); this.o.frustumCulled = false; this.o.userData.noClay = true;
  }
  set(t, f, color, k = 1) {
    const p = this.o.geometry.attributes.position, [w, h, d] = this.box;
    this.seed.forEach(([a, b, c, e], i) => p.setXYZ(i, f[0] + (((a + t * .01 * (e - .3)) % 1 + 1) % 1 - .5) * w + sin(t * .5 + e * 40) * .12, f[1] + ((b + t * (.012 + e * .02)) % 1) * h - .3, f[2] + (c - .5) * d + noise1(t * .3 + a * 50, 2) * .15));
    p.needsUpdate = true; this.m.uniforms.uC.value.copy(color).multiplyScalar(k);
  }
}
