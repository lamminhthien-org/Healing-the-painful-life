# 72 — iPhone Background Track Recovery

## 2027-01-02 06:32

### Problem

On iPhone, HTML `<audio>` playback could continue to the end of a track while the browser tab or app was in the background, but Safari could fail to deliver a reliable `ended` event to advance to the next track. The player could then appear to stop after one song.

### Root Cause

The transport logic relied too heavily on `ended` alone. iOS background scheduling can delay or suppress some media events, while track switching and recovery also depend on the tab becoming visible again.

### Fix

- Added a shared `handleMusicDeckEnd()` guard so `ended`, `timeupdate`, and watchdog paths cannot advance the same track twice.
- Added a duration-based end watchdog that activates from `loadedmetadata` / `durationchange`.
- Added `timeupdate` detection just before the track duration.
- Added background resumption logic for the active music, ambient, and weather decks.
- Wired visibility recovery to the existing game-loop `visibilitychange` handler.
- Added `pageshow` recovery and a Media Session background recovery state.

### Verification

- `node --check src/engine/audioEngine.js`
- `node --check src/engine/gameLoop.js`
- `npm run build`

## 2027-01-02 06:33

### Follow-up: Return-to-App Silence

Safari/iOS can leave an unlocked deck in a resumed-but-paused state, or discard an active deck's `src` after suspension.

- Added first-gesture unlock/ensure listeners for `pointerdown`, `touchend`, and `keydown`.
- `ensureAudio()` now reloads the active music/ambient source if iOS discarded it.
- `crossfadeToTrack()` also restores a paused same-track deck and ambient deck.
- Visibility recovery now reloads and retries music, ambient, and weather deck playback.

## 2027-01-02 06:34

### Android Chrome Coverage

Extended the recovery path for Android lifecycle differences:

- Added `focus`, `pageshow`, and `visibilitychange` resume checks.
- Added Page Lifecycle `resume` / `freeze` handling where supported.
- Reloaded an active deck on `error`, missing `src`, or zero `readyState`.
- Retried paused/stalled playback after the app becomes visible.
- Debounced media reloads to prevent repeated Android `error` recovery loops.
