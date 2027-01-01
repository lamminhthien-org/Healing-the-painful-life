# 2027-01-01 00:12 — GitHub Pages Vite Deployment Workflow

## Change
- Added `.github/workflows/deploy-pages.yml` to build the Vite React + Tailwind CSS v4 bundle (`npm ci` → `npm run build`) on pushes to `main` (and manual `workflow_dispatch`) and deploy `./dist` to GitHub Pages via `actions/deploy-pages@v4`.
- Checked `dist/bundle/*.css` and confirmed Vite rewrites `url("/assets/...")` to `url(../assets/...)` with `base: './'`, so all assets resolve correctly under `https://lamminhthien-org.github.io/Healing-the-painful-life/`.
- Switching GitHub Pages `build_type` from `legacy` (`main:/`) to `workflow` via GitHub API.
