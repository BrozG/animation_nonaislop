// {bass, mid, high, onset, mouth, beat, bar} at any time. Reads src/assets/audio-envelope.json when it
// exists, otherwise a synthetic build-up / silence / drop curve on the same clock.
const found = import.meta.glob('../assets/audio-envelope.json', { eager: true, import: 'default' });
const env = Object.values(found)[0] ?? null;
const BPM = 123.5, BEAT = 60 / BPM;
export const beats = env?.beats ?? Array.from({ length: 92 }, (_, i) => 0.63 + i * BEAT);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

function synthetic(t) {
  const quiet = (t > 22.4 && t < 24.05) || (t > 37.5 && t < 39.35);
  const gain = quiet ? 0.04 : t < 16 ? 0.45 + t * 0.022 : t < 22.4 ? 0.5 : 1;
  const p = ((t - 0.63) / BEAT % 1 + 1) % 1, hit = Math.exp(-p * 5);
  return { bass: gain * hit, mid: gain * (0.5 + 0.3 * Math.sin(t * 5)), high: gain * Math.exp(-((p * 2) % 1) * 6), onset: gain * Math.exp(-p * 9), mouth: ['A', 'E', 'O', 'M'][Math.floor(t * 6) % 4] };
}
// index of the last beat at or before t, and how far into it we are (0..1)
export function beatAt(t) {
  let i = -1; while (i + 1 < beats.length && beats[i + 1] <= t + 1e-4) i++;
  const a = i < 0 ? beats[0] - BEAT : beats[i], b = beats[i + 1] ?? a + BEAT;
  return { i, phase: clamp((t - a) / (b - a)), pos: i + clamp((t - a) / (b - a)) };
}
export function audioAt(t) {
  const b = beatAt(t);
  let s;
  if (!env) s = synthetic(t);
  else {
    const x = clamp(t * env.fps, 0, env.frames.length - 1), i = Math.floor(x), k = x - i;
    const A = env.frames[i], B = env.frames[Math.min(i + 1, env.frames.length - 1)], m = (a, c) => a + (c - a) * k;
    s = { bass: m(A.bass, B.bass), mid: m(A.mid, B.mid), high: m(A.high, B.high), onset: m(A.onset, B.onset), mouth: A.mouth };
  }
  return { ...s, beat: b, pulse: Math.exp(-b.phase * 4.5) * clamp(s.bass * 1.4) };
}
export const source = env ? 'audio-envelope.json' : 'synthetic curve';
