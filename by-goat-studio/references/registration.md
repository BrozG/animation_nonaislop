# Updating the atlas

Use a writable copy of this skill. Keep the master and four explorations unchanged. Preserve original PNGs. Never replace a numbered pose silently. Run python scripts/register.py --check from the skill root. For an approved pending sheet run python scripts/register.py --activate drafts/BROZ_LEGS_AND_FEET_50.png once, remove its draft copy after checking, then rerun the tests and package. Never activate it without approval.

For a supplied or newly approved sheet write a temporary spec outside the skill. Example for a new garment:

```json
{"source":"/absolute/Jacket.png","actor":"broz","outfit":true,"cols":1,"rows":1,"cut":1,"labels":["JACKET FRONT"],"categories":["CHEST"]}
```

Run python scripts/register.py /absolute/spec.json followed by python scripts/register.py --check. The script copies the PNG, appends a unique range to assets/rigs/catalog.json and rebuilds references/part_atlas_index.md. Use start to preserve preassigned noncolliding IDs. cut is the fraction of each row above the captions. Use 1 for unlabeled art. Provide one category and title per cell, left to right. Preserve all prior names. Use category PROP or HAIR for independent layers and draw the returned atlas.get sprite at its parent anchor. Check alpha, contrast, new names, articulation and leg seams. Confirm paths and IDs to the user. Repackage after changes and update the installed checkout when writable. Other hosts must import that revision.

Use outfitTheme:{hoodie:'#1F648A',teal:'#A2F2B3'} to recolor Broz's default mustard and teal regions. For a new sheet select CHEST and sleeve by registered IDs. Pass an object {actor:'mom',id:1} instead of a number to borrow a particular cell. Background extras use createActor(THREE,'extra',{atlas,base:'broz',parts:{HEAD:{actor:'extra',id:1}},outfitTheme:{hoodie:'#47638C'}}). Register extra heads under their own name. For recurring cast set actor to a slug like mom, cols and rows to 4, start to 1, and use the layout in assets/rigs/side_characters/layout.md. Only the leads use full multi-sheet sets.

## Missing art prompt

Fill the bracketed fields before offering this prompt. Attach the actual master and closest matching category.

> Using assets/master_character_sheet.png as the design reference, draw [character and exact missing part] for By Goat Studio. Match [specified character proportions, palette, garment or fur and joint angle], tapered black ink and crisp two-tone angular cel shadows. Isolate [count] pieces on solid #FFFFFF in [columns × rows] equal cells, in this numbered order [ID and pose list]. Keep the same registration scale, overlapping rounded attachment caps, generous white gutters and uppercase labels below. No other body pieces, scenery or extra props. Export a high-resolution PNG.

Ask the user to return that image for automatic registration. If tools are available, generate and show the draft directly, then wait for approval.
