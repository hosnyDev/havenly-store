import { formatCents } from '../../lib/money';
import { reviewGroups } from '../../domain/selectors';
import { useCart } from '../../state/cartContext';
import { buttonClass } from '../ui/Button';
import { PlanShieldIcon } from '../ui/icons';
import { PlanName } from '../ui/PlanName';

/** Offers the recommended plan when the cart has cameras but no plan. */
export function PlanUpsell() {
  const { cart, index, catalog, selectPlan } = useCart();
  const plan = catalog.plans[0];
  const hasCamera = reviewGroups(cart, index).some((group) => group.category.id === 'cameras');
  if (!plan || cart.planId !== null || !hasCamera) return null;

  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-accent-soft p-4 sm:flex-row sm:items-center">
      <div className="flex flex-1 gap-3">
        <PlanShieldIcon className="mt-0.5 h-7 w-6 shrink-0" />
        <div>
          <p className="text-[15px] font-semibold text-ink">
            Add <PlanName plan={plan} />
          </p>
          <p className="mt-0.5 text-sm leading-snug text-ink-muted">{plan.description}</p>
        </div>
      </div>
      <button
        type="button"
        onClick={() => selectPlan(plan.id)}
        className={buttonClass('primary', 'sm', 'self-start sm:self-center')}
      >
        Add for {formatCents(plan.priceCents)}/mo
      </button>
    </div>
  );
}
