# Text box preference storage

- Added `calm_world_text_boxes` in local storage for the floating text box enabled state.
- The game store reads the saved value on startup and writes changes through `setTextBoxes`.
- The game loop uses the stored setting by default; an explicit `textBoxes` URL parameter still takes precedence.
- Checked changed JavaScript files with `node --check`.
