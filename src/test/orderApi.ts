import { buildOrder } from '../../server/orders.js';
import { buildCatalogIndex } from '../domain/catalogIndex';
import type { Order, OrderRequest } from '../types/order';
import { catalog, mockApi } from './fixtures';

interface HttpErrorLike {
  status: number;
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

/**
 * A fake orders API on top of the mocked fetch. Orders are validated and priced by the
 * real server code (server/orders.js), so the tests exercise the same rules as the API.
 */
export function mockOrdersApi({
  orderNumber = 'HV-TEST42',
  override,
}: {
  orderNumber?: string;
  /** Answer a request yourself (e.g. to simulate an error); return undefined to pass. */
  override?: (url: string, init?: RequestInit) => Response | undefined;
} = {}) {
  const index = buildCatalogIndex(catalog);
  const requests: OrderRequest[] = [];
  const orders: Order[] = [];

  const fetchMock = mockApi((url: string, init?: RequestInit) => {
    const overridden = override?.(url, init);
    if (overridden) return overridden;

    if (url.endsWith('/api/orders') && init?.method === 'POST') {
      const body = JSON.parse(String(init.body)) as OrderRequest;
      requests.push(body);
      try {
        const order = buildOrder(body, index, { orderNumber });
        orders.push(order);
        return Response.json(order, { status: 201 });
      } catch (error) {
        const { status, code, message, details } = error as HttpErrorLike;
        return Response.json({ error: code, message, ...details }, { status });
      }
    }

    const match = /\/api\/orders\/([^/?]+)\?email=(.*)$/.exec(url);
    if (match) {
      const email = decodeURIComponent(match[2]).toLowerCase();
      const order = orders.find(
        (item: Order) => item.orderNumber === match[1] && item.contact.email === email,
      );
      return order
        ? Response.json(order)
        : Response.json(
            { error: 'order_not_found', message: 'We couldn’t find an order with those details.' },
            { status: 404 },
          );
    }
    return undefined;
  });

  return { requests, orders, fetchMock, index };
}
