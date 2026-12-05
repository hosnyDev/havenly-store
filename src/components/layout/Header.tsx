import { useState } from 'react';
import { Link, NavLink } from 'react-router';
import { cn } from '../../lib/cn';
import { container } from '../../lib/layout';
import { company } from '../../content/company';
import { navItems } from '../../content/navigation';
import { cartItemCount } from '../../domain/selectors';
import { useCart } from '../../state/cartContext';
import { useCartDrawer } from '../../state/cartDrawerContext';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { Sheet } from '../ui/Sheet';
import { Logo } from './Logo';

export function AnnouncementBar() {
  return (
    <div className="bg-night-950 text-[13px] leading-5 font-medium text-night-muted">
      <p className={cn(container, 'flex h-9 items-center justify-center gap-6')}>
        <span className="flex items-center gap-1.5">
          <Icon name="truck" className="size-4 text-glow" />
          Free fast shipping on every order
        </span>
        <span className="hidden items-center gap-1.5 sm:flex">
          <Icon name="returns" className="size-4 text-glow" />
          30-day hassle-free returns
        </span>
        <span className="hidden items-center gap-1.5 md:flex">
          <Icon name="tag" className="size-4 text-glow" />
          No contracts, ever
        </span>
      </p>
    </div>
  );
}

function CartButton() {
  const { cart } = useCart();
  const { open } = useCartDrawer();
  const count = cartItemCount(cart);
  return (
    <button
      type="button"
      onClick={open}
      aria-haspopup="dialog"
      aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}
      className="relative grid size-11 place-items-center rounded-full text-white transition hover:bg-white/10"
    >
      <Icon name="bag" className="size-6" />
      {count > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-1 right-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1 text-[11px] leading-none font-bold text-white tabular ring-2 ring-night-900"
        >
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      labelledBy="mobile-menu-title"
      className="bg-night-900 text-white"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <h2 id="mobile-menu-title" className="sr-only">
            Menu
          </h2>
          <Logo />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid size-11 place-items-center rounded-full hover:bg-white/10"
          >
            <Icon name="close" className="size-6" />
          </button>
        </div>
        <nav aria-label="Main" className="flex-1 overflow-y-auto px-4 py-6">
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-semibold transition',
                      isActive
                        ? 'bg-white/10 text-white'
                        : 'text-night-muted hover:bg-white/5 hover:text-white',
                    )
                  }
                >
                  {item.label}
                  <Icon name="chevronRight" className="size-5 opacity-60" />
                </NavLink>
              </li>
            ))}
          </ul>
          <Link
            to="/build"
            onClick={onClose}
            className={buttonClass('primary', 'lg', 'mt-6 w-full')}
          >
            Build your system
          </Link>
        </nav>
        <div className="border-t border-white/10 px-8 py-6 text-sm text-night-muted">
          <p className="font-semibold text-white">Need a hand?</p>
          <a href={company.phone.href} className="mt-1 block hover:text-white">
            {company.phone.display}
          </a>
          <a href={`mailto:${company.emails.support}`} className="block hover:text-white">
            {company.emails.support}
          </a>
        </div>
      </div>
    </Sheet>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-night-900">
      <div className={cn(container, 'flex h-16 items-center gap-4 lg:h-[72px]')}>
        <Link to="/" aria-label="Havenly, home" className="rounded-lg">
          <Logo />
        </Link>

        <nav aria-label="Main" className="ml-8 hidden lg:block">
          <ul className="flex items-center gap-1">
            {navItems.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    cn(
                      'relative rounded-full px-4 py-2 text-[15px] font-semibold transition',
                      isActive
                        ? 'text-white after:absolute after:inset-x-4 after:-bottom-[15px] after:h-0.5 after:rounded-full after:bg-glow'
                        : 'text-night-muted hover:text-white',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <Link to="/build" className={buttonClass('primary', 'sm', 'mr-2 max-md:hidden')}>
            Build your system
          </Link>
          <CartButton />
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            aria-haspopup="dialog"
            className="grid size-11 place-items-center rounded-full text-white transition hover:bg-white/10 lg:hidden"
          >
            <Icon name="menu" className="size-6" />
          </button>
        </div>
      </div>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
