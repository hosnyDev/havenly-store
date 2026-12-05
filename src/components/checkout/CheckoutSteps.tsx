import type { ReactNode, Ref } from 'react';
import { cn } from '../../lib/cn';
import { Icon } from '../ui/Icon';

export type StepState = 'active' | 'complete' | 'upcoming';

interface CheckoutStepProps {
  number: number;
  title: string;
  state: StepState;
  headingRef?: Ref<HTMLHeadingElement>;
  /** One-line recap shown once the step is complete. */
  summary?: ReactNode;
  onEdit?: () => void;
  children: ReactNode;
}

/** One section of the checkout: open while active, a recap with "Change" once done. */
export function CheckoutStep({
  number,
  title,
  state,
  headingRef,
  summary,
  onEdit,
  children,
}: CheckoutStepProps) {
  const headingId = `checkout-step-${number}`;
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'rounded-3xl bg-white p-5 shadow-card transition sm:p-8',
        state === 'upcoming' && 'bg-white/60 shadow-none ring-1 ring-line',
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className={cn(
            'flex items-center gap-3 text-lg font-bold sm:text-xl',
            state === 'upcoming' && 'text-ink-subtle',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold',
              state === 'complete' && 'bg-success text-white',
              state === 'active' && 'bg-accent text-white',
              state === 'upcoming' && 'bg-line text-ink-subtle',
            )}
          >
            {state === 'complete' ? <Icon name="check" className="size-4" /> : number}
          </span>
          <span>
            <span className="sr-only">
              Step {number} of 3{state === 'complete' ? ', complete' : ''}:{' '}
            </span>
            {title}
          </span>
        </h2>
        {state === 'complete' && onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="rounded-full px-3 py-1.5 text-sm font-semibold text-accent-strong hover:bg-accent-soft"
          >
            Change<span className="sr-only"> {title.toLowerCase()}</span>
          </button>
        )}
      </div>
      {state === 'complete' && summary && (
        <div className="mt-4 pl-11 text-[15px] text-ink-muted">{summary}</div>
      )}
      {state === 'active' && <div className="mt-6">{children}</div>}
    </section>
  );
}
