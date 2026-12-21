# Landmark development

GitHub Pages serves this folder directly. No build or package installation is required.
For local development, run `python -m http.server 8000` at the repository root and visit
http://localhost:8000/. The source homepage fetches relative files, so use **Save offline copy**
for a standalone HTML file. This download embeds all models and any custom quizzes.

## Where to edit

- `index.html` contains the cards, loading and exit behavior, custom diagram editor, and offline export.
- `engine/layout.html` and `engine/viewer.css` control the quiz layout.
- `engine/game.js` handles attempts, timer, notes, scoring, review, rotation, and zoom.
- `engine/renderer.js` decodes geometry, projects it onto the canvas, and caches visible regions.
- `quizzes/<bone>.json` contains labels, explanations, anchor coordinates, preferred views, and credits. Keep labels, facts, side, and anchor in matching order. The mixed round reads these lists from radius and ulna.
- `quizzes/<bone>.js` defines the surface regions, view presets, and camera focus. The three forearm modes use forearm.js.
- `models/<bone>.json` stores the three original base64 buffers. Positions are little-endian signed 16-bit triples in units of 1/64, normals are signed bytes scaled by 125, and faces are little-endian unsigned 16-bit triangle indices.

## Adding a bone

Use an existing quiz with similar geometry as a template. Add the model, configuration, and view code with matching lowercase filenames. Verify redistribution rights and keep source credits in the quiz. Add a homepage card with class specimen and ID play3 followed by the bone name. Update the unique target count and check the card layout. The loader and offline exporter discover cards automatically.

## Before merging

1. Check that the homepage requests no files from models/. Open each quiz and check its network requests.
2. On desktop and mobile, select every study item and check the highlighted surface and notes. Verify the mixed forearm views show both bones.
3. Test a wrong guess, retry, score, review, and exit. Cancel an exit once. Switch quizzes during loading.
4. Download an offline copy, disconnect, and open a quiz from the downloaded file.
