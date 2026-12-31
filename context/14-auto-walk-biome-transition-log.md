# Auto-Walk Biome Transition Log

## 2026-12-31 12:35 — Auto-switch landscapes during "Tự dạo" (Auto-walk)

### Request
User asked for the "Tự dạo" (Auto-walk) feature to automatically switch scenes/landscapes after a period of time.

### Decisions & Rationale
1. **Interval**: Set `AUTO_BIOME_INTERVAL = 30` seconds. At `AUTO_WALK_SPEED = 118` px/s across `WORLD_WIDTH = 3600` px, 30 seconds is roughly one full peaceful lap through a biome (~30.5s), allowing the user to take in the scenery and signposts before transitioning.
2. **Order**: Cycles through `BIOME_KEYS` (`meadow` → `desert` → `snow` → `autumn` → `meadow`) so all 4 landscapes are experienced seamlessly without repeating back-to-back.
3. **Gentle mist crossfade**: Added a subtle `.biome-veil` mist overlay (`opacity` transition `0.65s`, tinted per `data-time`: dawn/sunset/night) used exclusively for automatic transitions so the swap feels calm rather than abrupt. Respects `prefers-reduced-motion: reduce`.
4. **Pause & reset rules**:
   - Timer only advances when `state.autoWalk && !state.resting && !keys.left && !keys.right`, so holding movement keys or resting pauses the countdown naturally.
   - Manually clicking a biome button switches immediately and resets `state.autoBiomeTimer` to `0`, giving a full 30s stay in the newly chosen landscape.
   - Turning off "Tự dạo" resets the timer and cancels any in-flight fade transition.
5. **Subtle visual feedback**: Added a thin `2px` bottom progress line inside `#btn-autowalk` driven by `--auto-progress` so users can quietly sense when the next landscape will arrive without adding extra UI text or clutter.
6. **i18n**: Updated `autoTitle` tooltip in both VI and EN (plus initial `title` attribute in `index.html`) to mention the 30-second auto-switch.

### Verification
- `node --check app.js` passed with no syntax errors.
- Confirmed `git diff` is minimal and localized to `index.html`, `styles.css`, and `app.js`.
- Note: Interactive visual runtime check in browser was not executed in this turn.
