# GitHub Menu Icon & Quick Links

## 2027-01-02 10:04

### Goal
Add a GitHub icon button to the top-right corner of the HUD that opens a compact popover menu with three links:
- **View project code** (`Xem mã nguồn`)
- **Report issue** (`Báo lỗi`)
- **Feedback** (`Góp ý`)

### Decisions & Rationale
- **Placement**: Added `#btn-github` as the rightmost button in `.hud-right` of `src/components/hud/TopHud.jsx`, keeping it aligned with the existing translucent icon-only pill buttons (`pill-btn icon-only-btn`).
- **Panel reuse**: Built `src/components/panels/GithubPanel.jsx` on top of `PanelShell` with `panelKey="github"` and `id="panel-github"`, so it automatically inherits outside-click dismissal, Escape dismissal, mutual exclusion with other popovers, and prevents HUD auto-hide while open (via `src/engine/gameLoop.js`).
- **Target URLs**: Derived from `git remote -v` (`https://github.com/lamminhthien-org/peaceful-walk`):
  - View project code: `https://github.com/lamminhthien-org/peaceful-walk`
  - Report issue: `https://github.com/lamminhthien-org/peaceful-walk/issues/new`
  - Feedback: `https://github.com/lamminhthien-org/peaceful-walk/issues/new?labels=feedback&title=Feedback%3A+` (uses GitHub Issues with a `feedback` label so it works without requiring GitHub Discussions to be enabled).
- **Icons**: Used `lucide-react` (`Github`, `Code2`, `Bug`, `MessageSquareHeart`, `ExternalLink`) to match the existing HUD iconography.
- **Responsive fit**: Added a `@media (max-width: 420px)` rule in `src/styles/responsive.css` to shrink top-bar button sizes/gaps slightly so all 6 right-hand icons remain on one clean row on narrow mobile screens (360–420px), and included `.panel-github` alongside `.panel-menu` in the mobile popover rule.
- **i18n**: Added bilingual Vietnamese and English labels/descriptions in `src/data/i18nVi.js` and `src/data/i18nEn.js`.

### Verification
- Verified `lucide-react` exports for all used icons.
- Verified `npm run build` passes cleanly with zero errors.
