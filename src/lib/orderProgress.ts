import { addBusinessDays } from '../domain/shipping';
import type { Order } from '../types/order';
import { formatDeliveryWindow } from './dates';

export interface TrackingStep {
  id: 'confirmed' | 'shipped' | 'delivered';
  label: string;
  detail: string;
  done: boolean;
}

const dayFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});
const timeFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

function endOfDay(date: Date): Date {
  const end = new Date(date);
  end.setHours(23, 59, 59, 999);
  return end;
}

/**
 * Simulated tracking for the demo: there's no courier, so progress follows the dates
 * promised at checkout (ships the next business day, arrives within the window).
 */
export function trackingSteps(order: Order, now = new Date()): TrackingStep[] {
  const created = new Date(order.createdAt);
  const shippedAt = addBusinessDays(created, 1);
  const earliest = new Date(order.estimatedDelivery.earliest);
  const latest = new Date(order.estimatedDelivery.latest);
  const shipped = now >= shippedAt;
  const delivered = now >= endOfDay(latest);

  return [
    {
      id: 'confirmed',
      label: 'Order confirmed',
      detail: timeFormatter.format(created),
      done: true,
    },
    {
      id: 'shipped',
      label: shipped ? 'Shipped' : 'Packing your order',
      detail: shipped
        ? `Left our warehouse on ${dayFormatter.format(shippedAt)}`
        : `Leaves our warehouse by ${dayFormatter.format(shippedAt)}`,
      done: shipped,
    },
    {
      id: 'delivered',
      label: delivered ? 'Delivered' : 'Delivery',
      detail: delivered
        ? `Delivered by ${dayFormatter.format(latest)}`
        : `Arrives ${formatDeliveryWindow({ earliest, latest })}`,
      done: delivered,
    },
  ];
}

/** The latest step reached, for the status badge. */
export function orderStatusLabel(order: Order, now = new Date()): string {
  const steps = trackingSteps(order, now);
  const reached = steps.filter((step: TrackingStep) => step.done);
  const last = reached[reached.length - 1];
  return last.id === 'confirmed' ? 'Confirmed' : last.id === 'shipped' ? 'On its way' : 'Delivered';
}
