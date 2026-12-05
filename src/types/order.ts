import type { Cents } from './catalog.ts';
import type { Address } from '../domain/validation.ts';

/** What the browser sends to POST /api/orders. Prices are never trusted from here. */
export interface OrderRequest {
  items: Array<{ productId: string; variantId: string; quantity: number }>;
  planId: string | null;
  shippingMethodId: string;
  contact: { email: string; phone?: string };
  shippingAddress: Address;
  /** A token from the (simulated) payment provider; card numbers never reach the API. */
  payment: { token: string; brand: string; last4: string };
  /** The total the shopper saw. The API refuses the order if its own total differs. */
  expectedTotalCents: Cents;
}

export interface OrderLine {
  productId: string;
  variantId: string;
  title: string;
  variantLabel?: string;
  image: string;
  quantity: number;
  unitCents: Cents;
  lineCents: Cents;
  lineCompareAtCents?: Cents;
}

export interface Order {
  orderNumber: string;
  createdAt: string;
  status: 'confirmed';
  contact: { email: string; phone?: string };
  shippingAddress: Address;
  shippingMethod: { id: string; label: string; priceCents: Cents };
  estimatedDelivery: { earliest: string; latest: string };
  lines: OrderLine[];
  plan: { id: string; name: string; priceCents: Cents } | null;
  totals: {
    itemsCents: Cents;
    planCents: Cents;
    shippingCents: Cents;
    totalCents: Cents;
    compareAtTotalCents: Cents;
    savingsCents: Cents;
  };
  payment: { brand: string; last4: string };
}
