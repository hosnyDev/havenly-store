import { useRef } from 'react';
import { Link } from 'react-router';
import { selectedPlan, totals as computeTotals } from '../../domain/selectors';
import { useCart } from '../../state/cartContext';
import { useCartDrawer } from '../../state/cartDrawerContext';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Sheet } from '../ui/Sheet';
import { CartLines } from './CartLines';
import { EmptyCart } from './EmptyCart';
import { OrderTotals } from './OrderTotals';
import { PlanUpsell } from './PlanUpsell';

export function CartDrawer() {
  const { isOpen, close } = useCartDrawer();
  const { cart, index, catalog } = useCart();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const summary = computeTotals(cart, index);
  const plan = selectedPlan(cart, index);
  const isEmpty = summary.itemCount === 0;

  return (
    <Sheet open={isOpen} onClose={close} labelledBy="cart-drawer-title">
      <div className="flex h-full flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-5">
          <h2 id="cart-drawer-title" ref={headingRef} tabIndex={-1} className="text-lg font-bold">
            Your cart{' '}
            {!isEmpty && (
              <span className="font-medium text-ink-subtle">
                ({summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'})
              </span>
            )}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close cart"
            className="grid size-10 place-items-center rounded-full text-ink transition hover:bg-canvas"
          >
            <Icon name="close" className="size-5" />
          </button>
        </div>

        {isEmpty ? (
          <div className="flex-1 overflow-y-auto">
            <EmptyCart onNavigate={close} />
          </div>
        ) : (
          <>
            <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
              <CartLines size="compact" fallbackFocusRef={headingRef} onNavigate={close} />
              <PlanUpsell />
            </div>
            <div className="shrink-0 border-t border-line bg-white px-5 pt-4 pb-5 shadow-[0_-12px_24px_-16px_rgb(12_21_48/0.18)]">
              <OrderTotals
                totals={summary}
                plan={plan}
                months={catalog.financing.months}
                detail="summary"
              />
              <div className="mt-4 flex flex-col gap-2">
                <Link
                  to="/checkout"
                  onClick={close}
                  className={buttonClass('primary', 'lg', 'w-full')}
                >
                  <Icon name="lock" className="size-4" /> Checkout
                </Link>
                <Link to="/cart" onClick={close} className={buttonClass('ghost', 'md', 'w-full')}>
                  View full cart
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}
