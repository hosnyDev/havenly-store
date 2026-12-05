import type { Order, OrderRequest } from '../types/order';
import { requestJson } from './http';

export function placeOrder(request: OrderRequest): Promise<Order> {
  return requestJson<Order>('/api/orders', { method: 'POST', body: JSON.stringify(request) });
}

export function fetchOrder(orderNumber: string, email: string): Promise<Order> {
  const query = new URLSearchParams({ email });
  return requestJson<Order>(`/api/orders/${encodeURIComponent(orderNumber)}?${query}`);
}
