// Everything you'd want to tune lives here. The voice is the master clock; the music grid (BPM) fills the gaps between words.
export const W = 1080, H = 1920, FPS = 30, DURATION = 1318 / 30, BPM = 105.8127;
export const TOTAL = Math.round(DURATION * FPS);
export const beat = n => n * 60 / BPM;                       // length of n beats
export const grid = (t, div = 2) => { const s = 60 / BPM / div; return Math.round(t / s) * s; };   // snap to 1/8 (div 2) or 1/16 (div 4)

// Custom BEAT_TIMES override: every hit sits on the word that names it (seconds, from forced alignment of the voice).
export const BEAT_TIMES = {
  impact: .34, rip: 1.47, touch: 1.9, ghostBreak: 1.98,
  l2: 2.74, paper: 4.06, no: 5.77,
  l3: 6.45, slam: 6.97,
  l4: 8.59, lift: 10.11, mary: 10.7, maryName: 10.88,
  l5: 12.48, pops5: [12.65, 12.97, 13.22, 13.56, 13.79, 14.01],
  l6: 14.73, no6: 15.44,
  l7: 16.83, pops7: [17.24, 17.57, 17.83, 18.03], girl1: 18.24, girl2: 18.44, png: [19.8, 19.98, 20.07], board: 19.57,
  l8: 21.01, gate: 21.73,
  l9: 22.87, glow: 23.65,
  l10: 25.12, ask: 26.42,
  l11: 28.12, letters: 28.12, files: 28.74, land: 29.43, wipe1: 30.55, y34: 30.67, y35: 31.23, wipe2: 32.16,
  l12: 32.42, yes: 33.84,
  l13: 35.16, rush: [35.3, 37.35], open: 37.4, through: 38.45,
  l14: 39.03, whip: [38.95, 40.3], doors: 40.62, leap: 42.72,
};
export const PAL = { cream: '#f6ead2', gold: '#ffc23a', red: '#d8402f', ink: '#1a1210', green: '#3f8f5a', night: '#141a3a', rose: '#e8788a' };
