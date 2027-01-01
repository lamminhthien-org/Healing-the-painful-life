# iPhone Auto-walk Wake Lock and Rotation Fix

## 2027-01-01

### Report
- On iPhone, the game could stop while Auto-walk was running without touch input, likely because iOS dimmed or locked the screen and suspended the page.
- Rotating between portrait and landscape could leave the canvas using stale viewport dimensions.

### Changes
- Request the Screen Wake Lock API while Auto-walk is enabled, release it when Auto-walk is disabled or the page becomes hidden, and request it again when the page becomes visible.
- Treat Wake Lock as optional so browsers that do not support it continue to run normally.
- Coalesce window resize, orientation change, and `visualViewport` resize events before updating canvas and viewport metrics.
- Cancel pending resize work and release the wake lock when the game loop is destroyed.

### Verification
- `node --check src/engine/sceneController.js`
- `node --check src/engine/gameLoop.js`

### Platform note
- Screen Wake Lock works only in browsers that expose `navigator.wakeLock`; unsupported iOS versions cannot be prevented from auto-locking by this game code.
