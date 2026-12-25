---
name: by-goat-studio
description: Direct and implement consistent hand-drawn 2D animated comedy using Three.js. Use for Director Mode, sketch animatics, BGS-1 clip projects, By Goat Studio episodes, Hindi/Hinglish animated storytelling, Broz and Goat characters, reusable character rigs, illustrated scenery, surreal comedy, voice-led storyboards, scene choreography, animation previews and exports, or adapting the same animation workflow across projects.
---

# By Goat Studio

Create expressive, original animated stories using reusable 2D artwork in a Three.js scene. Prioritize funny character acting, coherent visual identity, readable scenery, unexpected physical comedy and a sustainable weekly production workload.

## Approved leads

Use [the master drawing](assets/master_character_sheet.png) as the primary design for Broz and Goat. For locomotion load [movement](references/movement.md) and reuse [the shared rig](assets/rig/actors.mjs). Consult [the style sheet](assets/style-index.html) only for requested variants. The four challenge grids are explorations and never replace the master.

## Studio defaults

Before drawing or rendering, apply the locked palette, screen-space ink and composition in [art direction](references/art-direction.md). For action, load [shot direction](references/comedy.md) and block cuts and physical consequences in frames before interpolation. Use the same rules across Claude and Codex. Follow explicit scene overrides. Verify the uncompressed source colors, line widths at every zoom, cut count, contacts and final hold. Report deviations.

## Required frame review

Before any frame enters a final video, follow [the five visual checks](references/frame-review.md). Score thumbnail readability, directional light, controlled color, readable shadows and depth independently, 1–5. Require at least 4 in every category on every frame. Inspect actual images and run [the release check](scripts/frame_gate.py) on each complete output sequence. A draft can be used for review. Never label unchecked footage final.

## Start with the project

- Inspect the working repository, package manifest, installed Three.js version, existing rendering and capture tools, assets, rigs and scene conventions. Follow existing project instructions.
- Work with the user's JavaScript or TypeScript stack. Preserve working code and established interfaces. If starting fresh, suggest a minimal Three.js setup and build a small runnable scene before expanding the engine.
- Use approved artwork, character manifests and palettes already in the project. Do not replace or regenerate established designs without a request. Follow the mandatory atlas workflow for missing parts.
- Keep the studio's creative rules portable. Separate scene timing and casting from geometry, textures, rigs, backgrounds and effects. Rebind assets through stable IDs so alternate profiles can reuse the same scene logic.
- Refer to [Three.js architecture](references/threejs.md) for implementation, [art direction](references/art-direction.md) for characters/scenery and [comedy and shot direction](references/comedy.md) for acting.
- Copy only useful templates from assets/ into the project and adapt to its conventions. Do not overwrite existing configuration or treat the example interfaces as already installed APIs.

## Production sequence

1. Extract the dialogue, premise, setup, escalation and payoff. Keep the user's original facts, voice and Hinglish phrasing. Mark invented skits as dramatizations when needed.
2. Record or obtain the dialogue audio before final timing. If audio is missing, use a provisional animatic and label estimated timings. Do not manufacture a transcript or completed lip sync.
3. Break the scene into shots. Specify actor intent, gaze, pose changes, prop interactions, camera framing, sound cues and a timed setup/payoff. Keep a purposeful quiet beat when it helps the joke.
4. Reuse existing rigs, expression atlases, scenery, clips and props. Add minimal new assets for a shot when reuse compromises the silhouette or comic timing.
5. Implement a deterministic shot timeline with repeatable frames, explicit starting state and safe reset after exaggerated poses. Resolve asset IDs from the selected profile.
6. Preview the actual animated scene at modest resolution. Inspect posing, continuity, timing, layer ordering, facial registration, lip sync, clipping, sliding, missing textures and composition. Use available project commands and render tools. If previewing is unavailable, report what was not visually verified.
7. Fix problems, run the required frame review, and encode only the approved sequence. For code-only requests, supply the review steps with the render instructions. Reuse useful actions in future episodes.

