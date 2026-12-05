import { useCallback, useRef } from 'react';
import type { Product, Step } from '../../types/catalog';
import { cn } from '../../lib/cn';
import { useCart } from '../../state/cartContext';
import { stepSelectedCount } from '../../domain/selectors';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { StepIcon } from '../ui/icons';
import { PlanOptions } from './PlanOptions';
import { ProductCard } from './ProductCard';

const PANEL_TRANSITION_MS = 300;

function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

interface BuilderAccordionProps {
  /** Called by the last step's button, which leads to the summary. */
  onReviewRequested: () => void;
}

export function BuilderAccordion({ onReviewRequested }: BuilderAccordionProps) {
  const { catalog, cart, index, toggleStep, openStep } = useCart();
  const headerRefs = useRef(new Map<string, HTMLButtonElement>());
  const steps = catalog.steps;

  const goToStep = useCallback(
    (stepId: string) => {
      openStep(stepId);
      const header = headerRefs.current.get(stepId);
      if (!header) return;
      header.focus({ preventScroll: true });
      // Wait for the previous panel to collapse so the scroll target is where it'll end up.
      const reduced = prefersReducedMotion();
      window.setTimeout(
        () => header.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }),
        reduced ? 0 : PANEL_TRANSITION_MS,
      );
    },
    [openStep],
  );

  return (
    <div className="flex flex-col gap-4">
      {steps.map((step: Step, position: number) => {
        const isOpen = cart.openStepId === step.id;
        const count = stepSelectedCount(cart, step, index);
        const nextStep = steps[position + 1];
        const headerId = `step-${step.id}-header`;
        const panelId = `step-${step.id}-panel`;

        return (
          <section
            key={step.id}
            className={cn(
              'rounded-[2rem] bg-white ring-1 transition-shadow duration-300',
              isOpen ? 'shadow-card ring-line/70' : 'ring-line hover:shadow-card',
            )}
          >
            <h2>
              <button
                type="button"
                id={headerId}
                ref={(node: HTMLButtonElement | null) => {
                  if (node) headerRefs.current.set(step.id, node);
                  else headerRefs.current.delete(step.id);
                }}
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggleStep(step.id)}
                className="group flex w-full scroll-mt-28 items-center gap-3 rounded-[2rem] p-4 text-left sm:gap-4 sm:p-6"
              >
                <span
                  className={cn(
                    'grid size-11 shrink-0 place-items-center rounded-2xl transition sm:size-12',
                    isOpen
                      ? 'bg-accent text-white'
                      : count > 0
                        ? 'bg-accent-soft text-accent'
                        : 'bg-canvas text-ink-muted',
                  )}
                >
                  <StepIcon name={step.icon} className="size-6" />
                </span>{' '}
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-xs font-bold tracking-[0.14em] text-ink-subtle uppercase">
                    Step {position + 1} of {steps.length}
                  </span>{' '}
                  <span className="text-lg leading-tight font-bold text-ink transition group-hover:text-accent-strong sm:text-xl">
                    {step.title}
                  </span>
                  {/* Phones: the count sits under the title so the title has room. */}
                  {(isOpen || count > 0) && (
                    <span
                      className={cn(
                        'text-[13px] font-semibold sm:hidden',
                        count > 0 ? 'text-success' : 'text-ink-subtle',
                      )}
                    >
                      {count} selected
                    </span>
                  )}
                </span>{' '}
                <span
                  className={cn(
                    'hidden shrink-0 rounded-full px-3 py-1 text-sm font-semibold whitespace-nowrap sm:inline-flex',
                    count > 0 ? 'bg-success-soft text-success' : 'bg-canvas text-ink-subtle',
                    !isOpen && count === 0 && 'sm:hidden',
                  )}
                >
                  {count} selected
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid size-9 shrink-0 place-items-center rounded-full bg-canvas text-ink transition duration-300',
                    isOpen && 'rotate-180',
                  )}
                >
                  <Icon name="chevronDown" className="size-4" />
                </span>
              </button>
            </h2>

            <div
              id={panelId}
              role="region"
              aria-labelledby={headerId}
              inert={!isOpen}
              className={cn(
                'grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none',
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
            >
              <div className="min-h-0 overflow-hidden">
                <div className="flex flex-col gap-5 px-4 pt-1 pb-5 sm:px-6 sm:pb-6">
                  {step.kind === 'products' ? (
                    <ul className="grid gap-4 md:grid-cols-2">
                      {step.productIds
                        .map((productId: string) => index.productsById.get(productId))
                        .filter((product: Product | undefined): product is Product =>
                          Boolean(product),
                        )
                        .map((product: Product) => (
                          <li key={product.id}>
                            <ProductCard product={product} />
                          </li>
                        ))}
                    </ul>
                  ) : (
                    <PlanOptions step={step} />
                  )}

                  <button
                    type="button"
                    onClick={() => (nextStep ? goToStep(nextStep.id) : onReviewRequested())}
                    className={buttonClass('dark', 'md', 'self-end')}
                  >
                    {step.nextLabel}
                    <Icon name="arrowRight" className="size-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
