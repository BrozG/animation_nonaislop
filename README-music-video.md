# Dhaka Topi Mailo: 45 s music video

Three.js film starring the Broz and Goat atlas from `by-goat-studio/`. Every frame comes from `updateScene(timeInSeconds)`.

```sh
npm install
npm run dev        # player with HUD: scrub, 0.25x / 0.5x / 1x, Final / Clay + wire / Lighting only
npm run build
node tools/render.mjs stills 0.5,24.2      # out/stills
node tools/render.mjs film                 # out/chunks, 150 frames each; rerun to resume
```

Set `CHROME` if Chrome is not at `/usr/bin/google-chrome`. Join the chunks with ffmpeg's concat demuxer, then add `public/audio/song.m4a`.

| Block | Time | What happens |
| --- | --- | --- |
| 1 | 0.0–8.0 | Crossroads: danda or mutu? They climb the hill, then dive into the heart |
| 2 | 8.0–12.6 | Goat pokes the heart marked NACHUNE. Broz catches it |
| 3 | 12.6–16.5 | "Trust me": two cloth wipes, then the trust fall Goat steps out of |
| 4 | 16.5–22.5 | The topi lands in mud. Her shadow washes it on a sheet, then she leaves by jeep |
| 5 | 22.5–32.2 | One tear falls in silence and opens the portal. He washes the topi with tears |
| 6 | 32.2–45.0 | Dance floor, goat in a shawl, goat crowd, and the topi goes back in the mud |

Lighting: one cool source per scene (moon, heart, lit sheet or stage lamp). Its `hue` in `PALETTES` sets the colour of the whole frame, captions included.

Where to change things: shots and acting in `src/timeline.js`, palettes in `src/lookdev/lightingRig.js`, callouts in `src/hud/captions.js`, character posing in `src/hero/cast.js`.

New song: `python3 tools/envelope.py <file>` rewrites `src/assets/audio-envelope.json`. Without that file, `audioSync.js` uses a synthetic curve.
Shot times in `timeline.js` are set by hand to this recording.

The song is not in this repo: put it at `public/audio/song.m4a` for sound in the player. The beat sync works without it.
