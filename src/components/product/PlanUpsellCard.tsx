import { formatCents } from '../../lib/money';
import { useCart } from '../../state/cartContext';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { PlanShieldIcon } from '../ui/icons';

const benefits = [
  'Smart AI alerts for people, packages, vehicles and pets',
  'Unlimited event recording, no cooldowns',
  'Video history for every camera in your home',
];

/** A wide plan pitch for camera product pages. */
export function PlanUpsellCard() {
  const { catalog, cart, selectPlan } = useCart();
  const plan = catalog.plans[0];
  if (!plan) return null;
  const isInCart = cart.planId === plan.id;

  return (
    <section
      aria-labelledby="plan-upsell-title"
      className="grid gap-8 overflow-hidden rounded-[2rem] bg-accent-soft p-8 sm:p-12 lg:grid-cols-[1.4fr_1fr] lg:items-center"
    >
      <div>
        <p className="flex items-center gap-2 text-sm font-bold tracking-[0.16em] text-accent uppercase">
          <PlanShieldIcon className="h-6 w-5" /> {plan.brand} {plan.tier}
        </p>
        <h2 id="plan-upsell-title" className="mt-3 text-3xl font-extrabold tracking-tight text-ink">
          Get more from every camera.
        </h2>
        <ul className="mt-6 flex flex-col gap-3">
          {benefits.map((benefit: string) => (
            <li key={benefit} className="flex items-start gap-3 text-ink-muted">
              <Icon name="check" className="mt-0.5 size-5 shrink-0 text-accent" /> {benefit}
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-col items-start gap-4 rounded-3xl bg-white p-8 shadow-card">
        <p className="tabular">
          {plan.compareAtCents && (
            <s className="mr-2 text-ink-subtle">
              <span className="sr-only">Regular price </span>
              {formatCents(plan.compareAtCents)}
            </s>
          )}
          <span className="text-4xl font-extrabold text-ink">{formatCents(plan.priceCents)}</span>
          <span className="text-ink-muted">/month</span>
        </p>
        <p className="text-sm text-ink-muted">No contract. Cancel anytime from the app.</p>
        {isInCart ? (
          <p className="flex items-center gap-2 rounded-full bg-success-soft px-4 py-2.5 text-sm font-semibold text-success">
            <Icon name="check" className="size-4" /> In your cart
          </p>
        ) : (
          <button
            type="button"
            onClick={() => selectPlan(plan.id)}
            className={buttonClass('primary', 'lg')}
          >
            Add {plan.brand} {plan.tier}
          </button>
        )}
      </div>
    </section>
  );
}
