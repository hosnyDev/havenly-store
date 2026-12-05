import { useCallback, useRef } from 'react';
import { Link } from 'react-router';
import { BuilderAccordion } from '../components/builder/BuilderAccordion';
import { SystemSummary } from '../components/builder/SystemSummary';
import { Breadcrumbs } from '../components/product/Breadcrumbs';
import { buttonClass } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { starterKitCart, stepSelectedCount, totals as computeTotals } from '../domain/selectors';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';
import { formatCents } from '../lib/money';
import { useCart } from '../state/cartContext';
import type { Step } from '../types/catalog';

function StarterKitPrompt() {
  const { index, catalog, addStarterKit } = useCart();
  const kitTotals = computeTotals(starterKitCart(index), index);
  return (
    <div className="flex flex-col gap-4 rounded-[2rem] bg-night-900 p-6 text-white sm:flex-row sm:items-center sm:p-7">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/10 text-glow">
        <Icon name="sparkles" className="size-6" />
      </span>
      <div className="flex-1">
        <p className="font-bold">Not sure where to start?</p>
        <p className="text-sm text-night-muted">
          Load {catalog.starterKit.title} ({formatCents(kitTotals.totalCents)}) and adjust it step
          by step.
        </p>
      </div>
      <button type="button" onClick={addStarterKit} className={buttonClass('primary', 'md')}>
        Start from the kit
      </button>
    </div>
  );
}

/** Phones and tablets: the total stays in view while you build. */
function MobileTotalBar({ onReview }: { onReview: () => void }) {
  const { cart, index } = useCart();
  const summary = computeTotals(cart, index);
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 px-4 py-3 backdrop-blur xl:hidden">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4">
        <p className="text-sm text-ink-muted">
          {summary.itemCount} {summary.itemCount === 1 ? 'item' : 'items'}
          <span className="block text-lg font-extrabold text-ink tabular">
            {formatCents(summary.totalCents)}
          </span>
        </p>
        <div className="flex gap-2">
          <button type="button" onClick={onReview} className={buttonClass('secondary', 'md')}>
            Review
          </button>
          {summary.itemCount > 0 && (
            <Link to="/checkout" className={buttonClass('primary', 'md')}>
              Checkout
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export function BuildPage() {
  usePageTitle('Build your system');
  const { cart, catalog, index } = useCart();
  const summaryHeadingRef = useRef<HTMLHeadingElement>(null);
  const isEmpty = Object.keys(cart.quantities).length === 0 && cart.planId === null;
  const completed = catalog.steps.filter(
    (step: Step) => stepSelectedCount(cart, step, index) > 0,
  ).length;

  const focusSummary = useCallback(() => {
    const heading = summaryHeadingRef.current;
    if (!heading) return;
    heading.focus({ preventScroll: true });
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    heading.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }, []);

  return (
    <div className="bg-canvas pb-24 xl:pb-0">
      <div className={cn(container, 'pt-8 pb-16')}>
        <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Build your system' }]} />
        <div className="mt-5 flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">
              Build your system
            </h1>
            <p className="mt-3 max-w-xl text-lg text-ink-muted">
              Four quick steps. Your cart updates as you go, so you can check out whenever you’re
              ready.
            </p>
          </div>
          <div
            className="flex items-center gap-3"
            aria-label={`${completed} of ${catalog.steps.length} steps have a selection`}
            role="img"
          >
            <div className="flex gap-1.5" aria-hidden="true">
              {catalog.steps.map((step: Step) => (
                <span
                  key={step.id}
                  className={cn(
                    'h-2 w-8 rounded-full transition',
                    stepSelectedCount(cart, step, index) > 0 ? 'bg-accent' : 'bg-line',
                  )}
                />
              ))}
            </div>
            <span className="text-sm font-semibold text-ink-muted" aria-hidden="true">
              {completed}/{catalog.steps.length}
            </span>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_420px] xl:items-start">
          <div className="flex flex-col gap-4">
            {isEmpty && <StarterKitPrompt />}
            <BuilderAccordion onReviewRequested={focusSummary} />
          </div>
          <SystemSummary headingRef={summaryHeadingRef} />
        </div>
      </div>
      <MobileTotalBar onReview={focusSummary} />
    </div>
  );
}
