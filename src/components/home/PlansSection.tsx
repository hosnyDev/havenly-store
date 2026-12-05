import { Link } from 'react-router';
import { noPlanFeatures, planFeatures } from '../../content/home';
import { cn } from '../../lib/cn';
import { container } from '../../lib/layout';
import { formatCents } from '../../lib/money';
import { useCart } from '../../state/cartContext';
import type { Plan } from '../../types/catalog';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { PlanName } from '../ui/PlanName';
import { SectionHeading } from './SectionHeading';

function Features({ items, dark }: { items: readonly string[]; dark?: boolean }) {
  return (
    <ul className="mt-6 flex flex-col gap-3 text-[15px]">
      {items.map((item: string) => (
        <li key={item} className="flex items-start gap-3">
          <Icon
            name="check"
            className={cn('mt-0.5 size-5 shrink-0', dark ? 'text-glow' : 'text-accent')}
          />
          <span className={dark ? 'text-night-muted' : 'text-ink-muted'}>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function PlansSection() {
  const { catalog, cart, selectPlan } = useCart();
  return (
    <section id="plans" aria-labelledby="plans-title" className={cn(container, 'py-20 sm:py-24')}>
      <SectionHeading
        id="plans-title"
        eyebrow="Plans"
        title="Smarter alerts, when you want them."
        body="Every camera works without a plan. Add one for AI alerts and video history, month to month."
        align="center"
      />
      <ul className="mt-14 grid items-stretch gap-6 lg:grid-cols-3">
        {catalog.plans.map((plan: Plan, position: number) => {
          const featured = position === 0;
          const isInCart = cart.planId === plan.id;
          return (
            <li
              key={plan.id}
              className={cn(
                'relative flex flex-col rounded-[2rem] p-8',
                featured
                  ? 'bg-night-900 text-white shadow-lift lg:-my-4 lg:py-12'
                  : 'bg-white shadow-card ring-1 ring-line',
              )}
            >
              {featured && (
                <span className="absolute top-6 right-6 rounded-full bg-accent px-3 py-1 text-xs font-bold text-white">
                  Most popular
                </span>
              )}
              <h3 className="text-xl">
                <PlanName
                  plan={plan}
                  className={featured ? 'text-white [&>span]:text-glow' : undefined}
                />
              </h3>
              <p className="mt-4 flex items-baseline gap-2 tabular">
                <span className="text-4xl font-extrabold">{formatCents(plan.priceCents)}</span>
                <span className={featured ? 'text-night-muted' : 'text-ink-muted'}>/month</span>
                {plan.compareAtCents && (
                  <s className={featured ? 'text-night-muted' : 'text-ink-subtle'}>
                    <span className="sr-only">Regular price </span>
                    {formatCents(plan.compareAtCents)}
                  </s>
                )}
              </p>
              <p
                className={cn('mt-3 text-[15px]', featured ? 'text-night-muted' : 'text-ink-muted')}
              >
                {plan.description}
              </p>
              <Features items={planFeatures[plan.id] ?? []} dark={featured} />
              <div className="mt-auto pt-8">
                {isInCart ? (
                  <p
                    className={cn(
                      'flex h-11 items-center justify-center gap-2 rounded-full text-sm font-semibold',
                      featured ? 'bg-white/10 text-white' : 'bg-success-soft text-success',
                    )}
                  >
                    <Icon name="check" className="size-4" /> In your cart
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={() => selectPlan(plan.id)}
                    className={buttonClass(featured ? 'primary' : 'secondary', 'md', 'w-full')}
                  >
                    Add {plan.brand} {plan.tier}
                  </button>
                )}
              </div>
            </li>
          );
        })}
        <li className="flex flex-col rounded-[2rem] bg-canvas p-8">
          <h3 className="text-xl font-bold text-ink">No plan</h3>
          <p className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-ink">$0</span>
            <span className="text-ink-muted">/month</span>
          </p>
          <p className="mt-3 text-[15px] text-ink-muted">
            The essentials, free forever with every camera.
          </p>
          <Features items={noPlanFeatures} />
          <div className="mt-auto pt-8">
            <Link to="/shop/cameras" className={buttonClass('secondary', 'md', 'w-full')}>
              Shop cameras
            </Link>
          </div>
        </li>
      </ul>
    </section>
  );
}
