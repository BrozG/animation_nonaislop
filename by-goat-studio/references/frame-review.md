# Five checks before the final cut

Review the actual opaque, composited frames including effects, lettering, grading and crop. Review each output ratio separately. Draft renders are welcome, but only approved frames may enter the final video. Each dimension needs an independent integer from 1 to 5. The lowest score decides. A 5/5/5/5/3 fails. Missing evidence or unreviewed frames block approval.

## Judge what is visible

Start with the thumbnail alone, without audio or a script. Record the subject and action you actually see. Then compare the intended beat, grayscale and full-size image. Check adjacent frames for continuity. Do not assign scores from source code, prompts or numerical measurements alone.

| Category | 4 — minimum for release | 5 — exceptional | At most 3 and repair |
| --- | --- | --- | --- |
| Thumbnail | At 160 px on the long edge, the intended subject and action or reaction are clear at a glance. | Eye line, pose and prop contact communicate the joke instantly, even in grayscale. | If detail steals focus, change staging, contrast or relative scale. Retain texture and secondary jokes where they reward a closer look. |
| Light | Name a dominant source direction and show how lit planes and shadows support it. Surroundings usually recede in value and saturation. | The same key shapes face, props and gesture with clear motivated fill or rim light. | Resolve competing bright areas, contradictory shading or an unreadable face. Use one key by default. |
| Color | Concentrate vivid accents on the focal subject or story prop. Target 10–15% of visible frame area, cap actual loud coverage at 15%. | Deliberate restraint guides the eye exactly to the beat. | If vivid areas exceed the cap or pull focus, mute competing surfaces, reframe, or move the brightest accents. Preserve recognizable costume colors. |
| Shadows | Detail relevant to the shot remains legible inside dark shapes. | Selective reflected light or distinct dark values preserve volume and mood. | Lift crushed areas locally or separate dark planes. Pure black ink lines are fine. Check black hair, mic and hoodie folds separately. |
| Depth | Identify foreground, midground and background with overlap, scale, perspective or value separation. | Layers guide attention through space and retain separation during motion. | Resolve tangencies and flattened silhouettes. Add staged props or atmospheric haze behind the subject only where useful. |

Use 3 for a readable idea with a distracting flaw, 2 for a major failure needing restaging and 1 for a missing or contradictory cue. For close-ups use near hand or prop, face and distant field. For an impact frame use near streaks, main silhouette and rear graphic field. For an empty aftermath the debris can be the subject. Every frame still needs all five scores. Intentional low-chroma shots may fall below 10%. A silhouette may conceal incidental detail when the key action and relevant shapes remain clear. Explain such choices in the review. Never use intention to excuse a failed check.

## Run the release check

Use Python 3 with Pillow. Run from the skill root, replacing example paths with fresh project directories. Supply the count from the planned timeline, not from available files. Input filenames end with a zero-based number, e.g. f000.png. Keep every original intact.

```sh
python scripts/frame_gate.py prepare frames review-v1 --count 120
# Inspect each thumbnail and full frame, then fill in review-v1/review.csv.
python scripts/frame_gate.py check frames review-v1 --count 120 --out approved-v1
```

The plain thumbnail is for judging the action. The gray version checks value separation. White in the color mask flags pixels with HSV saturation at least 179/255 and value at least 166/255. This is a visual aid, not a perceptual verdict. Inspect the flagged areas. A small bright bell can attract more attention than a broad muted wall. If the estimate is outside 10–15%, record the discrepancy or low-color intention in color_reason. If actual loud coverage exceeds 15%, score color at most 3.

Keep the first four columns unchanged. Enter five scores, then concise evidence naming action, light direction, accent location, readable shadow detail and three planes. Example evidence: “Goat bites cable • window left • hoodie and bell • jaw distinct in shade • cable / Goat / hillside.” Inspect every unique composition. Reuse a review only for byte-identical holds with unchanged intent and framing, retaining one row per output frame. Never bulk-fill passing scores, average away weak categories or skip cuts, smears and transitions.

On failure read failures.txt, correct the shot, render the affected range and inspect new frames plus joins again. Preserve timing. Never drop bad frames or patch scores to force a pass. Prepare a fresh report after render changes. Export only from the newly approved directory after a successful check. If the visual review cannot be completed, deliver a clearly marked draft and the unresolved frame numbers. Summarize coverage, minimum per category and any repairs.
