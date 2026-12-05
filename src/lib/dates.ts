import type { DeliveryWindow } from '../domain/shipping';

const dayFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});

/** "Wed, Dec 9 – Fri, Dec 11" (or a single day when both ends match). */
export function formatDeliveryWindow({ earliest, latest }: DeliveryWindow): string {
  const start = dayFormatter.format(earliest);
  const end = dayFormatter.format(latest);
  return start === end ? start : `${start} – ${end}`;
}
