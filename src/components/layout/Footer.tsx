import { Link } from 'react-router';
import { cn } from '../../lib/cn';
import { container } from '../../lib/layout';
import { company } from '../../content/company';
import { Icon } from '../ui/Icon';
import { Logo } from './Logo';
import { NewsletterForm } from './NewsletterForm';

const columns = [
  {
    title: 'Shop',
    links: [
      { to: '/shop/cameras', label: 'Cameras' },
      { to: '/shop/sensors', label: 'Sensors' },
      { to: '/shop/accessories', label: 'Accessories' },
      { to: '/build', label: 'Build a system' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About us' },
      { to: '/contact', label: 'Contact us' },
      { to: '/about#careers', label: 'Careers' },
    ],
  },
  {
    title: 'Support',
    links: [
      { to: '/track', label: 'Track an order' },
      { to: '/contact#faq', label: 'Shipping and returns' },
      { to: '/contact#faq', label: 'Warranty' },
    ],
  },
] as const;

export function Footer() {
  return (
    <footer className="bg-night-950 text-night-muted">
      <div className={cn(container, 'grid gap-12 py-16 lg:grid-cols-[1.3fr_2fr] lg:gap-20')}>
        <div className="flex flex-col gap-6">
          <Logo />
          <p className="max-w-sm text-[15px] leading-relaxed">
            Smart cameras, sensors and monitoring plans for every home. {company.tagline}
          </p>
          <NewsletterForm />
        </div>

        <div className="grid grid-cols-2 gap-10 sm:grid-cols-[1fr_1fr_1fr_1.5fr]">
          {columns.map((column) => (
            <nav key={column.title} aria-label={column.title}>
              <h2 className="text-sm font-semibold text-white">{column.title}</h2>
              <ul className="mt-4 flex flex-col gap-3 text-[15px]">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="transition hover:text-white">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
          <div className="col-span-2 sm:col-span-1">
            <h2 className="text-sm font-semibold text-white">Talk to us</h2>
            <ul className="mt-4 flex flex-col gap-3 text-[15px]">
              <li>
                <a
                  href={company.phone.href}
                  className="flex items-center gap-2 whitespace-nowrap hover:text-white"
                >
                  <Icon name="phone" className="size-4 shrink-0" /> {company.phone.display}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${company.emails.support}`}
                  className="flex items-center gap-2 whitespace-nowrap hover:text-white"
                >
                  <Icon name="mail" className="size-4 shrink-0" /> {company.emails.support}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Icon name="clock" className="mt-0.5 size-4 shrink-0" />
                <span>{company.hours[0].time}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className={cn(container, 'flex flex-col gap-3 py-8 text-[13px] leading-relaxed')}>
          <p>
            © {new Date().getFullYear()} {company.legalName} All rights reserved.
          </p>
          <p className="max-w-4xl text-night-muted/80">
            Havenly is a fictional store built as a portfolio demo. No real orders are taken or
            charged. Product names and photos belong to their respective owners and are used for
            demonstration only; Havenly is not affiliated with or endorsed by them.
          </p>
        </div>
      </div>
    </footer>
  );
}
