import { cpSync } from 'node:fs';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths so the site works on any host (Netlify, Vercel, GitHub Pages sub-folder…)
  base: './',
  // The invitation lives at luorra.com/lugina-rani-wedding/. The pages in redirect/
  // go to the top of the domain and pass older links (luorra.com/?to=Name) on to it.
  plugins: [{ name: 'root-redirect', apply: 'build', closeBundle: () => cpSync('redirect', 'dist', { recursive: true }) }],
  build: {
    outDir: 'dist/lugina-rani-wedding',
    target: 'es2020',
    assetsInlineLimit: 0,
    // three.js lives in its own chunk, loaded in the background behind the envelope
    chunkSizeWarningLimit: 700,
  },
});
