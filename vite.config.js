import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = dirname(fileURLToPath(import.meta.url));

const gitSha = process.env.GITHUB_SHA ? `${process.env.GITHUB_SHA.slice(0, 8)}-` : '';
const buildId = `${gitSha}${Date.now().toString(36)}`;

function releaseCacheBustPlugin(id) {
  return {
    name: 'peaceful-walk-release-cache-bust',
    transformIndexHtml(html) {
      const metaTags = [
        `<meta name="app-build-id" content="${id}" />`,
        '<meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate" />',
        '<meta http-equiv="Pragma" content="no-cache" />',
        '<meta http-equiv="Expires" content="0" />',
      ].join('\n  ');
      return html.replace('</head>', `  ${metaTags}\n</head>`);
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify(
          {
            buildId: id,
            builtAt: new Date().toISOString(),
          },
          null,
          2
        ),
      });
    },
  };
}

export default defineConfig({
  base: './',
  define: {
    __APP_BUILD_ID__: JSON.stringify(buildId),
  },
  plugins: [react(), tailwindcss(), releaseCacheBustPlugin(buildId)],
  build: {
    outDir: 'dist',
    assetsDir: 'bundle',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        game: resolve(__dirname, 'game.html'),
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
  preview: {
    port: 4173,
    host: true,
  },
});
