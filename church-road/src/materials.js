// Physically based look: procedural surface detail (wood, stone, cloth, plaster, metal, earth), shell fur, soft rim. No outlines.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const U = {   // shared uniforms, driven by timeline.js only
  uRevealC: { value: new THREE.Vector3() }, uRevealR: { value: 999 }, uRingI: { value: 0 }, uRingR: { value: 0 }, uLot: { value: new THREE.Vector3(0, 0, 0) },
  uWipe: { value: new THREE.Vector4(0, 0, 0, -1) }, uRim: { value: .5 }, uRimC: { value: new THREE.Color('#ffe2b0') }, uWind: { value: 0 }, uEnv: { value: .5 }, uMir: { value: null }, uMirM: { value: new THREE.Matrix4() }, uWet: { value: 1 },
};
export const wipePlane = new THREE.Plane(new THREE.Vector3(1, 0, 0), 1e5);
export const KIND = { plain: 0, wood: 1, stone: 2, cloth: 3, plaster: 4, metal: 5, earth: 6, tin: 7, paper: 8, leather: 9, leaf: 10 };
const by = (k, ...c) => c.forEach(x => MAP[x] = k), MAP = {};
by('wood', '#5a3020', '#6a3a24', '#7a4a2c', '#a8703c', '#8a5a34', '#5a3a28', '#7a3a24', '#7a3a20', '#4a3020', '#a8875a', '#3a2a24', '#c99a5a'); by('stone', '#8a7a6a', '#a89078', '#b9ac98'); by('plaster', '#f0ddb8', '#efe0c4', '#b9a98c', '#c9b08a', '#b98a7a', '#a8b09a');
by('metal', '#e8b23c', '#ffd35a', '#f3d27a', '#4a3a30', '#8a5a20'); by('tin', '#3f8f6a', '#2f6a5a', '#7a3a34', '#3f4f7a', '#8a3a2c', '#e0a02c'); by('paper', '#fdf3dc', '#fff6e2', '#f6ead2', '#e8d3a8', '#d9b98a', '#c98a5a', '#9fb8a8', '#f0c878', '#c8dcc0'); by('cloth', '#fff8ea', '#4a5a86', '#8a2c2a', '#c9a45c'); by('earth', '#cda977', '#8a7f8a');
const NOISE = `
  float h3(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fb(vec3 p){ return n3(p)*.55+n3(p*2.1+3.)*.28+n3(p*4.3+7.)*.17; }`;
const DETAIL = {   // returns (height, tint); p = object-space metres, L = longest axis
  0: 'h=0.; k=1.;', 1: 'vec3 q=p*mix(vec3(26.),vec3(2.2),L); float a=fb(q); float r=sin((a*2.+q.x*.25+q.y*.25+q.z*.25)*9.); h=a*.5+r*.12; k=.66+.5*a+.09*r;',
  2: 'float a=fb(p*9.), b=n3(p*38.); h=a*1.1+b*.25; k=.70+.45*a+.10*b;', 3: 'vec3 q=p*150.; float w=sin(q.x+q.z)*sin(q.y); float a=fb(p*7.); h=w*.07+a*.5; k=.86+.025*w+.18*a;',
  4: 'float a=fb(p*4.), b=n3(p*60.); h=a*.45+b*.11; k=.82+.26*a+.04*b;', 5: 'float a=fb(p*22.); h=a*.12; k=.88+.2*a;', 6: 'float a=fb(p*1.7), b=fb(p*8.), c=n3(p*21.); h=b*1.1+c*.30; k=.66+.34*a+.24*b+.12*c;',
  7: 'float w=sin((abs(D.x)>.5?p.z:p.x)*52.); float a=fb(p*6.); h=w*.7+a*.25; k=.74+.10*w+.30*a;', 8: 'float a=fb(p*14.); h=a*.12+n3(p*160.)*.06; k=.92+.13*a;', 9: 'float a=fb(p*30.); h=a*.35; k=.82+.3*a;', 10: 'float a=fb(p*13.); h=a*1.3; k=.55+.75*a;' };
