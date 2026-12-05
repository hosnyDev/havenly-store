import { Link } from 'react-router';
import { cn } from '../../lib/cn';
import { container } from '../../lib/layout';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';

function GlassCard({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div
      className={cn(
        'absolute flex items-center gap-3 rounded-2xl bg-white/10 p-3 pr-5 text-left shadow-[0_20px_40px_-20px_rgb(0_0_0/0.6)] ring-1 ring-white/15 backdrop-blur-md',
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Product photo with glowing rings and "live" notification cards around it. */
function HeroVisual() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-square w-full max-w-[520px]">
      <div className="absolute inset-[12%] rounded-full bg-accent/35 blur-3xl" />
      <div className="absolute inset-[22%] rounded-full bg-glow/20 blur-2xl" />
      {[0, 10, 20].map((inset: number) => (
        <div
          key={inset}
          className="absolute rounded-full border border-white/10"
          style={{ inset: `${inset}%` }}
        />
      ))}
      <img
        src="/images/products/wyze-cam-v4.webp"
        alt=""
        width={480}
        height={480}
        className="absolute inset-[18%] size-[64%] animate-float object-contain drop-shadow-[0_30px_40px_rgb(0_0_0/0.55)]"
      />

      <GlassCard className="top-[10%] left-0 animate-fade-up sm:left-[-4%]">
        <span className="grid size-10 place-items-center rounded-xl bg-accent text-white">
          <Icon name="bell" className="size-5" />
        </span>
        <span>
          <span className="block text-sm font-semibold text-white">Package delivered</span>
          <span className="block text-xs text-night-muted">Front door · just now</span>
        </span>
      </GlassCard>

      <GlassCard className="right-0 bottom-[14%] animate-fade-up [animation-delay:200ms] sm:right-[-4%]">
        <span className="grid size-10 place-items-center rounded-xl bg-success text-white">
          <Icon name="shieldCheck" className="size-5" />
        </span>
        <span>
          <span className="block text-sm font-semibold text-white">System armed</span>
          <span className="flex items-center gap-1.5 text-xs text-night-muted">
            <span className="size-1.5 rounded-full bg-[#3ee59f]" /> 6 devices online
          </span>
        </span>
      </GlassCard>

      <GlassCard className="bottom-[2%] left-[6%] animate-fade-up [animation-delay:400ms] max-sm:hidden">
        <img
          src="/images/products/wyze-battery-cam-pro-black.webp"
          alt=""
          className="size-10 rounded-xl bg-white/90 object-contain p-1"
        />
        <span>
          <span className="block text-sm font-semibold text-white">Backyard</span>
          <span className="flex items-center gap-1.5 text-xs text-night-muted">
            <span className="size-1.5 animate-pulse rounded-full bg-danger" /> Live · 2.5K HDR
          </span>
        </span>
      </GlassCard>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-night-900 text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(51_102_255/0.25),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgb(122_231_255/0.12),transparent_50%)]"
      />
      <div
        className={cn(
          container,
          'relative grid items-center gap-12 pt-14 pb-20 sm:pt-20 lg:grid-cols-[1.05fr_1fr] lg:pt-24 lg:pb-28',
        )}
      >
        <div className="flex animate-fade-up flex-col items-start">
          <Link
            to="/#starter-kit"
            className="inline-flex items-center gap-2 rounded-full bg-white/8 py-1.5 pr-3 pl-1.5 text-sm font-medium text-night-muted ring-1 ring-white/15 transition hover:text-white"
          >
            <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-white">
              New
            </span>
            The Essentials Kit, ready to ship
            <Icon name="arrowRight" className="size-4" />
          </Link>
          <h1 className="mt-6 text-[44px] leading-[1.02] font-extrabold tracking-[-0.035em] sm:text-6xl lg:text-7xl">
            Peace of mind,{' '}
            <span className="bg-gradient-to-r from-glow to-accent bg-clip-text text-transparent">
              installed in minutes.
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-night-muted sm:text-xl">
            Smart cameras, sensors and alerts that set up in minutes, not days. Build a system that
            fits your home and your budget, with no contracts, ever.
          </p>
          <div className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link to="/build" className={buttonClass('primary', 'lg')}>
              Build your system <Icon name="arrowRight" className="size-5" />
            </Link>
            <Link to="/shop/cameras" className={buttonClass('ghost-dark', 'lg')}>
              Shop cameras
            </Link>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-night-muted">
            {['Free fast shipping', '30-day returns', 'Cancel plans anytime'].map(
              (item: string) => (
                <li key={item} className="flex items-center gap-2">
                  <Icon name="check" className="size-4 text-glow" /> {item}
                </li>
              ),
            )}
          </ul>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}