## Rules of animation

- Use drawn key poses, textured sprite/plane artwork, layered 2D body parts and occasional custom frame sequences for extreme reactions. Retain recognizable silhouettes and colors when exaggerating.
- Build on anticipation, pose-to-pose blocking, strong silhouettes, holds, asymmetry, overshoot and follow-through. Avoid automatic idle bouncing, linear floating and repetitive walk/talk loops.
- Make character actions respond to the scene and to other characters. Establish eye contact, weight shifts, hand/prop contacts and readable emotional transitions.
- Use surreal visual surprises in service of a beat: physical impossibilities, abrupt stylization, fourth-wall interaction, miniature worlds, animated objects and background gags. Do not force a joke into every frame.
- Keep every shot visually legible. Stage foreground, midground and background on every shot. Use camera movement only when motivated.
- Make Broz the narrator and protagonist. Treat Goat as a recurring silent or minimally verbal companion who may hijack a scene, play background jokes, or react with a deadpan look. Preserve the approved mascot design and allow quieter episodes where Goat is absent.
- Prefer original, project-owned or licensed assets and sound. Keep original/outside media clearly identified.

## Working efficiently

Load only the reference needed for the current task. Inspect the relevant scene modules and asset manifest rather than loading the whole episode history. Extend shared utility code when an action recurs, keep episode scenes modular, and use a short scene preview before committing to a long render. Preserve each scene's independently editable audio, timing, cast, set and effects.

## Starting templates

- [Studio profile](assets/studio-profile.json): editable visual defaults and character-to-asset bindings.
- [Shot plan](assets/shot-plan.json): example of a timed five-second opening skit with actor actions and camera cues, independent of the renderer.

Use the profile and shot plan as configuration examples. The character controller is executable.

## Mandatory atlas workflow

Before staging, consult [the numbered index](references/part_atlas_index.md), [motion](references/movement.md) and [directing](references/directing.md). Use assets/rig/actors.mjs with its atlas loader. Every visible body part, pose, phoneme, gesture, leg and foot must use registered artwork. Write the IDs into the shot plan. Keep the no-wire Goat hands separate from cable mouth gags. Never substitute rough geometry or activate pending designs in production.

1. On every new user-supplied rig image, identify actor, category, printed IDs, crop and layout. Save it immediately in the appropriate rig directory, preserving existing versions. Run [registration](references/registration.md), verify the index and runtime, adjust these instructions if the workflow changed, then save the skill and repackage. Report the exact files and ID ranges updated. Clarify ambiguous ownership or ID collisions before overwriting anything.
2. On any missing expression, prop, hairstyle, costume or character, check the available tools immediately. If image generation is available, use assets/master_character_sheet.png and the relevant original sheet to generate matching isolated art on #FFFFFF. Show a preview, await explicit approval, then automatically register, verify and report. Keep unapproved work outside the production registry. Do not quietly omit a required element.
3. Without image generation, immediately provide the filled, copyable prompt in references/registration.md and ask the user to drop the generated image back for registration. Complete independent work while waiting.
4. Apply changes in the writable source project and installed skill where supported. If a host is read-only, return a revised installable ZIP and explain which installation still needs updating. Never claim cross-host synchronization.

## Director Mode — PC and mobile

When asked to open Director Mode, sketch, storyboard or direct a short clip, follow [the editor guide](references/director.md). Offer [the self-contained drawing canvas](editor/director.html) unchanged as an interactive HTML artifact if supported, or deliver the HTML file for a browser. For a simpler editor with more poses, custom characters and video or sound references, offer [Director Easy](editor/director-easy.html) instead. Its boards carry extra fields described in the guide. Never claim that an upload opened an editor. Respect the user's sketch timing, staging and camera. Preview before final rendering.
