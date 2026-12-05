import { Link } from 'react-router';
import { buttonClass } from '../components/ui/Button';
import { usePageTitle } from '../hooks/usePageTitle';
import { container } from '../lib/layout';
import { cn } from '../lib/cn';

export function NotFoundPage() {
  usePageTitle('Page not found');
  return (
    <section className={cn(container, 'flex flex-col items-center py-28 text-center')}>
      <p className="text-sm font-bold tracking-[0.2em] text-accent uppercase">404</p>
      <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
        This page took a wrong turn.
      </h1>
      <p className="mt-4 max-w-md text-lg text-ink-muted">
        The page you’re looking for doesn’t exist or has moved. Let’s get you back somewhere safe.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className={buttonClass('primary', 'lg')}>
          Back to home
        </Link>
        <Link to="/shop" className={buttonClass('secondary', 'lg')}>
          Browse the shop
        </Link>
      </div>
    </section>
  );
}
