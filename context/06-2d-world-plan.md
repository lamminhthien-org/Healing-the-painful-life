# 06 — Peaceful 2D Side-Scrolling World Plan

**Timestamp:** 2026-12-31 12:11 (+07:00)

## 1. Core Idea
Transition from static background photos to a **2D side-scrolling game world** evoking the familiar feel of Mario / Sonic — **but completely peaceful**:
- **No** enemies, **no** combat, **no** HP/lives, **no** game over, **no** scoring or time pressure.
- Just **walking, gentle jogging, playful jumping, and stopping to rest or sip coffee/sleep** alongside the capybara across multi-layered parallax natural worlds.

## 2. Technical Principles (Preserving All Constraints)
- **No heavy code-drawn graphics / no procedural Canvas**: Every character, sky, mountain, tree, and ground tile is **downloaded from free open 2D game asset sources** (MIT / CC0):
  - **Character**: MIT sprite sheets available from `JuKaCo/capibara-pet-for-VSC`:
    - `walk_sheet.png`, `run_sheet.png`, `jump_sheet.png`, `sleep_sheet.png`, `coffee_sheet.png`, `celebrate_sheet.png`
    - Optional flying condor friend overhead: `media/condor/fly_sheet.png`, `sunbathe_sheet.png`
  - **Parallax scenery & ground**: CC0/MIT PNG layers (sky, clouds, distant mountains, hills, tree lines, grass/dirt ground) from OpenGameArt / Kenney.nl / GitHub MIT.
- **Smooth, ultra-light 60fps rendering**: GPU-composited DOM/CSS (`transform: translate3d(...)`, `image-rendering: pixelated`, `steps(...)`).
- **Gentle integration with existing relaxation tools**: Retain the Web Audio API ambient mixer, breathing orb, dim/night mode, and short roadside messages (e.g., wooden signposts/lanterns carrying gentle notes as you walk past).

## 3. Simple Controls (Desktop & Mobile)
- `← / →` or `A / D`: walk left / right (hold `Shift` for a gentle Sonic-style jog).
- `Space` / `↑` / `W`: playful soft jump (no fall penalty).
- `S` / `↓`: rest / sleep or pause with a warm drink.
- On mobile: minimal translucent touch buttons in the bottom corners (`◀`, `▶`, `↑`, `☾`).
- **Auto-walk (`Tự dạo`) mode**: toggle on to simply sit back and watch the world drift by like a living wallpaper.

## 4. Atmospheric Touches (Optional)
- Collect floating **fireflies / autumn leaves / stars** along the path (they simply glow and trigger a very soft wind-chime sound — optional, no high scores).
- Switch time of day / mood: Dawn forest lake, Sunset meadow, Moonlit ocean night.

## 5. Confirmed Decisions (2026-12-31 12:12 +07:00)
1. **Fully replace `index.html`** with the peaceful 2D side-scrolling world.
2. **Art style**: **Bright flat-vector Cartoon / Mario-style**, downloaded from **Kenney.nl** CC0 asset packs (or CC0/MIT mirrors on GitHub / OpenGameArt). No heavy code-drawn graphics or procedural Canvas.
3. **All 4 selected features included**:
   - **Auto-walk (`Tự dạo`)** for tired days when the user just wants to watch the scenery.
   - **Floating fireflies / stars** that burst into soft light + gentle Web Audio chime on touch (no scoring).
   - **Roadside wooden signposts / lanterns** displaying short, compassionate notes when walking nearby.
   - **Time-of-day switcher**: Dawn / Sunset / Moonlit Night.
4. Keep the relaxation utilities tucked neatly in the UI: Web Audio API ambient mixer, breathing orb (`4-4-6` / `4-6`), thought release (`Buông bỏ`), dim/night toggle, and discreet support info button (`i`).
