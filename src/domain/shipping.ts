import type { ShippingMethod } from '../types/catalog.ts';

export interface DeliveryWindow {
  earliest: Date;
  latest: Date;
}

/** Adds business days (Mon–Fri), so an order on Friday + 1 day arrives on Monday. */
export function addBusinessDays(from: Date, days: number): Date {
  const date = new Date(from);
  let remaining = days;
  while (remaining > 0) {
    date.setDate(date.getDate() + 1);
    const weekday = date.getDay();
    if (weekday !== 0 && weekday !== 6) remaining -= 1;
  }
  return date;
}

export function deliveryWindow(method: ShippingMethod, from: Date): DeliveryWindow {
  return {
    earliest: addBusinessDays(from, method.minBusinessDays),
    latest: addBusinessDays(from, method.maxBusinessDays),
  };
}
