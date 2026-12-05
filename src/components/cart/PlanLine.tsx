import type { Plan } from '../../types/catalog';
import { PlanShieldIcon } from '../ui/icons';
import { Icon } from '../ui/Icon';
import { PlanName } from '../ui/PlanName';
import { Price } from '../ui/Price';

export function PlanLine({ plan, onRemove }: { plan: Plan; onRemove: () => void }) {
  return (
    <div className="flex gap-4 py-4">
      <span className="grid size-[72px] shrink-0 place-items-center rounded-2xl bg-accent-soft">
        <PlanShieldIcon className="h-8 w-7" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <PlanName plan={plan} className="text-[15px]" />
            <p className="mt-0.5 text-sm text-ink-subtle">Billed monthly. Cancel anytime.</p>
          </div>
          <Price
            priceCents={plan.priceCents}
            compareAtCents={plan.compareAtCents}
            suffix="/mo"
            className="shrink-0 flex-col items-end text-right"
            compareClassName="text-[13px] text-ink-subtle"
            priceClassName="text-[15px] font-bold text-ink"
          />
        </div>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove the ${plan.brand} ${plan.tier} plan`}
          className="inline-flex h-8 w-fit items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-ink-subtle transition hover:bg-danger-soft hover:text-danger"
        >
          <Icon name="trash" className="size-4" /> Remove
        </button>
      </div>
    </div>
  );
}
