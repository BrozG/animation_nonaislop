# Director Easy source

`../director-easy.html` is the file to open. It is built, so edit `src.html` and run:

```sh
python build.py
```

`stamps.json` holds the 18 extra poses. To redraw them, run `node stamps.mjs` in `../../assets/rig` (after `npm ci` there), then build again. The eight original poses are read from `../director.html`.
