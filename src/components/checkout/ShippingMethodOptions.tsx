import { deliveryWindow } from '../../domain/shipping';
import { cn } from '../../lib/cn';
import { formatDeliveryWindow } from '../../lib/dates';
import { formatCents } from '../../lib/money';
import type { ShippingMethod } from '../../types/catalog';
import { Icon } from '../ui/Icon';

interface ShippingMethodOptionsProps {
  methods: ShippingMethod[];
  value: string;
  onChange: (methodId: string) => void;
  now?: Date;
}

/** Radio cards, one per shipping method, each with its delivery dates. */
export function ShippingMethodOptions({
  methods,
  value,
  onChange,
  now = new Date(),
}: ShippingMethodOptionsProps) {
  return (
    <fieldset>
      <legend className="sr-only">Shipping method</legend>
      <div className="flex flex-col gap-3">
        {methods.map((method: ShippingMethod) => {
          const checked = method.id === value;
          const window = formatDeliveryWindow(deliveryWindow(method, now));
          return (
            <label
              key={method.id}
              className={cn(
                'relative flex cursor-pointer items-center gap-4 rounded-2xl p-4 ring-1 transition sm:p-5',
                'has-focus-visible:ring-2 has-focus-visible:ring-accent',
                checked ? 'bg-accent-soft/60 ring-2 ring-accent' : 'ring-line hover:ring-ink/30',
              )}
            >
              <input
                type="radio"
                name="shipping-method"
                value={method.id}
                checked={checked}
                onChange={() => onChange(method.id)}
                className="size-5 shrink-0 accent-accent"
              />
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-accent ring-1 ring-line max-sm:hidden"
              >
                <Icon name={method.priceCents === 0 ? 'truck' : 'bolt'} className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-ink">{method.label}</span>
                <span className="block text-sm text-ink-muted">
                  Arrives {window} · {method.minBusinessDays}–{method.maxBusinessDays} business days
                </span>
              </span>
              <span className="text-right text-sm tabular">
                {method.compareAtCents !== undefined &&
                  method.compareAtCents > method.priceCents && (
                    <s className="block text-ink-subtle">
                      <span className="sr-only">Regular price </span>
                      {formatCents(method.compareAtCents)}
                    </s>
                  )}
                <span
                  className={cn('font-bold', method.priceCents === 0 ? 'text-success' : 'text-ink')}
                >
                  {method.priceCents === 0 ? 'FREE' : formatCents(method.priceCents)}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