const CLEAN = new Set([1, 3, 4, 5, 7, 8, 9]);   // original flat surfaces: no added pattern, light and reflections only
const AMP = [0, .010, .022, .0035, .008, .003, .030, .012, .003, .006, .03], ROUGH = [.5, .46, .7, .85, .82, .2, .95, .3, .8, .36, .9];

function patch(m, { immune, kind = 0, axis = [0, 0, 0], dir = [0, 0, 1], wet = 0 } = {}) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uImmune: { value: immune ? 1 : 0 } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying vec3 vLP;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        vec4 wp_ = vec4(transformed, 1.); vec3 wn_ = objectNormal; vLP = position;
        #ifdef USE_INSTANCING
          wp_ = instanceMatrix * wp_; wn_ = mat3(instanceMatrix) * wn_;
        #endif
        vWP = (modelMatrix * wp_).xyz; vWN = mat3(modelMatrix) * wn_;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vWP; varying vec3 vWN; varying vec3 vLP; uniform vec3 uRevealC; uniform sampler2D uMir; uniform mat4 uMirM; uniform float uWet; uniform float uRevealR, uRingR, uRingI, uRim, uImmune; uniform vec3 uLot; uniform vec4 uWipe; uniform vec3 uRimC; ${NOISE}
        vec2 detail_(vec3 p){ const vec3 L=vec3(${axis.map(a => a.toFixed(1))}), D=vec3(${dir.map(a => a.toFixed(1))}); float h=0.,k=1.; ${CLEAN.has(kind) ? 'k=1.;' : DETAIL[kind]} return vec2(h,k); }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${kind && !CLEAN.has(kind) ? `{ vec3 P_ = ${kind === 6 ? 'vWP' : 'vLP'}; vec2 d0_=detail_(P_); vec3 sx_=dFdx(-vViewPosition), sy_=dFdy(-vViewPosition); vec3 r1_=cross(sy_,normal), r2_=cross(normal,sx_); float det_=dot(sx_,r1_); float fade_=clamp(6./max(vViewPosition.z,.1),.15,1.);
          vec3 gr_=sign(det_)*(dFdx(d0_.x)*r1_+dFdy(d0_.x)*r2_)*${AMP[kind].toFixed(4)}*fade_; normal=normalize(abs(det_)*normal-gr_); diffuseColor.rgb*=d0_.y; }` : ''}`)
      .replace('#include <opaque_fragment>', `
        vec3 N_ = normalize(normal); float fr_ = 1. - clamp(dot(N_, normalize(vViewPosition)), 0., 1.);
        outgoingLight += pow(fr_, 3.2) * (.55 + .45 * N_.y) * uRim * uRimC * (diffuseColor.rgb * .75 + .06);
        ${wet === 2 ? `{ vec4 q_ = uMirM * vec4(vWP, 1.); float c_ = clamp(dot(normalize(cameraPosition - vWP), vec3(0., 1., 0.)), 0., 1.), f_ = .05 + .95 * pow(1. - c_, 3.4), pl_ = step(.94, fract(vWP.x * 3.2)); outgoingLight = mix(outgoingLight * (1. - .35 * pl_) * (.92 + .16 * h3(vec3(floor(vWP.x * 3.2), 3., floor(vWP.z * .55 + floor(vWP.x * 3.2) * .37)))), min(texture2D(uMir, q_.xy / q_.w, 2.2).rgb, vec3(2.5)), clamp(f_ * .8, 0., .5)); }` : wet ? `{ float p_ = n3(vec3(vWP.x * .9, 0., vWP.z * .75)) * .62 + n3(vec3(vWP.x * 2.3, 3., vWP.z * 2.1)) * .26 + n3(vWP * 7.) * .12, pud_ = smoothstep(.47, .56, p_), wt_ = (.35 + .65 * smoothstep(.30, .52, p_)) * uWet;
          vec4 q_ = uMirM * vec4(vWP, 1.); vec2 u_ = q_.xy / q_.w, j_ = (N_ - normalize(mat3(viewMatrix) * vec3(0., 1., 0.))).xy * (1. - pud_) * .05; vec3 rc_ = min(mix(texture2D(uMir, u_ + j_, 4.).rgb, texture2D(uMir, u_ + j_ * .2, .6).rgb, pud_), vec3(3.)); float c_ = clamp(dot(normalize(cameraPosition - vWP), vec3(0., 1., 0.)), 0., 1.), f_ = .06 + .94 * pow(1. - c_, 3.2);
          outgoingLight = mix(outgoingLight * mix(1., .58, wt_), rc_, clamp(f_ * mix(.30, 1.15, pud_), 0., .85) * wt_); }` : ''}
        float d_ = distance(vWP.xz, uRevealC.xz);
        float raw_ = max(step(uRevealR, d_), max(step(0., dot(uWipe.xyz, vWP) + uWipe.w), step(distance(vWP.xz, uLot.xy), uLot.z))) * (1. - uImmune);
        if (raw_ > .5) { vec3 n_ = abs(normalize(vWN)), g_ = vWP * 2.; vec3 l_ = abs(fract(g_ - .5) - .5) / max(fwidth(g_), 1e-4); l_ += step(.8, n_) * 99.; float w_ = 1. - clamp(min(min(l_.x, l_.y), l_.z) - .2, 0., 1.);
          float sh_ = .30 + .70 * clamp(dot(N_, vec3(.3, .7, .6)), 0., 1.); outgoingLight = vec3(.055, .085, .15) * sh_ * 1.7 + pow(fr_, 2.5) * vec3(.12, .22, .42) + w_ * vec3(.35, .62, 1.) * .42 * exp(-d_ * .045); }
        outgoingLight += uRingI * (1. - uImmune) * exp(-abs(d_ - uRingR) * 5.) * vec3(1.3, .95, .45);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => `pbr${immune ? 1 : 0}_${wet}_${kind}_${axis}_${dir}`; return m;
}
const longest = g => { g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()), a = [s.x, s.y, s.z], i = a.indexOf(Math.max(...a)); return a.map((_, j) => j === i ? 1 : 0); };
export const pbr = (color, o = {}) => { const { immune, kind = 0, axis, dir, wet, ...r } = o; return patch(new THREE.MeshStandardMaterial({ color, roughness: ROUGH[kind], metalness: kind === 5 ? .85 : 0, ...r }), { immune, kind, axis, dir, wet }); };

