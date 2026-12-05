// Request handling for the Havenly API (and, with serveStatic, the built app).
//
//   GET  /api/health                     -> { ok: true }
//   GET  /api/catalog                    -> the product catalog
//   POST /api/orders                     -> validate, price on the server, store; 201 + order
//   GET  /api/orders/:number?email=...   -> an order, when the email matches
//   POST /api/contact                    -> store a contact message; 201 + ticket id
//   POST /api/newsletter                 -> store a newsletter signup; 201

import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { buildCatalogIndex } from '../src/domain/catalogIndex.ts';
import { ORDER_NUMBER_PATTERN } from '../src/domain/validation.ts';
import { buildContactMessage, parseNewsletterEmail } from './contact.js';
import {
  HttpError,
  MIME_TYPES,
  SECURITY_HEADERS,
  createRateLimiter,
  readJsonBody,
  sendError,
  sendJson,
} from './lib/http.js';
import { createJsonCollection } from './lib/store.js';
import { buildOrder } from './orders.js';

function methodNotAllowed(allowed) {
  const error = new HttpError(405, 'method_not_allowed', 'Method not allowed.');
  error.headers = { Allow: allowed };
  return error;
}

/**
 * @param {object} options
 * @param {boolean} [options.trustProxy] Behind a proxy that sets X-Forwarded-For (Vercel
 *   does, and overwrites any value the client sent), rate-limit by that client IP instead
 *   of the proxy's address. Leave it off when clients connect directly.
 */
export function createApp({
  catalogPath,
  dataDir,
  distDir,
  serveStatic = false,
  rateLimit = 30,
  trustProxy = false,
}) {
  const orders = createJsonCollection(join(dataDir, 'orders.json'));
  const messages = createJsonCollection(join(dataDir, 'contact-messages.json'));
  const subscribers = createJsonCollection(join(dataDir, 'newsletter.json'));
  const allowWrite = createRateLimiter({ limit: rateLimit, windowMs: 60_000 });

  async function loadCatalog() {
    // Read on every request so edits to the JSON show up without a restart.
    return JSON.parse(await readFile(catalogPath, 'utf8'));
  }

  function clientAddress(req) {
    const forwarded = req.headers['x-forwarded-for'];
    if (trustProxy && typeof forwarded === 'string' && forwarded.trim()) {
      return forwarded.split(',')[0].trim();
    }
    return req.socket?.remoteAddress ?? 'unknown';
  }

  function guardWrite(req) {
    if (!allowWrite(clientAddress(req))) {
      throw new HttpError(
        429,
        'rate_limited',
        'Too many requests. Please wait a minute and try again.',
      );
    }
  }

  async function handleApi(req, res, url) {
    const { pathname } = url;
    const isRead = req.method === 'GET' || req.method === 'HEAD';

    if (pathname === '/api/health') {
      if (!isRead) throw methodNotAllowed('GET, HEAD');
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/catalog') {
      if (!isRead) throw methodNotAllowed('GET, HEAD');
      return sendJson(res, 200, await loadCatalog());
    }

    if (pathname === '/api/orders') {
      if (req.method !== 'POST') throw methodNotAllowed('POST');
      guardWrite(req);
      const body = await readJsonBody(req);
      const index = buildCatalogIndex(await loadCatalog());
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const order = buildOrder(body, index);
        const stored = await orders.insert(order, {
          isDuplicate: (existing) => existing.orderNumber === order.orderNumber,
        });
        if (stored)
          return sendJson(res, 201, order, { Location: `/api/orders/${order.orderNumber}` });
      }
      throw new HttpError(503, 'busy', 'Please try again.');
    }

    const orderMatch = /^\/api\/orders\/([^/]+)$/.exec(pathname);
    if (orderMatch) {
      if (!isRead) throw methodNotAllowed('GET, HEAD');
      const orderNumber = decodeURIComponent(orderMatch[1]).toUpperCase();
      const email = (url.searchParams.get('email') ?? '').trim().toLowerCase();
      // One answer for "no such order" and "wrong email", so order numbers can't be probed.
      const notFound = new HttpError(
        404,
        'order_not_found',
        'We couldn’t find an order with those details.',
      );
      if (!ORDER_NUMBER_PATTERN.test(orderNumber) || !email) throw notFound;
      const order = await orders.find(
        (item) => item.orderNumber === orderNumber && item.contact.email === email,
      );
      if (!order) throw notFound;
      return sendJson(res, 200, order);
    }

    if (pathname === '/api/contact') {
      if (req.method !== 'POST') throw methodNotAllowed('POST');
      guardWrite(req);
      const message = buildContactMessage(await readJsonBody(req));
      await messages.insert(message);
      return sendJson(res, 201, { ticketId: message.ticketId, receivedAt: message.receivedAt });
    }

    if (pathname === '/api/newsletter') {
      if (req.method !== 'POST') throw methodNotAllowed('POST');
      guardWrite(req);
      const email = parseNewsletterEmail(await readJsonBody(req));
      await subscribers.insert(
        { email, subscribedAt: new Date().toISOString() },
        { isDuplicate: (existing) => existing.email === email },
      );
      return sendJson(res, 201, { ok: true });
    }

    throw new HttpError(404, 'not_found', 'Not found.');
  }

  async function resolveStaticFile(pathname) {
    let decoded;
    try {
      decoded = decodeURIComponent(pathname);
    } catch {
      return null;
    }
    // Normalise and make sure the resolved path can't escape dist/.
    const candidate = normalize(join(distDir, decoded));
    if (candidate !== distDir && !candidate.startsWith(distDir + sep)) return null;
    try {
      const info = await stat(candidate);
      if (info.isFile()) return candidate;
      if (info.isDirectory()) {
        const index = join(candidate, 'index.html');
        if ((await stat(index)).isFile()) return index;
      }
    } catch {
      // fall through
    }
    return null;
  }

  async function handleStatic(req, res, pathname) {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' });
      return res.end();
    }
    let file = await resolveStaticFile(pathname);
    // SPA fallback: unknown routes without a file extension get index.html.
    if (!file && !extname(pathname)) file = await resolveStaticFile('/index.html');
    if (!file) {
      res.writeHead(404, { 'Content-Type': MIME_TYPES['.txt'], ...SECURITY_HEADERS });
      return res.end('Not found');
    }
    const isHashedAsset = file.startsWith(join(distDir, 'assets') + sep);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
      ...SECURITY_HEADERS,
      ...(extname(file) === '.html' ? { 'X-Frame-Options': 'DENY' } : {}),
    });
    if (req.method === 'HEAD') return res.end();
    createReadStream(file).pipe(res);
  }

  return async function handle(req, res) {
    const url = new URL(req.url ?? '/', 'http://localhost');
    try {
      if (url.pathname.startsWith('/api/')) return await handleApi(req, res, url);
      if (serveStatic) return await handleStatic(req, res, url.pathname);
      throw new HttpError(404, 'not_found', 'Not found. The UI is served by Vite in development.');
    } catch (error) {
      if (res.headersSent) return res.end();
      if (error instanceof HttpError) {
        if (error.headers) res.setHeader('Allow', error.headers.Allow);
        return sendError(res, error);
      }
      console.error('[server] unexpected error:', error);
      return sendJson(res, 500, { error: 'internal_error', message: 'Something went wrong.' });
    }
  };
}
