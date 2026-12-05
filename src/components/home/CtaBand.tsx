import { Link } from 'react-router';
import { cn } from '../../lib/cn';
import { container } from '../../lib/layout';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';

export function CtaBand() {
  return (
    <section aria-labelledby="cta-title" className={cn(container, 'pb-20 sm:pb-24')}>
      <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-accent to-accent-strong px-8 py-14 text-center text-white sm:px-16 sm:py-20">
        <div
          aria-hidden="true"
          className="absolute -top-20 -left-20 size-72 rounded-full bg-glow/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -right-16 -bottom-24 size-72 rounded-full bg-night-900/40 blur-3xl"
        />
        <h2
          id="cta-title"
          className="relative text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl"
        >
          Ready when you are.
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl text-lg text-white/85">
          Build your system in about three minutes. It ships free, and you have 30 days to love it.
        </p>
        <div className="relative mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/build" className={buttonClass('dark', 'lg')}>
            Build your system <Icon name="arrowRight" className="size-5" />
          </Link>
          <Link to="/contact" className={buttonClass('ghost-dark', 'lg')}>
            Talk to a human
          </Link>
        </div>
      </div>
    </section>
  );
}
