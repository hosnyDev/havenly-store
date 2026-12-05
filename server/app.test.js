// @vitest-environment node
import { createServer } from 'node:http';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './app.js';

const ROOT = resolve(import.meta.dirname, '..');
let server;
let baseUrl;
let dataDir;

beforeAll(async () => {
  dataDir = await mkdtemp(join(tmpdir(), 'havenly-test-'));
  const handle = createApp({
    catalogPath: join(ROOT, 'server', 'data', 'catalog.json'),
    dataDir,
    distDir: join(ROOT, 'dist'),
    rateLimit: 1000,
  });
  server = createServer(handle);
  await new Promise((done) => server.listen(0, done));
  baseUrl = `http://localhost:${server.address().port}`;
});

afterAll(async () => {
  await new Promise((done) => server.close(done));
  await rm(dataDir, { recursive: true, force: true });
});

/** The Essentials Kit as the browser would send it (the hub is left for the server). */
function kitOrder(overrides = {}) {
  return {
    items: [
      { productId: 'wyze-cam-v4', variantId: 'white', quantity: 1 },
      { productId: 'wyze-cam-pan-v3', variantId: 'white', quantity: 2 },
      { productId: 'wyze-sense-motion-sensor', variantId: 'default', quantity: 2 },
      { productId: 'wyze-microsd-256gb', variantId: 'default', quantity: 2 },
    ],
    planId: 'cam-unlimited',
    shippingMethodId: 'standard',
    contact: { email: 'Ada@Example.com', phone: '(503) 555-0199' },
    shippingAddress: {
      firstName: 'Ada',
      lastName: 'Lovelace',
      address1: '12 Analytical Way',
      city: 'Portland',
      state: 'OR',
      postalCode: '97209',
      country: 'US',
    },
    payment: { token: 'tok_visa', brand: 'visa', last4: '4242' },
    expectedTotalCents: 20987,
    ...overrides,
  };
}

