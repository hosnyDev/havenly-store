import type { Plan, PlanStep } from '../../types/catalog';
import { planFeatures } from '../../content/home';
import { cn } from '../../lib/cn';
import { useCart } from '../../state/cartContext';
import { PlanShieldIcon } from '../ui/icons';
import { Icon } from '../ui/Icon';
import { PlanName } from '../ui/PlanName';
import { Price } from '../ui/Price';

const optionClass = (isSelected: boolean) =>
  cn(
    'relative flex h-full cursor-pointer gap-4 rounded-3xl bg-white p-5 ring-1 transition',
    'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
    isSelected ? 'ring-2 ring-accent' : 'ring-line hover:ring-ink/20',
  );

function RadioDot({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ring-2 transition',
        checked ? 'bg-accent ring-accent' : 'bg-white ring-line',
      )}
    >
      {checked && <span className="size-2 rounded-full bg-white" />}
    </span>
  );
}

/** Single choice between monitoring plans, rendered as radio cards. */
export function PlanOptions({ step }: { step: PlanStep }) {
  const { cart, index, selectPlan } = useCart();
  const plans = step.planIds
    .map((planId: string) => index.plansById.get(planId))
    .filter((plan: Plan | undefined): plan is Plan => Boolean(plan));
  const groupName = `plan-${step.id}`;

  return (
    <fieldset className="w-full">
      <legend className="sr-only">{step.title}</legend>
      <ul className="grid w-full gap-4 md:grid-cols-2">
        {plans.map((plan: Plan) => {
          const isSelected = cart.planId === plan.id;
          return (
            <li key={plan.id}>
              <label className={optionClass(isSelected)}>
                <input
                  type="radio"
                  className="sr-only"
                  name={groupName}
                  value={plan.id}
                  checked={isSelected}
                  onChange={() => selectPlan(plan.id)}
                />
                <RadioDot checked={isSelected} />
                <span className="flex min-w-0 flex-1 flex-col gap-2">
                  <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <span className="flex items-center gap-2">
                      <PlanShieldIcon className="h-6 w-5 shrink-0" />
                      <PlanName plan={plan} className="text-lg" />
                    </span>
                    <Price
                      priceCents={plan.priceCents}
                      compareAtCents={plan.compareAtCents}
                      suffix="/mo"
                      className="items-baseline gap-1.5 text-sm"
                      compareClassName="text-ink-subtle"
                      priceClassName="font-bold text-ink"
                    />
                  </span>
                  <span className="text-sm leading-snug text-ink-muted">{plan.description}</span>
                  <span className="mt-1 flex flex-col gap-1.5">
                    {(planFeatures[plan.id] ?? []).slice(0, 3).map((feature: string) => (
                      <span
                        key={feature}
                        className="flex items-start gap-2 text-[13px] text-ink-muted"
                      >
                        <Icon name="check" className="mt-px size-4 shrink-0 text-accent" />{' '}
                        {feature}
                      </span>
                    ))}
                  </span>
                </span>
              </label>
            </li>
          );
        })}
        {step.noPlanLabel && (
          <li className="md:col-span-2">
            <label className={cn(optionClass(cart.planId === null), 'items-center py-4')}>
              <input
                type="radio"
                className="sr-only"
                name={groupName}
                value=""
                checked={cart.planId === null}
                onChange={() => selectPlan(null)}
              />
              <RadioDot checked={cart.planId === null} />
              <span className="text-[15px] font-semibold text-ink">{step.noPlanLabel}</span>
              <span className="ml-auto text-sm text-ink-subtle">Live view and local recording</span>
            </label>
          </li>
        )}
      </ul>
    </fieldset>
  );
}
