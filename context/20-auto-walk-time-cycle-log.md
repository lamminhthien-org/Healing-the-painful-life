# Auto-Walk Time-of-Day Cycle Log

## 2026-12-31 12:56 — Cycle dawn → sunset → night within each biome before advancing

### Request
User requested that during "Tự dạo" (Auto-walk), each stage/biome should loop through `Bình minh` (dawn), `Hoàng hôn` (sunset), and `Đêm trăng` (night) before moving on to the next stage/biome, then push the code.

### Decisions & Rationale
1. **Shared sequence constant**: Added `TIME_KEYS = ['dawn', 'sunset', 'night']` next to `BIOME_KEYS` so both auto-progression and `data-time` validation share one source of truth.
2. **Progression order**:
   - On each biome, auto-walk advances every `AUTO_BIOME_INTERVAL` (30s): `dawn` → `sunset` → `night`.
   - Only after completing `night` does it transition to the next biome in `BIOME_KEYS` (`meadow` → `desert` → `snow` → `autumn` → `meadow`) and reset the time of day to `dawn`.
   - If the user starts auto-walk on a later time of day (e.g., `sunset`), it continues forward (`sunset` → `night` → next biome at `dawn`).
3. **Unified gentle mist transition**: Extracted `runAutoTransition(applyNext)` from `setActiveBiome` so time-of-day transitions and biome+time transitions both reuse the existing `.biome-veil` crossfade (respecting `prefers-reduced-motion: reduce`). When advancing biome after `night`, both `applyBiome(nextBiome)` and `applyTime('dawn')` run inside the same veil callback so there is no double-fade or visual flicker.
4. **Manual control resets timer**: Extracted `applyTime(time)` and `setActiveTime(time, { withTransition })` mirroring `setActiveBiome`. Manually clicking a time pill updates `data-time` and button states immediately, clears any pending fade, and resets `state.autoBiomeTimer` to `0` for a full 30s stay.
5. **Tooltips & cache busting**:
   - Updated `autoTitle` in both VI and EN (`app.js`) and initial `title` in `index.html`.
   - Bumped `app.js?v=20261231c` → `app.js?v=20261231d` in `index.html`.

### Verification
- `node --check app.js` passed with no syntax errors.
- Confirmed `git diff` is minimal and scoped to `app.js`, `index.html`, and `context/`.
