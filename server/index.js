// Entry point: `node server/index.js` (API only, for development behind Vite) or
// `node server/index.js --serve-static` (API + the production build in dist/).

import { createServer } from 'node:http';
import { stat } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const PORT = Number(process.env.PORT) || 3001;
const SERVE_STATIC = process.argv.includes('--serve-static');
const DIST_DIR = join(ROOT, 'dist');

const handle = createApp({
  catalogPath: join(ROOT, 'server', 'data', 'catalog.json'),
  dataDir: process.env.DATA_DIR ? resolve(process.env.DATA_DIR) : join(ROOT, 'server', '.data'),
  distDir: DIST_DIR,
  serveStatic: SERVE_STATIC,
});

createServer(handle).listen(PORT, () => {
  const mode = SERVE_STATIC ? 'app + API' : 'API';
  console.log(`[server] ${mode} listening on http://localhost:${PORT}`);
  if (SERVE_STATIC) {
    stat(join(DIST_DIR, 'index.html')).catch(() =>
      console.warn('[server] dist/ not found. Run `npm run build` first.'),
    );
  }
});
