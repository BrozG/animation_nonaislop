// Preview only. H hides the panel, Space plays, arrows step a frame. The voice is the clock while playing.
export function createHUD({ draw, fps, duration, beats, bpm }) {
  const el = document.getElementById('hud'), audio = new Audio('./audio/no-music.m4a'); audio.onerror = () => { audio.src = './audio/voice.wav'; audio.onerror = null; };
  el.innerHTML = `<button id="pp" aria-label="Play or pause">Play</button><div id="tr"><input id="sc" type="range" min="0" max="${Math.round(duration * fps) - 1}" value="0" aria-label="Frame"><div id="bm">${beats.map(b => `<i style="left:${b / duration * 100}%"></i>`).join('')}</div></div><output id="tc"></output>`;
  const sc = el.querySelector('#sc'), tc = el.querySelector('#tc'), pp = el.querySelector('#pp'); let f = -1;
  const show = n => { if (n === f) return; f = n; draw(n / fps); sc.value = n; tc.textContent = `f${n}  ${(n / fps).toFixed(2)}s  ${bpm} BPM`; };
  const toggle = () => { audio.paused ? audio.play() : audio.pause(); pp.textContent = audio.paused ? 'Play' : 'Pause'; }; pp.onclick = toggle; sc.oninput = () => { audio.currentTime = sc.value / fps; show(+sc.value); };
  addEventListener('keydown', e => { if (e.code === 'Space') { e.preventDefault(); toggle(); } if (e.key === 'h' || e.key === 'H') el.hidden = !el.hidden; const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { audio.currentTime = Math.max(0, (f + d) / fps); show(Math.max(0, f + d)); } });
  const loop = () => { if (!audio.paused) show(Math.min(Math.round(duration * fps) - 1, Math.floor(audio.currentTime * fps))); requestAnimationFrame(loop); }; show(0); loop();
}