function post(path, body, headers = { 'Content-Type': 'application/json' }) {
  return fetch(baseUrl + path, {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('POST /api/orders', () => {
  it('prices the order on the server, adds the hub and stores it', async () => {
    const response = await post('/api/orders', kitOrder());
    expect(response.status).toBe(201);
    const order = await response.json();

    expect(order.orderNumber).toMatch(/^HV-[A-Z0-9]{6}$/);
    expect(response.headers.get('location')).toBe(`/api/orders/${order.orderNumber}`);
    expect(order.totals).toEqual({
      itemsCents: 19988,
      planCents: 999,
      shippingCents: 0,
      totalCents: 20987,
      compareAtTotalCents: 26079,
      savingsCents: 5092,
    });
    expect(order.lines.map((line) => `${line.productId}:${line.quantity}`)).toContain(
      'wyze-sense-hub:1',
    );
    expect(order.contact.email).toBe('ada@example.com');
    expect(order.payment).toEqual({ brand: 'visa', last4: '4242' });

    const stored = JSON.parse(await readFile(join(dataDir, 'orders.json'), 'utf8'));
    expect(stored.map((item) => item.orderNumber)).toContain(order.orderNumber);
  });

  it('charges express shipping', async () => {
    const response = await post(
      '/api/orders',
      kitOrder({ shippingMethodId: 'express', expectedTotalCents: 20987 + 1499 }),
    );
    expect(response.status).toBe(201);
    expect((await response.json()).totals.shippingCents).toBe(1499);
  });

  it('refuses a total that doesn’t match its own (a tampered or stale cart)', async () => {
    const response = await post('/api/orders', kitOrder({ expectedTotalCents: 100 }));
    expect(response.status).toBe(409);
    expect(await response.json()).toMatchObject({ error: 'price_changed', totalCents: 20987 });
  });

  it('rejects unknown products, bad colours and impossible quantities', async () => {
    const cases = [
      [{ productId: 'free-tv', variantId: 'default', quantity: 1 }],
      [{ productId: 'wyze-cam-v4', variantId: 'gold', quantity: 1 }],
      [{ productId: 'wyze-cam-v4', variantId: 'white', quantity: 99 }],
      [{ productId: 'wyze-cam-v4', variantId: 'white', quantity: 1.5 }],
      [],
    ];
    for (const items of cases) {
      const response = await post('/api/orders', kitOrder({ items }));
      expect(response.status).toBe(422);
    }
  });

  it('reports which fields are invalid', async () => {
    const response = await post(
      '/api/orders',
      kitOrder({
        contact: { email: 'not-an-email' },
        shippingAddress: { ...kitOrder().shippingAddress, postalCode: '123', state: 'ZZ' },
      }),
    );
    expect(response.status).toBe(422);
    expect((await response.json()).fields).toEqual({
      email: expect.any(String),
      postalCode: expect.any(String),
      state: expect.any(String),
    });
  });

  it('declines the decline test card', async () => {
    const response = await post(
      '/api/orders',
      kitOrder({ payment: { token: 'tok_chargeDeclined', brand: 'visa', last4: '0002' } }),
    );
    expect(response.status).toBe(402);
    expect((await response.json()).error).toBe('card_declined');
  });

  it('only accepts JSON bodies', async () => {
    expect((await post('/api/orders', 'items=1', { 'Content-Type': 'text/plain' })).status).toBe(
      415,
    );
    expect((await post('/api/orders', '{oops')).status).toBe(400);
    expect((await fetch(`${baseUrl}/api/orders`)).status).toBe(405);
  });
});

describe('GET /api/orders/:number', () => {
  it('returns the order only with the matching email', async () => {
    const order = await (await post('/api/orders', kitOrder())).json();
    const lookup = (email) =>
      fetch(`${baseUrl}/api/orders/${order.orderNumber}?email=${encodeURIComponent(email)}`);

    const found = await lookup('ADA@example.com');
    expect(found.status).toBe(200);
    expect((await found.json()).orderNumber).toBe(order.orderNumber);
    expect((await lookup('someone@else.com')).status).toBe(404);
    expect((await fetch(`${baseUrl}/api/orders/HV-NOPE00?email=ada@example.com`)).status).toBe(404);
  });
});

describe('POST /api/contact and /api/newsletter', () => {
  it('stores a valid message and returns a ticket id', async () => {
    const response = await post('/api/contact', {
      name: 'Grace',
      email: 'grace@example.com',
      topic: 'product',
      message: 'Does the floodlight work with a motion sensor?',
    });
    expect(response.status).toBe(201);
    expect((await response.json()).ticketId).toMatch(/^T-\d{6}$/);
  });

  it('rejects an invalid message with field errors', async () => {
    const response = await post('/api/contact', {
      name: '',
      email: 'x',
      topic: 'nope',
      message: 'hi',
    });
    expect(response.status).toBe(422);
    expect(Object.keys((await response.json()).fields).sort()).toEqual([
      'email',
      'message',
      'name',
      'topic',
    ]);
  });

  it('subscribes an email once', async () => {
    expect((await post('/api/newsletter', { email: 'news@example.com' })).status).toBe(201);
    expect((await post('/api/newsletter', { email: 'NEWS@example.com' })).status).toBe(201);
    const stored = JSON.parse(await readFile(join(dataDir, 'newsletter.json'), 'utf8'));
    expect(stored).toHaveLength(1);
    expect((await post('/api/newsletter', { email: 'nope' })).status).toBe(422);
  });
});

describe('rate limiting', () => {
  it('answers 429 once a client sends too many writes', async () => {
    const limitedDir = await mkdtemp(join(tmpdir(), 'havenly-limit-'));
    const limited = createServer(
      createApp({
        catalogPath: join(ROOT, 'server', 'data', 'catalog.json'),
        dataDir: limitedDir,
        distDir: join(ROOT, 'dist'),
        rateLimit: 2,
      }),
    );
    await new Promise((done) => limited.listen(0, done));
    const url = `http://localhost:${limited.address().port}/api/newsletter`;
    const send = () =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{"email":"a@b.co"}',
      });
    expect((await send()).status).toBe(201);
    expect((await send()).status).toBe(201);
    expect((await send()).status).toBe(429);
    await new Promise((done) => limited.close(done));
    await rm(limitedDir, { recursive: true, force: true });
  });

  it('limits each client separately behind a trusted proxy', async () => {
    const proxiedDir = await mkdtemp(join(tmpdir(), 'havenly-proxy-'));
    const proxied = createServer(
      createApp({
        catalogPath: join(ROOT, 'server', 'data', 'catalog.json'),
        dataDir: proxiedDir,
        distDir: join(ROOT, 'dist'),
        rateLimit: 1,
        trustProxy: true,
      }),
    );
    await new Promise((done) => proxied.listen(0, done));
    const url = `http://localhost:${proxied.address().port}/api/newsletter`;
    const sendAs = (ip) =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `${ip}, 10.0.0.1` },
        body: '{"email":"a@b.co"}',
      });
    // Every request comes through the same proxy, but each visitor has their own limit.
    expect((await sendAs('203.0.113.7')).status).toBe(201);
    expect((await sendAs('198.51.100.4')).status).toBe(201);
    expect((await sendAs('203.0.113.7')).status).toBe(429);
    await new Promise((done) => proxied.close(done));
    await rm(proxiedDir, { recursive: true, force: true });
  });
});
