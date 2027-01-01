# Project instructions

<!-- postman-cli:installation:start -->
Postman CLI is installed on this device, and can be used for API Engineering work.
<!-- postman-cli:installation:end -->

## Graphical assets

- Use sourced 2D visual assets for backdrops, scenery, and decorative artwork instead of drawing them with JavaScript or CSS. Code may position, animate, and composite assets. Follow `.agents/skills/2d-art-assets/SKILL.md` when sourcing or integrating artwork.
- Search the internet for high-detail graphical assets, especially for the 3D world. Prefer natural-looking trees, foliage, characters, and scenery with detailed shapes and textures.
- Avoid visibly low-poly, faceted, or blocky polygon models. A higher polygon count alone does not guarantee the desired visual quality; inspect previews and compare assets in the game before replacing existing ones.
- Preserve or improve the existing visual quality. Consider file size and runtime performance when selecting assets, and use suitable levels of detail or limit the number displayed when needed.
- Verify usage rights and record each downloaded asset's source, creator, and license. Bundle assets locally when appropriate so the game can run offline.
- If a suitable detailed asset cannot be found, explain the limitation instead of silently substituting a visibly low-poly model.

## Code modularity and file size

- Keep every source file (`.js`, `.css`, `.html`) concise and focused on a single responsibility. Aim for roughly **200–700 lines** per file; treat **850 lines** as the soft ceiling and **1,000 lines** as the hard limit.
- Before adding substantial new logic or styles to a file that is already near or over 850 lines, split it into coherent modules first instead of continuing to append to the same file.
- Follow the repository's zero-build static architecture (must work offline via `file://` and on GitHub Pages):
  - JavaScript: use ordered classic `<script src="..." defer></script>` tags in `index.html` and attach shared helpers/factories to `window.CalmCanvas` (`js/canvas/`) or `window.CalmWorld` (`js/`). Do not introduce ES `import`/`export` or a bundler unless explicitly requested.
  - CSS: place split stylesheets under `css/` and load them in exact cascade order via `<link rel="stylesheet" href="css/..." />` in `index.html`. Adjust relative asset paths (`url("../assets/...")`) when moving rules into `css/`.
- Prefer clean factory modules (e.g., `createAudioEngine(deps)`, `createBubbleManager(deps)`) and data-only modules (e.g., `js/i18n-vi.js`, `js/world-data.js`) over large monolithic scripts.
- After creating, splitting, or removing modules, always update `index.html`, verify every local linked file exists, run `node --check` on changed JS files, and log the change in `context/`.

