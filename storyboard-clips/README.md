# Storyboard clips

Short clips made from Director Mode boards with the Broz and Goat rig in `by-goat-studio/`. 1920x1080, 24 fps, drawings on twos. Every frame is a pure function of its number.

| Clip | Picture | Sound | Board | Status |
| --- | --- | --- | --- | --- |
| Mic gag, 5 s | `film.mjs` | `audio.py` | none | draft |
| Chase and crash, 5 s | `film2.mjs` | `audio2.py` | `boards/chase.json` | approved |
| Hole rescue and bum dance, 6 s | `film3.mjs` | `audio3.py` | made in Director Easy | draft |

## Render

Needs Node 20+, Python with numpy, and ffmpeg.

```sh
npm ci --prefix ../by-goat-studio/assets/rig
npm ci
FILM=./film3.mjs node render.mjs out/f3            # all frames
FILM=./film3.mjs node render.mjs out/f3 16,104,128 # some frames
FILM=./film3.mjs node render.mjs out/f3 all 0/6    # one of six parallel parts
python audio3.py                                   # out/foley3.wav
ffmpeg -framerate 24 -i out/f3/f%03d.png -i out/foley3.wav -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -crf 15 -c:a aac -b:a 256k out/clip.mp4
```

`python sheet.py out/f3 out/sheet.jpg 3 640 16,104,128` puts frames on one contact sheet (needs Pillow).

All sound is synthesised in code: no samples, voice or borrowed tunes. Rendered videos are not in the repo.

`boards/chase.json` is a rebuild of the original board. Its notes were written afterwards, and some poses were swapped for newer ones.
