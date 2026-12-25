// The Dhaka topi: tapered oval wall, one side taller, folded crown. uDirt 0 clean .. 1 mud-caked.
import * as THREE from 'three';
import { dhaka, dirtMask, matteRough } from '../utils/textures.js';
import { TAU, cos, sin, exp } from '../utils/math.js';
const R = .205, D = .19;
function geometry() {
  const N = 72, P = [], U = [], I = [], row = (v, cap) => {
    for (let i = 0; i <= N; i++) {
      const a = i / N * TAU, h = .175 + .070 * cos(a - 2.6), k = cap === undefined ? 1 - .13 * v : .87 * (1 - cap), x = cos(a) * R * k, z = sin(a) * D * k;
      const q = x * .92 + z * .38, y = cap === undefined ? h * v : .175 + .070 * cos(a - 2.6) * (1 - cap) + (1 - (1 - cap) ** 2) * (.050 * exp(-((q + .05) ** 2) / .0030) - .040 * exp(-((q - .055) ** 2) / .0022)) + .006 * sin(cap * 3.14);
      P.push(x, y, z); U.push(i / N * 2, cap === undefined ? .02 + v * .62 : .66 + cap * .5);
    }
  };
  const rows = [0, .04, .3, .6, .9, .97, 1]; rows.forEach(v => row(v)); [.03, .12, .3, .5, .7, .85, 1].forEach(c => row(1, c));
  const M = rows.length + 7; for (let j = 0; j < M - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; I.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
let geo;
export function makeTopi(kind = 0) {
  geo ??= geometry();
  const u = { uDirt: { value: 0 }, uDirtMap: { value: dirtMask() }, uGlow: { value: 0 } };
  const m = new THREE.MeshPhysicalMaterial({ map: dhaka(kind), roughness: .82, roughnessMap: matteRough(), clearcoat: .06, sheen: .35, sheenRoughness: .5, sheenColor: new THREE.Color('#ffcfa8'), side: THREE.DoubleSide, bumpMap: dhaka(kind), bumpScale: .8 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uDirt, uGlow; uniform sampler2D uDirtMap;')
      .replace('#include <map_fragment>', `#include <map_fragment>
  float mud = smoothstep(.98 - uDirt * .72, 1.10 - uDirt * .72, texture2D(uDirtMap, vMapUv * vec2(1., 1.4)).r + (1. - smoothstep(.0, .55, vMapUv.y)) * .55 * uDirt) * step(.001, uDirt);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.050, .026, .013), mud * .96) * (1. - uDirt * .22);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * uGlow;');
  };
  const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; mesh.receiveShadow = true;
  const o = new THREE.Group(); o.add(mesh); o.dirt = v => { u.uDirt.value = v; return o; }; o.glow = v => { u.uGlow.value = v; return o; }; return o;
}
