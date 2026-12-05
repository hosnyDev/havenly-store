import type { DeliveryWindow } from '../domain/shipping';

const dayFormatter = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});

/** One day, with non-breaking spaces so "Tue, Dec 8" never wraps in the middle. */
const formatDay = (date: Date) => dayFormatter.format(date).replace(/ /g, '\u00a0');

/** "Wed, Dec 9 – Fri, Dec 11" (or a single day when both ends match). */
export function formatDeliveryWindow({ earliest, latest }: DeliveryWindow): string {
  const start = formatDay(earliest);
  const end = formatDay(latest);
  return start === end ? start : `${start} – ${end}`;
}
