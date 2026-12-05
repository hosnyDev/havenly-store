import type { RefObject } from 'react';
import { Link } from 'react-router';
import { selectedPlan, totals as computeTotals } from '../../domain/selectors';
import { useCart } from '../../state/cartContext';
import { CartLines } from '../cart/CartLines';
import { OrderTotals } from '../cart/OrderTotals';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';

interface SystemSummaryProps {
  /** Focused when the shopper finishes the last step. */
  headingRef: RefObject<HTMLHeadingElement | null>;
}

/** The live "review" panel: the cart itself, so the builder and cart never disagree. */
export function SystemSummary({ headingRef }: SystemSummaryProps) {
  const { cart, index, catalog } = useCart();
  const summary = computeTotals(cart, index);
  const plan = selectedPlan(cart, index);
  const isEmpty = summary.itemCount === 0 && !plan;

  return (
    <aside
      id="system-summary"
      aria-labelledby="summary-heading"
      className="flex flex-col rounded-[2rem] bg-white shadow-card ring-1 ring-line/70 xl:sticky xl:top-24 xl:max-h-[calc(100dvh-7rem)]"
    >
      <div className="border-b border-line px-6 pt-6 pb-5 sm:px-8 sm:pt-8">
        <h2
          id="summary-heading"
          ref={headingRef}
          tabIndex={-1}
          className="scroll-mt-28 text-xl font-bold"
        >
          Your security system
        </h2>
        <p className="mt-1 text-sm text-ink-muted">Everything here is already in your cart.</p>
      </div>

      {/* Lines scroll on their own so the total and checkout stay in view on desktop. */}
      <div className="px-6 py-6 sm:px-8 xl:min-h-0 xl:flex-1 xl:overflow-y-auto">
        {isEmpty ? (
          <p className="rounded-2xl bg-canvas p-5 text-center text-sm text-ink-muted">
            Nothing yet. Add cameras, a plan or sensors from the steps, or start from{' '}
            {catalog.starterKit.title}.
          </p>
        ) : (
          <CartLines size="compact" fallbackFocusRef={headingRef} />
        )}
      </div>

      <div className="flex flex-col gap-5 border-t border-line px-6 pt-5 pb-6 sm:px-8 sm:pb-8">
        <OrderTotals totals={summary} plan={plan} months={catalog.financing.months} />
        <div className="flex flex-col gap-2">
          {isEmpty ? (
            <span
              className={buttonClass('primary', 'lg', 'pointer-events-none w-full opacity-50')}
              aria-disabled="true"
            >
              <Icon name="lock" className="size-4" /> Checkout
            </span>
          ) : (
            <Link to="/checkout" className={buttonClass('primary', 'lg', 'w-full')}>
              <Icon name="lock" className="size-4" /> Checkout
            </Link>
          )}
          <p className="text-center text-xs text-ink-subtle">
            Free fast shipping · 30-day returns · No contracts
          </p>
        </div>
      </div>
    </aside>
  );
}