/** Convert authoring materials to the film look. Kind comes from userData.kind, else from the colour. */
export function toyify(root, { immune = false } = {}) {
  const cache = new Map();
  const conv = (m, g) => { if (!m.isMeshStandardMaterial || m.userData.film) return m; const hex = '#' + m.color.getHexString(), k = KIND[m.userData.kind ?? (m.map ? 'paper' : MAP[hex] ?? 'plain')], ax = k === 1 ? longest(g) : [0, 0, 0], dir = k === 7 && hex !== '#e0a02c' ? [1, 0, 0] : [0, 0, 1], id = m.uuid + ax + k;
    if (cache.has(id)) return cache.get(id); const t = pbr(m.color, { immune, kind: k, axis: ax, dir, map: m.map, transparent: m.transparent, depthWrite: m.depthWrite, side: m.side, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, ...(m.userData.film_ || {}) }); t.userData.film = true; cache.set(id, t); return t; };
  root.traverse(o => { if (!o.isMesh || o.userData.fur) return; o.material = Array.isArray(o.material) ? o.material.map(m => conv(m, o.geometry)) : conv(o.material, o.geometry); }); return { root, cache };
}

// ——— shell fur: goat coat, conifers, bushes, grass ———
export function fur(geo, { color, tip, n = 20, len = .05, density = 60, comb = [0, -.6, 0], curl = .3, r0 = .62, immune = false, ao = .38, wind = 0, shadow = true, clump = 0, world = false, bald = null, hero = false } = {}) {
  const m = new THREE.InstancedMesh(geo, null, n), a = new Float32Array(n), I = new THREE.Matrix4(); for (let i = 0; i < n; i++) { a[i] = i / (n - 1); m.setMatrixAt(i, I); }
  m.geometry = geo.clone(); m.geometry.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 1)); m.frustumCulled = !immune; m.userData.fur = true; m.castShadow = false; m.receiveShadow = shadow;
  const mt = new THREE.MeshLambertMaterial({ color, alphaToCoverage: true }), T = new THREE.Color(tip ?? color); m.material = mt; const f = x => x.toFixed(4);
  mt.onBeforeCompile = s => { Object.assign(s.uniforms, U, { uTip: { value: T } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float aS; varying float vS; varying vec3 vB; varying vec3 vWP; uniform float uWind;`)
      .replace('#include <begin_vertex>', `vec3 transformed = position; vS = aS; vB = ${world ? '(modelMatrix * vec4(position, 1.)).xyz' : 'position'}; { float c_ = sin(position.x * 23. + position.y * 17.) * cos(position.z * 19. - position.y * 13.);
        vec3 d_ = normalize(normal + (vec3(${comb.map(f)}) + vec3(c_, 0., -c_) * ${f(curl)}) * aS); float bd_ = ${bald ? `smoothstep(.75, 1.25, length(vec2((abs(position.x) - ${f(bald[0])}) / ${f(bald[2])}, (position.y - ${f(bald[1])}) / ${f(bald[3])})) + step(0., position.z) * 9.)` : '1.'}; float l_ = bd_ * ${f(len)} * (1. + ${f(clump)} * sin(vB.x * 9.1) * cos(vB.z * 7.7 + vB.y * 5.)); transformed += d_ * aS * l_; ${wind ? `transformed.x += sin(uWind * 1.7 + vB.x * 1.3 + vB.z) * aS * aS * ${f(wind)};` : ''} }`)
      .replace('#include <project_vertex>', '#include <project_vertex>\n vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vS; varying vec3 vB; varying vec3 vWP; uniform vec3 uTip; uniform vec4 uWipe; uniform vec3 uLot; uniform vec3 uRimC; uniform float uRim, uEnv; ${NOISE}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        vec3 q_ = vB * ${f(density)}, c_ = floor(q_); float e_ = h3(c_ + .5), e2_ = h3(c_ + 9.7); vec3 o_ = q_ - c_ - .5 - (vec3(e_, e2_, fract(e_ * 7.3)) - .5) * .42; float hl_ = .55 + .45 * e2_;
        float fw_ = clamp(length(fwidth(q_)) * .75, .06, 1.6), cov_ = vS < .001 ? 1. : clamp((${f(r0)} * sqrt(max(0., 1. - vS / hl_)) - length(o_)) / fw_ + .5, 0., 1.) * step(vS, hl_); if (cov_ < .1) discard;
        bool raw_ = max(step(0., dot(uWipe.xyz, vWP) + uWipe.w), step(distance(vWP.xz, uLot.xy), uLot.z)) > .5; ${immune ? 'raw_ = false;' : 'if (raw_ && vS > .02) discard;'}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n diffuseColor.rgb = mix(diffuseColor.rgb, uTip, vS) * mix(${f(ao)}, 1.06, pow(vS, .7)) * (.93 + .14 * e_); diffuseColor.a = cov_;`)
      .replace('#include <opaque_fragment>', `outgoingLight += diffuseColor.rgb * mix(vec3(.55, .46, .36), vec3(.86, .87, .92), clamp((normal * mat3(viewMatrix)).y * .5 + .5, 0., 1.)) * uEnv; float fr_ = 1. - clamp(dot(normalize(normal), normalize(vViewPosition)), 0., 1.); outgoingLight += pow(fr_, 2.2) * uRim * uRimC * diffuseColor.rgb * (.35 + .9 * vS); if (raw_) outgoingLight = vec3(.055, .085, .15);\n#include <opaque_fragment>`); };
  mt.customProgramCacheKey = () => 'fur' + [n, len, density, comb, curl, r0, ao, wind, clump, world, immune, bald].join(); return m;
}
/** superellipsoid: e=2 ball, bigger = softer box */
export function soft(w, h, d, e = 2.6, seg = 48) { const g = new THREE.SphereGeometry(1, seg, Math.round(seg * .75)), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = Math.pow(Math.abs(v.x) ** e + Math.abs(v.y) ** e + Math.abs(v.z) ** e, -1 / e); p.setXYZ(i, v.x * k * w / 2, v.y * k * h / 2, v.z * k * d / 2); } g.computeVertexNormals(); return g; }

