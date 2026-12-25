// RenderPass (4x MSAA half float) -> bloom above .88 -> grade (streak, S-curve, split tone, grain) -> OutputPass
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
const Grade = {
  uniforms: { tDiffuse: { value: null }, tPortal: { value: null }, uPortal: { value: 0 }, uTime: { value: 0 }, uGrain: { value: .016 }, uAnamorphicStreak: { value: 0 }, uStreakColor: { value: new THREE.Color('#6fc8ff') }, uStreakY: { value: .5 }, uLeak: { value: 0 }, uFade: { value: 0 }, uWhite: { value: 0 }, uAspect: { value: .5625 }, uVignette: { value: .30 }, uHue: { value: new THREE.Color('#0094ff') }, uSrc: { value: new THREE.Vector2(.2, .9) }, uPool: { value: .5 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `
uniform sampler2D tDiffuse, tPortal; uniform float uPortal; uniform float uTime, uGrain, uAnamorphicStreak, uStreakY, uLeak, uFade, uWhite, uAspect, uVignette; uniform vec3 uStreakColor, uHue; uniform vec2 uSrc; uniform float uPool; varying vec2 vUv;
float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
void main(){
  vec3 c = texture2D(tDiffuse, vUv).rgb;
  if (uPortal > .001) {                                                          // ring of water opening onto the next world
    vec2 q = (vUv - vec2(.5, .47)) * vec2(uAspect, 1.); float an = atan(q.y, q.x), d = length(q), R = uPortal * (1. + .035 * sin(an * 5. + uTime * 9.) + .02 * sin(an * 11. - uTime * 14.)), e = d - R, w = .05 + .05 * uPortal;
    vec2 n = normalize(q + 1e-5); float lens = exp(-pow(e / w, 2.));
    vec3 inside = texture2D(tPortal, vUv + n * lens * .06).rgb, outside = texture2D(tDiffuse, vUv - n * lens * .08).rgb;
    c = mix(inside, outside, smoothstep(-.006, .006, e)) + (vec3(.25,.75,1.) * lens * .55 + vec3(1.3,1.5,1.6) * exp(-pow(e / (w * .16), 2.)));
  }
  if (uAnamorphicStreak > .002) {
    vec3 s = vec3(0.); float w = 0.;
    for (int i = -9; i <= 9; i++) { float x = float(i) / 9., k = exp(-x * x * 3.); vec3 q = texture2D(tDiffuse, vec2(vUv.x + x * .42, vUv.y)).rgb; s += max(q - .72, 0.) * k; w += k; }
    float band = exp(-pow((vUv.y - uStreakY) * 26., 2.)) + .35 * exp(-pow((vUv.y - uStreakY) * 7., 2.));
    c += uStreakColor * (min(s / w, vec3(1.5)) * 2.2 + band * .55 * (1. - .55 * abs(vUv.x - .5) * 2.)) * uAnamorphicStreak;
  }
  if (uLeak > .002) c += vec3(1., .42, .16) * uLeak * (pow(1. - vUv.x, 2.2) * (.6 + .4 * sin(vUv.y * 5. + uTime * 3.)) + .25);
  c = .18 * pow(max(c, 0.) / .18, vec3(1.07));                                   // S-curve around middle grey; ACES rolls the top
  float l = dot(c, vec3(.2126, .7152, .0722));
  // light pools around the one source and thins out across the frame
  float reach = length((vUv - uSrc) * vec2(uAspect, 1.)); float pool = mix(1., .44 + .92 * exp(-reach * reach * 1.7), uPool); l *= pool;
  // every bit of saturation is the colour of that light: ink in the shadows, full hue in the mids, pale only where it burns
  vec3 hue = uHue / pow(dot(uHue, vec3(.2126, .7152, .0722)), .62), deep = uHue * uHue * .020;
  vec3 mono = deep + l * mix(hue, vec3(1.02, 1.05, 1.08) * 1.12, .05 + .72 * smoothstep(.55, 2.1, l));
  c = mix(mono, c * pool * hue * .8, .07);
  vec2 v = (vUv - .5) * vec2(.86, 1.); c *= 1. - uVignette * smoothstep(.22, .75, dot(v, v) * 2.2);
  float f = floor(uTime * 24. + .001), g = h(gl_FragCoord.xy + f * 17.13) + h(gl_FragCoord.yx + f * 31.7) - 1.;
  c += g * uGrain * (sqrt(max(l, 0.)) * .9 + .06);
  c = mix(c, hue * 1.05 + .06, uWhite) * (1. - uFade);
  gl_FragColor = vec4(max(c, 0.), 1.);
}` };
export function createPost(renderer, scene, camera, w, h) {
  const rt = new THREE.WebGLRenderTarget(w, h, { samples: 4, type: THREE.HalfFloatType });
  const composer = new EffectComposer(renderer, rt); composer.setPixelRatio(1); composer.setSize(w, h);
  // only the scene draw needs multisampling; the fullscreen passes write to a plain buffer
  composer.renderTarget1.samples = 0;
  const render = new RenderPass(scene, camera), bloom = new UnrealBloomPass(new THREE.Vector2(w / 2, h / 2), .34, .85, .88), grade = new ShaderPass(Grade), out = new OutputPass();
  [render, bloom, grade, out].forEach(p => composer.addPass(p));
  return { composer, render, bloom, grade: grade.uniforms, setSize(W, H) { composer.setSize(W, H); bloom.setSize(W / 2, H / 2); } };
}
