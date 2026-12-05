import { type RefObject, useEffect, useMemo, useRef } from 'react';
import {
  type ReviewGroup,
  type ReviewLine,
  reviewGroups,
  selectedPlan,
} from '../../domain/selectors';
import { cn } from '../../lib/cn';
import { useCart } from '../../state/cartContext';
import { CartLineItem } from './CartLineItem';
import { PlanLine } from './PlanLine';

interface CartLinesProps {
  size: 'compact' | 'full';
  /** Where focus goes when the last line is removed. */
  fallbackFocusRef: RefObject<HTMLElement | null>;
  onNavigate?: () => void;
}

const groupLabelClass = 'text-xs font-bold tracking-[0.14em] text-ink-subtle uppercase';

/** Every cart line, grouped by category, followed by the plan. */
export function CartLines({ size, fallbackFocusRef, onNavigate }: CartLinesProps) {
  const { cart, index, setQuantity, selectPlan } = useCart();
  const groups = useMemo(() => reviewGroups(cart, index), [cart, index]);
  const plan = selectedPlan(cart, index);
  const listRef = useRef<HTMLDivElement>(null);
  const pendingFocusKey = useRef<string | null>(null);

  // A removed line takes its focused button with it, which would drop focus to <body>.
  // Move it to the neighbouring line instead (or the fallback when nothing is left).
  const rememberNeighbour = (key: string) => {
    const keys = Array.from(
      listRef.current?.querySelectorAll<HTMLElement>('[data-line-key]') ?? [],
    ).map((element: HTMLElement) => element.dataset.lineKey ?? '');
    const position = keys.indexOf(key);
    pendingFocusKey.current = keys[position + 1] ?? keys[position - 1] ?? '';
  };

  const handleQuantityChange = (line: ReviewLine, quantity: number) => {
    if (quantity === 0) rememberNeighbour(line.key);
    setQuantity(line.product.id, line.variantId, quantity);
  };

  useEffect(() => {
    const key = pendingFocusKey.current;
    if (key === null) return;
    pendingFocusKey.current = null;
    const target = key
      ? listRef.current?.querySelector<HTMLElement>(`[data-line-key="${CSS.escape(key)}"] button`)
      : null;
    (target ?? fallbackFocusRef.current)?.focus();
  }, [groups, plan, fallbackFocusRef]);

  return (
    <div ref={listRef} className={cn('flex flex-col', size === 'full' ? 'gap-8' : 'gap-5')}>
      {groups.map((group: ReviewGroup) => (
        <section key={group.category.id} aria-labelledby={`cart-${size}-${group.category.id}`}>
          <h3 id={`cart-${size}-${group.category.id}`} className={groupLabelClass}>
            {group.category.label}
          </h3>
          <ul className="divide-y divide-line">
            {group.lines.map((line: ReviewLine) => (
              <CartLineItem
                key={line.key}
                line={line}
                size={size}
                onQuantityChange={handleQuantityChange}
                onNavigate={onNavigate}
              />
            ))}
          </ul>
        </section>
      ))}
      {plan && (
        <section aria-labelledby={`cart-${size}-plan`} data-line-key="plan">
          <h3 id={`cart-${size}-plan`} className={groupLabelClass}>
            Monitoring plan
          </h3>
          <PlanLine
            plan={plan}
            onRemove={() => {
              rememberNeighbour('plan');
              selectPlan(null);
            }}
          />
        </section>
      )}
    </div>
  );
}
