"""Song -> src/assets/audio-envelope.json: {fps, beats, frames:[{bass,mid,high,onset,mouth}]}.
python3 tools/envelope.py public/audio/song.m4a"""
import sys, json, subprocess, tempfile, os
import numpy as np, librosa
FPS = 30
src = sys.argv[1]; wav = tempfile.mktemp('.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '22050', wav], check=True)
y, sr = librosa.load(wav, sr=22050); os.remove(wav)
n = int(round(len(y) / sr * FPS)); hop = 256
H, P = librosa.effects.hpss(y)
f = librosa.fft_frequencies(sr=sr, n_fft=2048)
S = np.abs(librosa.stft(y, n_fft=2048, hop_length=hop)); V = np.abs(librosa.stft(H, n_fft=2048, hop_length=hop))
t = librosa.times_like(S, sr=sr, hop_length=hop); T = np.arange(n) / FPS
def band(M, a, b):
    e = M[(f >= a) & (f < b)].mean(0); e = np.interp(T, t, e); return np.clip(e / np.percentile(e, 97), 0, 1)
on = librosa.onset.onset_strength(y=P, sr=sr, hop_length=hop); on = np.interp(T, librosa.times_like(on, sr=sr, hop_length=hop), on)
on = np.clip(on / np.percentile(on, 98), 0, 1)
bass, mid, high, voc = band(S, 30, 160), band(S, 300, 2500), band(S, 4000, 10000), band(V, 350, 3400)
for i in range(1, n): bass[i] = max(bass[i], bass[i-1] * .80); on[i] = max(on[i], on[i-1] * .72)
vf = (f > 350) & (f < 3400)
cen = np.interp(T, t, (V[vf] * f[vf, None]).sum(0) / (V[vf].sum(0) + 1e-6)); lo, hi = np.percentile(cen, [20, 80])
mouth = []
for i in range(n):                       # drawn on twos of 12 fps, like the rig
    k = int(int(i / FPS * 12) / 12 * FPS); v = voc[min(k + 1, n - 1)]; c = (cen[k] - lo) / (hi - lo)
    mouth.append('M' if v < .16 else 'O' if c < .15 else 'E' if c > .85 else 'A' if v > .38 else 'E')
_, beats = librosa.beat.beat_track(y=y, sr=sr, units='time')
R = lambda a: round(float(a), 3)
json.dump({'fps': FPS, 'beats': [R(b) for b in beats], 'frames': [
    {'bass': R(bass[i]), 'mid': R(mid[i]), 'high': R(high[i]), 'onset': R(on[i]), 'mouth': mouth[i]} for i in range(n)]},
    open('src/assets/audio-envelope.json', 'w'), separators=(',', ':'))
print(n, 'frames', len(beats), 'beats', {m: mouth.count(m) for m in set(mouth)})
