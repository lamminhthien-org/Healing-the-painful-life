# 82 — Outside Click/Tap Close & iPhone HUD Wake Fix

**Date:** 2027-01-02 10:00

## Issues Reported
1. Sound, mood, music, biome, weather, and other popover menus did not automatically close when clicking or tapping outside them.
2. On iPhone, tapping the screen while the HUD was auto-hidden (`html.is-hud-idle`) did not reveal the menus/buttons; users had to swipe slightly first.

## Root Causes
1. `PanelShell.jsx` and trigger buttons called `e.stopPropagation()`, and `gameLoop.js` closed panels on `Escape`, but there was no global `pointerdown` / outside-click handler calling `useGameStore.getState().closePanel()`.
2. `gameLoop.js` only attached `resetHudIdle()` to `window.pointermove`. On iOS Safari, a stationary tap does not emit `pointermove` — only a slight swipe does.

## Changes
- `src/engine/gameLoop.js`:
  - Added `onPointerDown(e)` that calls `resetHudIdle()` and closes `activePanel` if the tap/click target is outside `.hud-panel, [aria-controls^="panel-"], .music-bar-step`.
  - Added `onTouchStart()` calling `resetHudIdle()` as a reliable wake fallback on touch devices (iPhone).
  - Registered and cleaned up both `pointerdown` and `touchstart` listeners with `{ passive: true }`.

## Reasoning & Edge Cases
- Using `pointerdown` instead of `click` gives immediate response on both desktop and iOS Safari (including taps on `<canvas>`), and avoids accidentally closing a panel when starting a scroll/drag inside it and releasing outside.
- Excluding `[aria-controls^="panel-"]` prevents `pointerdown` from closing a panel right before the trigger button's `onClick` toggles it back open.
- Excluding `.music-bar-step` lets users skip tracks without dismissing the audio panel.
