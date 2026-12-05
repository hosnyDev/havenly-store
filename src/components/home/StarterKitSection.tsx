import { Link } from 'react-router';
import { cn } from '../../lib/cn';
import { container } from '../../lib/layout';
import { formatCents } from '../../lib/money';
import {
  type ReviewGroup,
  type ReviewLine,
  reviewGroups,
  selectedPlan,
  starterKitCart,
  totals as computeTotals,
} from '../../domain/selectors';
import { useCart } from '../../state/cartContext';
import { useCartDrawer } from '../../state/cartDrawerContext';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { PlanShieldIcon } from '../ui/icons';
import { SectionHeading } from './SectionHeading';

export function StarterKitSection() {
  const { index, catalog, addStarterKit } = useCart();
  const { open } = useCartDrawer();
  const kit = starterKitCart(index);
  const lines = reviewGroups(kit, index).flatMap((group: ReviewGroup) => group.lines);
  const plan = selectedPlan(kit, index);
  const kitTotals = computeTotals(kit, index);

  return (
    <section
      id="starter-kit"
      aria-labelledby="starter-kit-title"
      className="relative overflow-hidden bg-night-900 text-white"
    >
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-accent/20 blur-3xl"
      />
      <div
        className={cn(
          container,
          'relative grid gap-12 py-20 sm:py-24 lg:grid-cols-[1.2fr_1fr] lg:items-center',
        )}
      >
        <div>
          <SectionHeading
            id="starter-kit-title"
            eyebrow="Our most popular system"
            title={catalog.starterKit.title}
            body={catalog.starterKit.tagline}
            tone="dark"
          />
          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {lines.map((line: ReviewLine) => (
              <li
                key={line.key}
                className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10"
              >
                <img
                  src={line.image}
                  alt=""
                  loading="lazy"
                  className="size-14 shrink-0 rounded-xl bg-white object-contain p-1.5"
                />
                <span className="min-w-0 text-sm">
                  <span className="block font-semibold text-white">
                    {line.quantity} × {line.product.title}
                  </span>
                  <span className="block text-night-muted">
                    {line.lineCents === 0 ? 'Included free' : formatCents(line.lineCents)}
                  </span>
                </span>
              </li>
            ))}
            {plan && (
              <li className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-white">
                  <PlanShieldIcon className="h-8 w-7" />
                </span>
                <span className="text-sm">
                  <span className="block font-semibold text-white">
                    {plan.brand} {plan.tier}, first month
                  </span>
                  <span className="block text-night-muted">
                    then {formatCents(plan.priceCents)}/mo, cancel anytime
                  </span>
                </span>
              </li>
            )}
          </ul>
        </div>

        <div className="rounded-[2rem] bg-white p-8 text-ink shadow-lift sm:p-10">
          <p className="text-sm font-semibold text-ink-muted">Kit price today</p>
          <p className="mt-2 flex items-baseline gap-3 tabular">
            <span className="text-5xl font-extrabold tracking-tight">
              {formatCents(kitTotals.totalCents)}
            </span>
            <s className="text-lg text-ink-subtle">
              <span className="sr-only">Regular price </span>
              {formatCents(kitTotals.compareAtTotalCents)}
            </s>
          </p>
          <p className="mt-4 flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2 text-sm font-semibold text-success">
            <Icon name="tag" className="size-4" /> You save {formatCents(kitTotals.savingsCents)}
          </p>
          <p className="mt-3 text-sm text-ink-muted">
            or as low as{' '}
            <strong className="text-ink">{formatCents(kitTotals.perMonthCents)}/mo</strong> over{' '}
            {catalog.financing.months} months
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => {
                addStarterKit();
                open();
              }}
              className={buttonClass('primary', 'lg', 'w-full')}
            >
              <Icon name="bag" className="size-5" /> Add the kit to cart
            </button>
            <Link to="/build" className={buttonClass('secondary', 'lg', 'w-full')}>
              Customize it in the builder
            </Link>
          </div>
          <p className="mt-6 flex items-center justify-center gap-2 text-sm text-ink-subtle">
            <Icon name="truck" className="size-4" /> Free fast shipping · 30-day returns
          </p>
        </div>
      </div>
    </section>
  );
}
