export const { sin, cos, PI, abs, min, max, floor, hypot, atan2, exp, pow } = Math;
export const TAU = PI * 2;
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (t, a = 0, b = 1) => { const x = ramp(t, a, b); return x * x * (3 - 2 * x); };
export const outBack = (x, s = 1.7) => { x = clamp(x); return 1 + (s + 1) * pow(x - 1, 3) + s * pow(x - 1, 2); };
export const outCubic = x => 1 - pow(1 - clamp(x), 3);
export const inQuad = x => clamp(x) ** 2;
export const outBounce = x => { x = clamp(x); const n = 7.5625, d = 2.75; return x < 1 / d ? n * x * x : x < 2 / d ? n * (x -= 1.5 / d) * x + .75 : x < 2.5 / d ? n * (x -= 2.25 / d) * x + .9375 : n * (x -= 2.625 / d) * x + .984375; };
export const on12 = t => floor(t * 12 + 1e-4) / 12;              // drawings change at 12 fps, camera stays smooth
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export const hash = n => { const s = sin(n * 127.1 + 311.7) * 43758.5453; return s - floor(s); };
export const noise1 = (x, seed = 0) => { const i = floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57), hash(i + 1 + seed * 57), u) * 2 - 1; };
