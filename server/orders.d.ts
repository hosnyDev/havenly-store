// Types for the browser tests, which price orders with the real server code.
import type { CatalogIndex } from '../src/domain/catalogIndex.ts';
import type { Order } from '../src/types/order.ts';

export function buildOrder(
  body: unknown,
  index: CatalogIndex,
  options?: { now?: Date; orderNumber?: string },
): Order;
