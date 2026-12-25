export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const span = (t, a, b) => clamp((t - a) / (b - a));
export const mix = (a, b, u) => a + (b - a) * u;
export const easeInOutExpo = u => u <= 0 ? 0 : u >= 1 ? 1 : u < .5 ? 2 ** (20 * u - 10) / 2 : (2 - 2 ** (-20 * u + 10)) / 2;
export const easeInOutQuint = u => u < .5 ? 16 * u ** 5 : 1 - (-2 * u + 2) ** 5 / 2;
export const easeInOutSine = u => -(Math.cos(Math.PI * clamp(u)) - 1) / 2;
export const easeOutQuint = u => 1 - (1 - clamp(u)) ** 5;
export const easeOutBack = (u, s = 1.70158) => { u = clamp(u); return 1 + (s + 1) * (u - 1) ** 3 + s * (u - 1) ** 2; };
export const easeInCubic = u => clamp(u) ** 3;
/** 0 before t=0, then a spring that passes 1 by `overshoot`, dips under and settles (seconds in). */
export const springOvershoot = (t, overshoot = .15, freq = 5.2, damp = 9) => t <= 0 ? 0 : 1 - Math.exp(-damp * t) * Math.cos(2 * Math.PI * freq * t * .5) * (1 + overshoot * 0) - Math.exp(-damp * t) * Math.sin(2 * Math.PI * freq * t * .5) * -overshoot;
/** prop pop: 0 -> 1.15 -> .96 -> 1 over ~9 frames at 30 fps */
export const pop = (t, d = .3) => { const u = t / d; if (u <= 0) return 0; if (u < .4) return 1.15 * easeOutQuint(u / .4); if (u < .7) return mix(1.15, .96, easeInOutSine((u - .4) / .3)); if (u < 1) return mix(.96, 1, easeInOutSine((u - .7) / .3)); return 1; };
/** camera trauma: deterministic noise that decays */
export const dampedTraumaShake = (t, decay = 7) => { if (t < 0) return [0, 0, 0]; const a = Math.exp(-decay * t); return [a * Math.sin(t * 71), a * Math.sin(t * 83 + 1.3), a * Math.sin(t * 57 + 2.1)]; };
/** 1 on the beat, decaying: for lights, bloom, exposure */
export const beatPulse = (t, t0, d = .25) => t < t0 ? 0 : Math.exp(-(t - t0) / d * 3);
/** squash after an impact: returns y scale (1 at rest); xz = 1/sqrt */
export const squash = (t, amt = .28) => t < 0 ? 1 : 1 - amt * Math.exp(-8 * t) * Math.cos(26 * t);
export const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
