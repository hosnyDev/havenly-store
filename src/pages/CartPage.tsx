import { useRef } from 'react';
import { Link } from 'react-router';
import { CartLines } from '../components/cart/CartLines';
import { EmptyCart } from '../components/cart/EmptyCart';
import { OrderTotals } from '../components/cart/OrderTotals';
import { PlanUpsell } from '../components/cart/PlanUpsell';
import { buttonClass } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { selectedPlan, totals as computeTotals } from '../domain/selectors';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';
import { useCart } from '../state/cartContext';

export function CartPage() {
  usePageTitle('Your cart');
  const { cart, index, catalog } = useCart();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const summary = computeTotals(cart, index);
  const plan = selectedPlan(cart, index);
  const isEmpty = summary.itemCount === 0;

  return (
    <div className="bg-canvas">
      <div className={cn(container, 'py-10 sm:py-14')}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 ref={headingRef} className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Your cart
          </h1>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-accent-strong hover:underline"
          >
            <Icon name="arrowLeft" className="size-4" /> Continue shopping
          </Link>
        </div>

        {isEmpty ? (
          <div className="mt-8 rounded-3xl bg-white shadow-card">
            <EmptyCart />
          </div>
        ) : (
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
            <section
              aria-label="Items in your cart"
              className="flex flex-col gap-6 rounded-3xl bg-white p-5 shadow-card sm:p-8"
            >
              <CartLines size="full" fallbackFocusRef={headingRef} />
              <PlanUpsell />
            </section>

            <aside
              aria-labelledby="order-summary-title"
              className="flex flex-col gap-5 rounded-3xl bg-white p-6 shadow-card sm:p-8 lg:sticky lg:top-24"
            >
              <h2 id="order-summary-title" className="text-xl font-bold">
                Order summary
              </h2>
              <OrderTotals totals={summary} plan={plan} months={catalog.financing.months} />
              <Link to="/checkout" className={buttonClass('primary', 'lg', 'w-full')}>
                <Icon name="lock" className="size-4" /> Checkout securely
              </Link>
              <div className="flex items-start gap-3 rounded-2xl bg-canvas p-4">
                <img
                  src={catalog.guarantee.image}
                  alt={catalog.guarantee.imageAlt}
                  width={56}
                  height={56}
                  loading="lazy"
                  className="size-14 shrink-0"
                />
                <div className="text-sm">
                  <p className="font-semibold text-ink">{catalog.guarantee.title}</p>
                  <p className="mt-0.5 text-ink-muted">{catalog.guarantee.body}</p>
                </div>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
