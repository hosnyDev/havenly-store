import { useId, useState } from 'react';
import { reviewGroups, selectedPlan, totals as computeTotals } from '../../domain/selectors';
import type { ReviewGroup, ReviewLine } from '../../domain/selectors';
import { cn } from '../../lib/cn';
import { formatCents } from '../../lib/money';
import { useCart } from '../../state/cartContext';
import { OrderTotals } from '../cart/OrderTotals';
import { Icon } from '../ui/Icon';
import { SummaryLines, type SummaryLine } from './SummaryLines';

/**
 * The order summary beside the checkout form. On phones it collapses behind a
 * "Show order summary" toggle (with the total visible), like most stores do.
 */
export function CheckoutSummary({ shippingMethodId }: { shippingMethodId: string | null }) {
  const { cart, index, catalog } = useCart();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const summary = computeTotals(cart, index, shippingMethodId);
  const plan = selectedPlan(cart, index);
  const lines: SummaryLine[] = reviewGroups(cart, index).flatMap((group: ReviewGroup) =>
    group.lines.map((line: ReviewLine) => ({
      key: line.key,
      title: line.title,
      variantLabel: line.variant?.label,
      image: line.image,
      quantity: line.quantity,
      lineCents: line.lineCents,
      lineCompareAtCents: line.lineCompareAtCents,
    })),
  );

  return (
    <aside
      aria-labelledby="checkout-summary-title"
      className="rounded-3xl bg-white shadow-card lg:sticky lg:top-8"
    >
      <h2 id="checkout-summary-title" className="sr-only lg:not-sr-only">
        <span className="block px-6 pt-6 text-xl font-bold sm:px-8 sm:pt-8">Order summary</span>
      </h2>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value: boolean) => !value)}
        className="flex w-full items-center justify-between gap-4 rounded-3xl px-5 py-4 text-left lg:hidden"
      >
        <span className="flex items-center gap-2 text-[15px] font-semibold text-accent-strong">
          <Icon name="bag" className="size-5" />
          {open ? 'Hide' : 'Show'} order summary
          <Icon name="chevronDown" className={cn('size-4 transition', open && 'rotate-180')} />
        </span>
        <span className="text-lg font-extrabold text-ink tabular">
          {formatCents(summary.totalCents)}
        </span>
      </button>
      <div
        id={panelId}
        className={cn(
          'flex flex-col gap-6 px-5 pb-6 sm:px-8 sm:pb-8 lg:pt-6',
          !open && 'max-lg:hidden',
        )}
      >
        <SummaryLines lines={lines} />
        {plan && (
          <div className="flex items-center justify-between gap-4 rounded-2xl bg-canvas px-4 py-3 text-sm">
            <span className="flex items-center gap-2 font-semibold text-ink">
              <Icon name="shieldCheck" className="size-5 text-accent" />
              {plan.brand} {plan.tier}
            </span>
            <span className="text-ink-muted tabular">{formatCents(plan.priceCents)}/mo</span>
          </div>
        )}
        <div className="border-t border-line pt-5">
          <OrderTotals totals={summary} plan={plan} months={catalog.financing.months} />
        </div>
      </div>
    </aside>
  );
}
