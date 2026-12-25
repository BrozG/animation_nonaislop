# Church Road

A 44 s, 1080x1920, 30 fps reel. Vanilla three.js + Vite. Every frame is a pure function of time.

## Run

```
npm install
npm run dev
```

Space plays, the arrow keys step one frame, H hides the panel. Red ticks on the scrubber are the song's beats.

## Export

```
npx vite build
npx playwright-core install chromium-headless-shell
node scripts/capture.mjs
ffmpeg -i out/video.mp4 -i public/audio/no-music.m4a -c:v copy -c:a copy -shortest out/church-road.mp4
```

- Stills: `node scripts/capture.mjs --stills 1.3 5.9 34.4`
- Part of the film: `node scripts/capture.mjs --from 990 --to 1080 --out out/yes.mp4`
- No GPU: `ANGLE=swiftshader node scripts/capture.mjs`
- Your own capture script can call `window.__renderFrame(i)` and read `window.__VIDEO_META__`.

## Where things are

| File | What it holds |
|---|---|
| `src/config.js` | size, fps, `BEAT_TIMES` (every hit, in film time), palette |
| `src/sync.json`, `src/sync.js` | the song grid (105.81 BPM, measured from the track; beat 0 at 1.486 s) and the pins that move every hit onto a beat |
| `src/words.js` | every spoken word with its start and end time |
| `src/timeline.js` | the choreography: camera, goat, props, light, effects |
| `src/actors/hero.js`, `npc.js` | the goat; the people |
| `src/scenes/doors.js` | the connected openings, the palace hall, the full-size church, rooms |
| `src/scenes/` | the road (1910-1936), Christmas night, props |
| `src/materials.js` | physical materials without outlines, wet road and polished floor reflections, grass, blueprint state |
| `src/effects/postProcessing.js` | mirror pass for reflections, next-place pass, depth of field, contact shadows, light shafts, bloom, motion blur, grade |
| `src/overlay.js` | callouts, stamps, captions, progress bar |
| `scripts/mix.py` | voice and sound effects; add your own copy of the song: `python3 scripts/mix.py song.wav` |

New song: change `bpm` in `src/sync.json` and re-pin the hits. New voice take: update `words.js` too.

Fonts: Outfit and Figtree (SIL Open Font License).

## How the doors work

Each place is a station on the road. `F[k]` in `sceneA.js` is the opening from place k-1 to place k. While it is open, the next place is drawn first from the same camera with its own light and sky, and shown inside the opening. When the camera passes through (`X[k]` in `timeline.js`), that place becomes the scene.

## Adding the real church photo

Put it in `public/photos/`, add it to the `photos` list in `src/main.js`, and place it with `D.pictureDoor()` in `src/scenes/sceneA.js` or `P.photoBoard()` in `sceneB.js`.

## Photo credits

Cropped in the reel. Bundesarchiv, Bild 135-KB-01-086 / CC-BY-SA 3.0. Bild 135-BAI-02-17 / Beger, Bruno / CC-BY-SA 3.0. Bild 135-S-02-22-05 / Schäfer, Ernst / CC-BY-SA 3.0. All 1938, via Wikimedia Commons.
