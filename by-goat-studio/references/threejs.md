# Three.js implementation

Inspect the installed version and existing code before choosing renderer-specific APIs, extensions or capture methods. Consult version-appropriate documentation if necessary. Prefer native Three.js, JavaScript/TypeScript and the project's established build tools. Do not silently introduce a different engine.

## Architecture

Separate responsibilities:

- Asset registry: resolve logical IDs to versioned textures, atlases, rigs, sets, audio and clips. Cache reusable resources and dispose them at appropriate lifecycle boundaries.
- Character rig: root group, body part hierarchy, local attachment pivots, expression and mouth slots, pose overrides, gaze, prop sockets and explicitly supported actions.
- Set: layered artwork, staging/contact points and camera bounds; deterministic animated environmental elements.
- Timeline: evaluate shot state against time, schedule cues, interpolate local transforms and select discrete pose frames. Support reset and seek.
- Camera: shot framing, cuts, orthographic view, optional parallax, intentional zoom or pan, shake and holds.
- Effects: reusable impact frames, speed lines, smoke, sweat droplets, scribbles, eye pops, soul exit, exaggerated jaw drops and style changes.
- Preview/export: deterministic frame stepping, resolution and frame rate settings, audio alignment and encoding via existing tools.

Use an orthographic camera for flat illustrated staging. Place transparent plane meshes or sprites at deliberate depth layers. For articulated body parts, use a group hierarchy with aligned child planes and local pivots. Use billboards only when suitable; articulated flat models may require controlled plane orientation. Keep alpha edges crisp and prevent transparency/depth artifacts through a consistent layer ordering strategy. Verify color space and alpha handling with the actual renderer. Prefer flat/unlit material treatment where it preserves painted colors. Use authored frame sequences for extreme drawn shapes, rather than stretching a sprite beyond recognition.

Choose normalized or documented world coordinates, consistent scale and a fixed logical stage size. Compose widescreen scenes at 16:9 and reframe vertical shots intentionally for 9:16. Avoid stretching one composition to both ratios.

## Timing

Default proposal: 1920x1080 landscape, 1080x1920 portrait, 24 fps delivery. Animate ordinary pose changes on twos (12 drawing changes/s) where suitable, hold drawings deliberately and use ones for fast actions or camera movement. Frame rate, drawing cadence and audio cues are independent. Use deterministic timeline sampling such as frameIndex / fps for export. Seed any procedural randomness per shot. Do not drive the final render using variable elapsed wall time. Make time seeking reproducible for scrubbing and rerenders.

Audio-first: keep recorded WAV/other source audio, dialogue cues and optional verified phoneme/viseme data separate. Match mouth shapes to actual voice timing when available; retain silence/rest shapes. Use the user's own voice recordings and sound effects as provided. Never claim audio alignment checked when audio is absent.

## Reuse and swapping

Keep scene-level action calls semantic. For example, a scene instructs actor narrator to look at mascot, mascot to bite a prop, then narrator to react. An adapter maps these intent IDs to the actual existing functions or authored clips. The names in this skill are illustrative; implement a minimal adapter only if the project lacks one. Do not assume methods such as eyePop or playReaction already exist. Recast by switching the character binding and validating required capabilities. Use one asset path convention and avoid absolute machine paths.

## Preview and QA

Use the current project's supported dev server and render/capture pipeline. Make a 5-15 second pilot first. Inspect actual frames near anticipation, contact, peak reaction and recovery. Check framing, silhouette, gaze, hands/hooves attached correctly, feet planted, open/closed mouth timing, prop scale and occlusion. Scrub through shot transitions for resets. Compare frames at the same timestamp after seeking. Inspect both normal resolution and mobile safe framing. Test the available run/build commands, and explain any unresolved errors or unavailable visual/audio preview.
