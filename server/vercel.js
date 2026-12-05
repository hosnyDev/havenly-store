// Vercel entry: the same request handler as server/index.js, run as one serverless
// function. scripts/build-vercel.js bundles this file (with the shared TypeScript domain
// code compiled in) and copies catalog.json next to it.
//
// Vercel functions can only write to /tmp, and each instance has its own, so orders and
// messages stored there are temporary. Fine for a demo; a real deployment would use a
// database (see the README).

import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';

const here = dirname(fileURLToPath(import.meta.url));

export default createApp({
  catalogPath: join(here, 'catalog.json'),
  dataDir: process.env.DATA_DIR ?? '/tmp/havenly-data',
  distDir: here,
  serveStatic: false,
  trustProxy: true,
});
