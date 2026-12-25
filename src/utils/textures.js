// Deterministic canvas textures: micro-grain bump, matte / brushed roughness, woven Dhaka cloth, dirt, signs.
import * as THREE from 'three';
import { rng, TAU, floor, abs, sin, max, min } from './math.js';
export const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export function tex(c, { srgb = true, repeat, aniso = 4 } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  t.anisotropy = aniso; return t;
}
const memo = new Map(), once = (k, f) => memo.get(k) ?? memo.set(k, f()).get(k);
function pixels(n, fn) { const c = canvas(n, n), g = c.getContext('2d'), d = g.createImageData(n, n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = fn(x, y), i = (y * n + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); return c; }
export const microGrain = () => once('grain', () => { const r = rng(7); return tex(pixels(256, () => 118 + r() * 36), { srgb: false, repeat: [3, 3] }); });
export const matteRough = () => once('matte', () => { const r = rng(11), low = Array.from({ length: 33 * 33 }, r); return tex(pixels(256, (x, y) => { const i = x >> 3, j = y >> 3, a = (x & 7) / 8, b = (y & 7) / 8, q = (p, s) => low[(s % 32) * 33 + p % 32]; const v = (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; return 175 + v * 60 + r() * 14; }), { srgb: false, repeat: [2, 2] }); });
export const brushedRough = () => once('brush', () => { const r = rng(19), rows = Array.from({ length: 256 }, () => 120 + r() * 90); return tex(pixels(256, (x, y) => rows[y] + r() * 18), { srgb: false, repeat: [1, 2] }); });

// one physical material recipe for every solid prop
export function mat(color, { rough = .62, metal = 0, coat = .25, coatRough = .35, brushed = false, bump = .6, map = null, emissive = 0, glow = 1, side } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, map, roughness: rough, metalness: metal, clearcoat: coat, clearcoatRoughness: coatRough, roughnessMap: brushed ? brushedRough() : matteRough(), bumpMap: microGrain(), bumpScale: bump, emissive, emissiveIntensity: glow });
  if (side) m.side = side; return m;
}

// Dhaka cloth: stepped diamonds and zigzag bands on a weave
export function dhaka(kind = 0) {
  return once('dhaka' + kind, () => {
    const P = [['#c81e3a', '#fff0d2', '#f08a24', '#1b1a22', '#1f8a5b'], ['#1d2a5a', '#ffcf4a', '#e8386a', '#fff0d2', '#22a39a'], ['#fff0d2', '#c81e3a', '#1b1a22', '#f08a24', '#22a39a']][kind];
    const cell = 8, W = 128, H = 64, c = canvas(W * cell, H * cell), g = c.getContext('2d'), r = rng(31 + kind);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const y = j % 32, d = abs(i % 16 - 7.5) + abs(y - 11.5); let k = 0;
      if (y < 2 || (y > 21 && y < 24)) k = (i >> 1) % 2 ? 3 : 1;
      else if (y >= 24) { const z = abs((i % 8) - 4) + 24; k = y === z ? 1 : y === z + 1 ? 2 : y === z + 2 ? 4 : 0; }
      else if (d < 2) k = 1; else if (d < 4) k = 3; else if (d < 6) k = 2; else if (d < 7.6) k = 1; else if (d > 14) k = 4;
      g.fillStyle = P[k]; g.fillRect(i * cell, j * cell, cell, cell);
    }
    for (let y = 0; y < H * cell; y += 2) { g.fillStyle = `rgba(20,8,18,${.10 + r() * .10})`; g.fillRect(0, y, W * cell, 1); }
    for (let x = 0; x < W * cell; x += 4) { g.fillStyle = `rgba(255,240,215,${r() * .10})`; g.fillRect(x, 0, 1, H * cell); }
    return tex(c, { repeat: [1, 1], aniso: 8 });
  });
}
export const dirtMask = () => once('dirt', () => { const r = rng(5), c = canvas(512, 256), g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 512, 256); for (let i = 0; i < 90; i++) { const x = r() * 512, y = 256 - (r() ** 1.7) * 250, s = 8 + r() * 46; for (const o of [-512, 0, 512]) { const q = g.createRadialGradient(x + o, y, s * .55, x + o, y, s); q.addColorStop(0, `rgba(255,255,255,${.5 + r() * .5})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x + o, y, s, s * (.5 + r() * .5), 0, 0, TAU); g.fill(); } } return tex(c, { srgb: false, repeat: [1, 1] }); });
export const softDot = () => once('dot', () => { const c = canvas(128, 128), g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.45, 'rgba(255,255,255,.55)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return tex(c); });
export const FONT = '"Bowlby One", Impact, sans-serif';
// painted board: text centred on a flat colour with an inner line, like a hand-painted hill sign
export function sign(text, bg = '#1f6f5c', fg = '#fff0d2', w = 640, h = 200, size = 110, line = true) {
  return once(['sign', text, bg, fg, w, h, size].join(), () => {
    const c = canvas(w, h), g = c.getContext('2d'), r = rng(text.length * 7 + w); g.fillStyle = bg; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,240,210' : '20,10,10'},${r() * .07})`; g.fillRect(r() * w, r() * h, 40 + r() * 160, 2 + r() * 4); }
    if (line) { g.strokeStyle = fg; g.lineWidth = 7; g.strokeRect(14, 14, w - 28, h - 28); }
    g.font = `${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const m = g.measureText(text).width, k = min(1, (w - 70) / m); g.translate(w / 2, h / 2 + size * .04); g.scale(k, k);
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText(text, 6, 7); g.fillStyle = fg; g.fillText(text, 0, 0); return tex(c, { aniso: 8 });
  });
}
