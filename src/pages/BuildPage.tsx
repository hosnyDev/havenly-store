import { useCallback, useRef } from 'react';
import { BuilderAccordion } from '../components/builder/BuilderAccordion';
import { ReviewPanel } from '../components/review/ReviewPanel';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';

export function BuildPage() {
  usePageTitle('Build your system');
  const reviewHeadingRef = useRef<HTMLHeadingElement>(null);
  const focusReview = useCallback(() => {
    const heading = reviewHeadingRef.current;
    if (!heading) return;
    heading.focus({ preventScroll: true });
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    heading.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }, []);

  return (
    <div className={cn(container, 'py-10')}>
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight">Build your system</h1>
      <div className="flex flex-col gap-8 xl:grid xl:grid-cols-[minmax(0,1fr)_400px] xl:items-start">
        <BuilderAccordion onReviewRequested={focusReview} />
        <ReviewPanel headingRef={reviewHeadingRef} />
      </div>
    </div>
  );
}
