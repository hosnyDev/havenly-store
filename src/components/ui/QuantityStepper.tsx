import { type FocusEvent, useState } from 'react';
import { cn } from '../../lib/cn';

interface QuantityStepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  /** What is being counted, e.g. "Wyze Cam v4, White". Used in accessible labels. */
  itemLabel: string;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Minus / value / plus control. Limits use aria-disabled rather than `disabled` so
 * the button keeps focus when it hits its limit (a disabled button would drop focus).
 */
export function QuantityStepper({
  value,
  min,
  max,
  onChange,
  itemLabel,
  size = 'md',
  className,
}: QuantityStepperProps) {
  // Only the stepper being operated announces its value; the same quantity is often
  // shown by a second stepper (card + cart line) and both would otherwise speak.
  const [hasFocus, setHasFocus] = useState(false);
  const canDecrease = value > min;
  const canIncrease = value < max;
  const isSmall = size === 'sm';

  const buttonClass = (enabled: boolean) =>
    cn(
      'relative grid shrink-0 place-items-center rounded-full transition',
      // Small buttons get an invisible ring so the touch target stays 40px.
      isSmall ? 'size-8 before:absolute before:-inset-1 before:content-[""]' : 'size-10',
      enabled ? 'text-ink hover:bg-canvas active:bg-line' : 'cursor-not-allowed text-ink/25',
    );

  return (
    <div
      role="group"
      aria-label={`Quantity of ${itemLabel}`}
      onFocus={() => setHasFocus(true)}
      onBlur={(event: FocusEvent<HTMLDivElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHasFocus(false);
      }}
      className={cn(
        'inline-flex shrink-0 items-center rounded-full bg-white ring-1 ring-line',
        className,
      )}
    >
      <button
        type="button"
        className={buttonClass(canDecrease)}
        aria-label={`Remove one ${itemLabel}`}
        aria-disabled={!canDecrease}
        onClick={() => canDecrease && onChange(value - 1)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
          <path d="M3 8h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <span
        aria-live={hasFocus ? 'polite' : 'off'}
        aria-atomic="true"
        className={cn(
          'min-w-6 text-center font-semibold text-ink tabular',
          isSmall ? 'text-sm' : 'text-base',
        )}
      >
        <span className="sr-only">Quantity: </span>
        {value}
      </span>
      <button
        type="button"
        className={buttonClass(canIncrease)}
        aria-label={`Add one ${itemLabel}`}
        aria-disabled={!canIncrease}
        onClick={() => canIncrease && onChange(value + 1)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-3.5">
          <path d="M3 8h10M8 3v10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
