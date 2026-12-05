import { formatCents } from '../../lib/money';
import { cn } from '../../lib/cn';
import type { Totals } from '../../domain/selectors';
import type { Plan } from '../../types/catalog';
import { Icon } from '../ui/Icon';

interface OrderTotalsProps {
  totals: Totals;
  plan?: Plan;
  months: number;
  /** "summary" shows only the total; "full" lists every row. */
  detail?: 'summary' | 'full';
}

function Row({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4', className)}>
      <dt>{label}</dt>
      <dd className="text-right tabular">{children}</dd>
    </div>
  );
}

export function OrderTotals({ totals, plan, months, detail = 'full' }: OrderTotalsProps) {
  const { shippingMethod } = totals;
  const hasDiscount = totals.compareAtTotalCents > totals.totalCents;

  return (
    <div className="flex flex-col gap-4">
      {detail === 'full' && (
        <dl className="flex flex-col gap-3 text-[15px] text-ink-muted">
          <Row
            label={`Subtotal (${totals.itemCount} ${totals.itemCount === 1 ? 'item' : 'items'})`}
          >
            <span className="font-semibold text-ink">{formatCents(totals.itemsCents)}</span>
          </Row>
          {plan && (
            <Row label={`${plan.brand} ${plan.tier}, first month`}>
              <span className="font-semibold text-ink">{formatCents(totals.planCents)}</span>
            </Row>
          )}
          <Row label={shippingMethod.label}>
            {shippingMethod.compareAtCents !== undefined &&
              shippingMethod.compareAtCents > shippingMethod.priceCents && (
                <s className="mr-2 text-ink-subtle">
                  <span className="sr-only">Regular price </span>
                  {formatCents(shippingMethod.compareAtCents)}
                </s>
              )}
            <span
              className={cn(
                'font-semibold',
                totals.shippingCents === 0 ? 'text-success' : 'text-ink',
              )}
            >
              {totals.shippingCents === 0 ? 'FREE' : formatCents(totals.shippingCents)}
            </span>
          </Row>
          <Row label="Sales tax">
            <span className="text-ink-subtle">$0.00 in this demo</span>
          </Row>
        </dl>
      )}

      <div className={cn('flex flex-col gap-3', detail === 'full' && 'border-t border-line pt-4')}>
        <div
          className="flex items-baseline justify-between gap-4"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="text-base font-semibold text-ink">Total due today</span>
          <span className="flex items-baseline gap-2 tabular">
            {hasDiscount && (
              <s className="text-[15px] text-ink-subtle">
                <span className="sr-only">Regular price </span>
                {formatCents(totals.compareAtTotalCents)}
              </s>
            )}
            <span className="text-2xl font-extrabold tracking-tight text-ink">
              {hasDiscount && <span className="sr-only">, now </span>}
              {formatCents(totals.totalCents)}
            </span>
          </span>
        </div>
        {totals.savingsCents > 0 && (
          <p className="flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2 text-sm font-semibold text-success">
            <Icon name="tag" className="size-4 shrink-0" />
            You’re saving {formatCents(totals.savingsCents)} on your system
          </p>
        )}
        {totals.totalCents > 0 && (
          <p className="text-sm text-ink-subtle">
            or as low as{' '}
            <strong className="font-semibold text-ink">
              {formatCents(totals.perMonthCents)}/mo
            </strong>{' '}
            over {months} months
          </p>
        )}
      </div>
    </div>
  );
}
