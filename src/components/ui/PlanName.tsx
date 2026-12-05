import type { Plan } from '../../types/catalog';
import { cn } from '../../lib/cn';

/** "Cam Unlimited", with the tier in the accent colour. */
export function PlanName({ plan, className }: { plan: Plan; className?: string }) {
  return (
    <span className={cn('font-bold text-ink', className)}>
      {plan.brand} <span className="text-accent">{plan.tier}</span>
    </span>
  );
}
