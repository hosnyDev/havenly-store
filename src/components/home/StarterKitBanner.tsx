import { Link } from 'react-router';
import { formatCents } from '../../lib/money';
import { starterKitCart, totals as computeTotals } from '../../domain/selectors';
import { useCart } from '../../state/cartContext';
import { useCartDrawer } from '../../state/cartDrawerContext';
import { buttonClass } from '../ui/Button';

/** Compact dark promo for the Essentials Kit (shop page, product pages). */
export function StarterKitBanner() {
  const { index, catalog, addStarterKit } = useCart();
  const { open } = useCartDrawer();
  const kitTotals = computeTotals(starterKitCart(index), index);

  return (
    <section
      aria-labelledby="kit-banner-title"
      className="relative overflow-hidden rounded-[2rem] bg-night-900 px-6 py-10 text-white sm:px-12"
    >
      <div
        aria-hidden="true"
        className="absolute -top-24 -right-24 size-80 rounded-full bg-accent/40 blur-3xl"
      />
      <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <p className="text-sm font-bold tracking-[0.18em] text-glow uppercase">
            Not sure where to start?
          </p>
          <h2
            id="kit-banner-title"
            className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl"
          >
            {catalog.starterKit.title}
          </h2>
          <p className="mt-2 text-night-muted">{catalog.starterKit.tagline}</p>
        </div>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <p className="tabular">
            <s className="mr-2 text-night-muted">
              <span className="sr-only">Regular price </span>
              {formatCents(kitTotals.compareAtTotalCents)}
            </s>
            <span className="text-3xl font-extrabold">
              <span className="sr-only">, now </span>
              {formatCents(kitTotals.totalCents)}
            </span>
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                addStarterKit();
                open();
              }}
              className={buttonClass('primary', 'md')}
            >
              Add kit to cart
            </button>
            <Link to="/build" className={buttonClass('ghost-dark', 'md')}>
              Customize it
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
