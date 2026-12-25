import { defineConfig } from 'vite';
import fs from 'node:fs'; import path from 'node:path';
const RIGS = path.resolve('by-goat-studio/assets/rigs');
// the character atlas stays where the skill keeps it; serve it as /studio/assets/rigs and copy it on build
const atlas = { name: 'studio-atlas',
  configureServer: s => s.middlewares.use('/studio/assets/rigs', (q, r, next) => { const f = path.join(RIGS, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(RIGS) || !fs.existsSync(f)) return next(); r.setHeader('Content-Type', f.endsWith('.json') ? 'application/json' : 'image/png'); fs.createReadStream(f).pipe(r); }),
  closeBundle: () => fs.cpSync(RIGS, 'dist/studio/assets/rigs', { recursive: true }) };
const nodeOnly = { name: 'node-only', enforce: 'pre', resolveId: id => ['@napi-rs/canvas', 'node:fs/promises', 'node:url'].includes(id) ? '\0empty' : null, load: id => id === '\0empty' ? 'export default {}' : null };
export default defineConfig({ plugins: [nodeOnly, atlas], build: { target: 'esnext', chunkSizeWarningLimit: 1500 }, server: { host: '127.0.0.1' } });
