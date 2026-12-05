import { vi } from 'vitest';
import catalogJson from '../../server/data/catalog.json';
import type { Catalog } from '../types/catalog';

/** The real catalog served by the API, used as the test fixture. */
export const catalog = catalogJson as Catalog;

/** Serves the catalog from a mocked fetch; other URLs 404 unless a handler is given. */
export function mockApi(handler?: (url: string, init?: RequestInit) => Response | undefined) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const handled = handler?.(url, init);
    if (handled) return handled;
    if (url.endsWith('/api/catalog')) return Response.json(structuredClone(catalog));
    return Response.json({ error: 'Not found' }, { status: 404 });
  });
}
