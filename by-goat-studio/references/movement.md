# Atlas locomotion

Use the full assets directory with its relative paths intact. Serve browser builds over HTTP. For Node, run npm ci in assets/rig with the supplied lockfile. Import THREE from your scene. Use a Canvas2D context directly or display it as a THREE.CanvasTexture, marking needsUpdate after drawing.

```js
import * as THREE from 'three'
import {loadAtlas,createActor} from './assets/rig/actors.mjs'
const atlas=await loadAtlas()
const goat=createActor(THREE,'goat',{atlas,view:'threeQuarter'})
goat.root.position.set(300,900,0)
goat.pose({EYES:2,MOUTH:1}).move('walkCycle',1,1)
goat.lipSync([{start:0.25,end:0.5,mouth:'A'}])
goat.seek(7/12).draw(ctx)
```

Only use approved sheets. loadAtlas() blocks pending parts. When a draft is pending, use {includeDraft:true} only for an explicitly identified preview. A waistUp:true actor skips the lower body. For a full shot requiring a missing part, follow the approval workflow. Share one atlas. Actor creation needs the loaded atlas. Use view 'profile' or 'threeQuarter', direction 1 or -1, root.scale.setScalar for size, and inPlace:true only with external travel. The origin is the ground between the feet, Y down. Each seek uses absolute seconds since action start.

## Controls

Use printed numbers, including offsets. See part_atlas_index.md. actor.pose merges overrides. Set a key to null to restore its default. HEAD, EYES, MOUTH, CHEST, HIPS, HANDS, ARMS, LEGS and FEET select parts. Use leftHand/rightHand, leftLeg/rightLeg, leftFoot/rightFoot, leftArm/rightArm to override a single corresponding part. Goat ARMS 1–3 are crossed pairs. For a crossed pose use the walking default or composite the pair once with atlas.get. Select side-specific single arms for moving shots. Broz sleeves come from the frontal hoodie side crop, with sleeve for custom overrides. Goat's hand overlay is for close acting. For exact composite poses such as the two-leg brace or crossed-hoodie pose use atlas.get(actor,category,id) as one sprite in place of the entire affected group. Do not double those limbs. Use hideFace on rear views. Check the painted result for offsets on extreme shapes. Actor.used lists resolved IDs after draw.

Lip sync accepts timed events with numeric mouth IDs or A E O M B P for both, plus I U F V L TH S Z CH SH for Broz. Use measured vocal timings. Other sounds need approved IDs. Rest returns to the selected mouth. Use Goat mouth 2, 3 or 27 for the attached cable. Never add wires to its arm sheet.

## Timing

Quantize Math.floor(t * 12) / 12. Hold each tick twice at 24 fps. Left and right two-link legs have opposite phases, planted X compensation during stance and independent shoe or hoof cells. Two contact ticks apply 1.06 horizontal and 0.92 vertical scaling. Two ticks later the hair, strings, headphones, ears and bell follow the bounce using local sprite offsets. These are regions baked into atlas cells, not separate original layers. Preview new sheet silhouettes and adjust crop weights before release.

- walkCycle(direction,swagger) takes 12 ticks with microphone swing and folded Goat arms.
- sneakCycle(direction) takes 16 ticks with high knees and crouch.
- panicRun(direction) takes six ticks with a 35° lean.
- slapstickLaunch(direction) tumbles for 12 ticks. Apply actor.shake once to the camera on landing. The last three actions unlock both arms.

Run node check.mjs and node smoke.mjs from assets/rig. For visual QA use node smoke.mjs --png or node preview.mjs all from a working copy. Add --draft only for review. Check every shot with references/frame-review.md before release.