export const std = (c, o = {}) => { const { kind, film, ...r } = o, m = new THREE.MeshStandardMaterial({ color: c, ...r }); if (kind) m.userData.kind = kind; if (film) m.userData.film_ = film; return m; };
const matC = {}; const M = c => typeof c === 'string' ? (matC[c] ||= std(c)) : c;
export function box(w, h, d, c, x = 0, y = 0, z = 0, r = .04) { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), M(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
export function cyl(r0, r1, h, c, x = 0, y = 0, z = 0, n = 28) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, Math.max(n, 20)), M(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
export function ball(r, c, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), M(c)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }
export const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, typeof m === 'string' ? M(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
export const glow = (c, k = 1.6) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
export const group = (...a) => { const g = new THREE.Group(); a.forEach(o => o && g.add(o)); return g; };
export const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
let haloT; /** soft light bloom around a lamp or window */
export function halo(r, c = '#ffb45a', k = .55) { haloT ||= (() => { const c = cv(128, 128), g = c.getContext('2d'), l = g.createRadialGradient(64, 64, 0, 64, 64, 64); l.addColorStop(0, 'rgba(255,255,255,.9)'); l.addColorStop(.18, 'rgba(255,255,255,.38)'); l.addColorStop(.5, 'rgba(255,255,255,.09)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, 128, 128); return tex(c); })();
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, color: new THREE.Color(c).multiplyScalar(k), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(r * 2); return s; }
export function sign(text, w, h, { bg = '#7a4a2c', fg = '#f6ead2', size = .5, border = false } = {}) {
  const c = cv(Math.round(w * 420), Math.round(h * 420)), g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); if (bg === '#7a4a2c') for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${i % 2 ? '30,14,6' : '190,130,80'},.10)`; g.fillRect(0, (i * 37.7) % c.height, c.width, 1 + i % 4); }
  const L = text.split('\n'); let fs = c.height * size / L.length * 1.1; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = fg; const F = s => { g.font = `600 ${s}px Display`; g.letterSpacing = s * .04 + 'px'; }; F(fs); const mw = Math.max(...L.map(l => g.measureText(l).width)); if (mw > c.width * .84) { fs *= c.width * .84 / mw; F(fs); }
  L.forEach((l, i) => g.fillText(l, c.width / 2, c.height / 2 + (i - (L.length - 1) / 2) * fs * 1.15 + fs * .04));
  const body = box(w, h, .07, std(bg, { kind: bg === '#7a4a2c' ? 'wood' : 'plain', film: { roughness: .45 } }), 0, 0, 0, .03), f = new THREE.Mesh(new THREE.PlaneGeometry(w * .97, h * .92), std('#ffffff', { map: tex(c), kind: 'plain', film: { roughness: .45 } })); f.position.z = .0365; f.receiveShadow = true; const out = group(body, f); out.userData.face = f; return out;
}
