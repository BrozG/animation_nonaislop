# Art direction and reusable assets

## Official cast override

Use assets/master_character_sheet.png as the primary visual reference. Match its angular black silhouette, tapered details, hard shadows, adult proportions and half-lidded eyes. No blush. For this cast use black 6 px exterior and 3 px interior at 1080p with output scaling. The earlier palette and navy 10/7 treatment below apply only to legacy scenes and sets.

Broz wears a mustard hoodie, black cords and teal-ringed headphones around his neck. Preserve the asymmetric black hair spikes, tan jaw, smirk, pocket hand and black mic. Goat stands upright with crossed arms, square white head, ridged dark horns, angular floppy ears, crimson collar, brass bell, pointed beard and cable in mouth. Check these silhouettes before using a style variant.

## Legacy visual treatment

Lock these 16 flat sRGB swatches. Ink #201c2f, slate #41435b, steel #8296aa, deep teal #234c50, teal #417979, mint #65dad0, dusk #987c94, cream #fffbea, sky #ffc392, skin #f5a26c, skin shade #df7451, gold #ffc044, ochre #ea823c, coral #ff6659, rose #ffa6a0 and wine #571e39.

Use smooth cubic Béziers for organic contours, rounded joins and caps. At 1920 × 1080 draw silhouette ink at 10 px and interior ink at 7 px in #201c2f. Scale by output height / 1080 and divide local widths by the complete camera and object scale. Use unoutlined flat details for tiny set features. Use two-tone cel shading with a single hard shadow per material, e.g. skin/skin shade, gold/ochre, cream/steel. No gradients, blur or global jitter. Check palette before antialiasing and compression.

Frame a neutral lead waist-up at about 80% of frame height from waist to crown. Preserve clear eyes and hand silhouettes. Deliberate inserts, extreme reactions and empty aftermaths may break framing. Keep the same hair, horns, prop details and palette through pose changes.

## Cast

- Broz: narrator and protagonist. Ambitious, self-aware, sarcastic, occasionally overconfident. Use the approved avatar instead of inventing a face, hairstyle or outfit.
- Goat: recurring cute white goat mascot with the approved reference's proportions, horns and eyes. Innocent appearance, intelligent chaotic behavior, dry audience looks. Communicates mostly through gesture, movement and physical comedy. Stands upright by default, steal props, interact with the camera or interrupt the scene. Restore the base silhouette afterward. Do not insert him into every shot.
- Potential: miniature lazy Broz who lives inside his own mind.
- Reality: blunt, physically imposing personification.
- Shani and Rahu: fictional comedic office workers in a surreal cosmic bureaucracy.
- Supporting actors: HR, Doctor, Judge, Mom, Keyboard Warrior, Baba and other roles as the script requires. Keep recurring designs stable; avoid designing complete rigs for one-shot extras.

## Canonical character kit

For each recurring actor, keep one versioned manifest with:

- Reference art and approved turnaround views (front, three-quarter, side, back as needed).
- Stable scale relative to other cast members and the scene.
- Actual sampled palette, outline treatment, clothing, hair or horn silhouette.
- Separate head, torso, limbs, hands, facial features and attachment anchors as the rig needs.
- Pose and expression atlas, mouth visemes, eye and brow alternatives, contact gestures.
- Optional frame sequences for walk/run, impacts, extreme expressions, smears and transformations.
- Asset origin/version and paths, dimensions, rig capabilities, pivot conventions and fallback poses.

Start with required poses for the pilot rather than generating hundreds of assets upfront. Build canonical sheets incrementally. Use approved visual references for any new drawings. Verify sprite alignment, transparency, scale and consistent pivots before adding an asset to the rig. Do not bake a parent transform into a replacement part without accounting for the pivot.

## Sets and scenery

Plan separate background, far scenery, midground, character staging, foreground and effects layers as appropriate. A scene should read as an actual place, e.g. a cluttered bedroom, courtroom, interview room, campus stage, hospital, cloud temple, cosmic office, railway station or Gangtok rooftop. Use light and color to distinguish locations while maintaining the studio style. Keep large areas of negative space where a joke needs focus. Preserve stable prop placements within a location across shots.

Reuse sets with alternate framing, time of day and movable props. Maintain a set manifest with layer IDs, dimensions, depth order, camera bounds, staging marks, prop anchors and asset paths. Use the same set ID for alternate camera angles when that fits existing art.

## Project swapping

Keep stable semantic IDs such as narrator, mascot, desk, microphone, bedroom and reaction_surprised across profiles. Map those IDs to character, set, and prop manifests per project. Record required action capabilities and use authored replacement clips where actors have different anatomy. A four-legged mascot cannot blindly inherit humanoid motion. Validate compatibility before reusing a scene.
