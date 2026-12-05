import { Link, Outlet } from 'react-router';
import { Logo } from '../components/layout/Logo';
import { RouteFocus } from '../components/layout/RouteFocus';
import { SkipLink } from '../components/layout/SkipLink';
import { Icon } from '../components/ui/Icon';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';

/** Distraction-free layout for checkout: no navigation to wander off into. */
export function CheckoutLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <SkipLink />
      <header className="bg-night-900">
        <div className={cn(container, 'flex h-16 items-center justify-between gap-4')}>
          <Link to="/" aria-label="Havenly, home" className="rounded-lg">
            <Logo />
          </Link>
          <p className="flex items-center gap-2 text-sm font-semibold text-night-muted">
            <Icon name="lock" className="size-4 text-glow" /> Secure checkout
          </p>
        </div>
      </header>
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-line bg-white">
        <p className={cn(container, 'py-6 text-center text-[13px] text-ink-subtle')}>
          Demo store: no real payment is taken. Use one of the test cards shown at the payment step.{' '}
          <Link
            to="/contact"
            className="font-semibold text-ink-muted underline-offset-2 hover:underline"
          >
            Need help?
          </Link>
        </p>
      </footer>
      <RouteFocus />
    </div>
  );
}
