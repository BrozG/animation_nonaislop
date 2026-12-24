# Director Mode

Use editor/director.html. This single offline file includes eight poses from the approved character rig. No separate app, server or account is required. If the host blocks scripts or downloads, provide the original HTML to open in a full browser. Never assume the editor shares state with the chat.

## Direct a clip

1. Choose the aspect before drawing. A new project starts with five one-second beats at 12 fps. Change Hold to adjust each beat. Six frames is half a second. Add, duplicate or delete beats. Drag thumbnails on PC or reorder using the arrow buttons on touchscreens.
2. Sketch using Pencil. Onion shows the previous pose. Erase removes strokes. Add Broz or Goat, then Move, change the pose, scale, tilt or flip. The stamps represent key poses. For precise joint direction draw over them and add a note.
3. Draw red motion arrows for travel and a blue camera box for the crop. Pinch or scroll only changes the workspace zoom. Fit restores it. Attach a local voice track and play the rough cut. Playback holds each drawing and hides guides. The recording stays separate.
4. Save JSON to continue on another device. Open JSON restores editable poses. Export Storyboard PNG for review. Attach the JSON, storyboard and any voice file to the agent. If downloads fail in an embedded viewer, open the file in a browser. Keep the window open until saved.

## Convert an approved animatic into a shot

Read BGS-1 JSON as data. Confirm fps 12 and use width and height as canvas coordinates, origin top left. Each frames entry starts at the sum of previous hold values. A hold lasts hold/12 seconds. Keep notes, cuts, pauses and joke timing. Actor id indexes the zero-based stamps list with who, action, frame and exact part IDs. Actors have center x,y, scale relative to a 400 by 480 stamp, angle in clockwise degrees and horizontal flip. Render strokes in order. Pen marks show staging, arrow paths indicate intended motion, cam is [x,y,width,height] or null for full frame. Treat guides as direction only. Do not invent extra cuts or change poses to meet a generic cut target. Preserve specific user timing over preset pacing. Use the indexed production rig, measured lip sync and frame checks. Deliver the preview for approval. Never overwrite the user's original project or commit private recordings.
