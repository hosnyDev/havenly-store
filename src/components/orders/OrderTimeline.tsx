import { cn } from '../../lib/cn';
import { type TrackingStep, trackingSteps } from '../../lib/orderProgress';
import type { Order } from '../../types/order';
import { Icon } from '../ui/Icon';

export function OrderTimeline({ order, now }: { order: Order; now?: Date }) {
  const steps = trackingSteps(order, now);
  return (
    <ol className="grid gap-4 sm:grid-cols-3 sm:gap-2">
      {steps.map((step: TrackingStep, position: number) => (
        <li key={step.id} className="relative flex gap-3 sm:flex-col">
          {position < steps.length - 1 && (
            <span
              aria-hidden="true"
              className={cn(
                'absolute top-9 left-[17px] h-[calc(100%-1.25rem)] w-0.5 sm:top-[17px] sm:left-9 sm:h-0.5 sm:w-[calc(100%-2.5rem)]',
                steps[position + 1].done ? 'bg-success' : 'bg-line',
              )}
            />
          )}
          <span
            className={cn(
              'relative grid size-9 shrink-0 place-items-center rounded-full',
              step.done ? 'bg-success text-white' : 'bg-white text-ink-subtle ring-2 ring-line',
            )}
          >
            {step.done ? (
              <Icon name="check" className="size-4" />
            ) : (
              <span className="size-2 rounded-full bg-current" />
            )}
          </span>
          <div className="text-sm">
            <p className={cn('font-semibold', step.done ? 'text-ink' : 'text-ink-muted')}>
              {step.label}
              <span className="sr-only">{step.done ? ' (done)' : ' (upcoming)'}</span>
            </p>
            <p className="text-ink-subtle">{step.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
