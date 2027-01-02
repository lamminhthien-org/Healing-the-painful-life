# 88 — AI Rules & Project Skills Update

## 2027-01-02 20:35

### Why
- `AGENTS.md` was outdated: it still instructed agents to follow the removed zero-build classic `<script>` architecture (`window.CalmCanvas`/`window.CalmWorld`, no ES modules, no bundler) and referenced the removed 3D world (`context/46-remove-3d-mode-log.md`).
- Neither `AGENTS.md` nor `.agents/skills/` codified the project's core healing mission (stress & anxiety relief via visual calm and soothing audio), bilingual VI/EN parity, `prefers-reduced-motion`, or the modern headless Chrome QA workflow.

### Changes Made
1. **Updated [AGENTS.md](../AGENTS.md)**:
   - Added **Core mission: Healing through visuals & sound** guardrails (zero pressure, warm transitions, bilingual VI/EN, `prefers-reduced-motion`, accessibility).
   - Updated architecture section to the current **React 19 + Vite 6 + Tailwind CSS v4 + Zustand** layout (`src/`, `public/assets/`, `npm run dev/build/preview`).
   - Updated graphical asset rules to reflect the cohesive 2D hand-painted watercolor style and WebP cutouts (removed obsolete 3D/low-poly references).
   - Updated modularity rule to include `.jsx` and the modern verification checklist (`node --check`, `npm run build`, headless Chrome `1280×720` + `390×844` QA, `context/` log).
2. **Updated [.agents/skills/2d-art-assets/SKILL.md](../.agents/skills/2d-art-assets/SKILL.md)**:
   - Added watercolor style cohesion, `public/assets/` offline bundling, WebP cutout preference, `assetCache.js` pre-warming, and black-background/alpha blend safety check.
3. **Created [.agents/skills/healing-qa-and-design/SKILL.md](../.agents/skills/healing-qa-and-design/SKILL.md)**:
   - Added concrete checklists for visual calm, audio/sound therapy, UX & accessibility, and browser QA verification based on the audit and fixes in `context/87-healing-audio-visual-ux-upgrades.md`.
4. **Left [.agents/skills/context-journal/SKILL.md](../.agents/skills/context-journal/SKILL.md) unchanged** (already accurate and consistent).

### Verification
- Confirmed all files under `.agents/skills/` and `AGENTS.md` exist and align with the current `src/` + `public/assets/` repository structure.
