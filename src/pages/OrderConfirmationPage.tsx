import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { OrderDetails } from '../components/orders/OrderDetails';
import { buttonClass } from '../components/ui/Button';
import { Icon, type IconName } from '../components/ui/Icon';
import { company } from '../content/company';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';
import { loadLastOrder } from '../state/checkoutStorage';

const NEXT_STEPS: Array<{ icon: IconName; title: string; body: string }> = [
  {
    icon: 'package',
    title: 'We pack it today',
    body: 'Orders placed before 2 pm PT leave our warehouse the same business day.',
  },
  {
    icon: 'truck',
    title: 'Track it anytime',
    body: 'Look your order up with its number and your email. No account needed.',
  },
  {
    icon: 'bolt',
    title: 'Set up in minutes',
    body: 'Plug everything in, follow the in-app steps, and you’re protected in about 10 minutes.',
  },
];

/** The thank-you page right after checkout. Older orders are looked up on /track. */
export function OrderConfirmationPage() {
  const { orderNumber = '' } = useParams();
  const [order] = useState(loadLastOrder);
  usePageTitle(`Order ${orderNumber} confirmed`);

  if (!order || order.orderNumber !== orderNumber) {
    return <Navigate to={`/track?order=${encodeURIComponent(orderNumber)}`} replace />;
  }

  return (
    <div className="bg-canvas">
      <section className="border-b border-line bg-white">
        <div className={cn(container, 'flex flex-col items-center py-12 text-center sm:py-16')}>
          <span className="grid size-16 animate-fade-up place-items-center rounded-full bg-success-soft text-success">
            <Icon name="check" className="size-8" />
          </span>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Thank you, {order.shippingAddress.firstName}!
          </h1>
          <p className="mt-3 max-w-xl text-lg text-ink-muted">
            Your order <strong className="font-bold text-ink">{order.orderNumber}</strong> is
            confirmed. Keep this number handy to track it.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/track"
              state={{ orderNumber: order.orderNumber, email: order.contact.email }}
              className={buttonClass('primary', 'lg')}
            >
              <Icon name="truck" className="size-5" /> Track this order
            </Link>
            <Link to="/shop" className={buttonClass('secondary', 'lg')}>
              Continue shopping
            </Link>
          </div>
        </div>
      </section>

      <div
        className={cn(
          container,
          'grid items-start gap-6 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8',
        )}
      >
        <section
          aria-labelledby="order-details-title"
          className="rounded-3xl bg-white p-5 shadow-card sm:p-8"
        >
          <h2 id="order-details-title" className="mb-6 text-xl font-bold">
            Order details
          </h2>
          <OrderDetails order={order} />
        </section>

        <div className="flex flex-col gap-6">
          <section
            aria-labelledby="next-steps-title"
            className="rounded-3xl bg-night-900 p-6 text-white sm:p-8"
          >
            <h2 id="next-steps-title" className="text-xl font-bold">
              What happens next
            </h2>
            <ol className="mt-6 flex flex-col gap-5">
              {NEXT_STEPS.map((step: (typeof NEXT_STEPS)[number]) => (
                <li key={step.title} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 text-glow">
                    <Icon name={step.icon} className="size-5" />
                  </span>
                  <div>
                    <p className="font-semibold">{step.title}</p>
                    <p className="mt-0.5 text-sm text-night-muted">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section
            aria-labelledby="order-help-title"
            className="rounded-3xl bg-white p-6 shadow-card"
          >
            <h2 id="order-help-title" className="font-bold">
              Questions about your order?
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Our Portland team is here {company.hours[0].days}, {company.hours[0].time}, and{' '}
              {company.hours[1].days}, {company.hours[1].time}.
            </p>
            <div className="mt-4 flex flex-col gap-2 text-[15px] font-semibold">
              <a
                href={company.phone.href}
                className="flex items-center gap-2 text-accent-strong hover:underline"
              >
                <Icon name="phone" className="size-4" /> {company.phone.display}
              </a>
              <Link
                to={`/contact?topic=order&order=${order.orderNumber}`}
                className="flex items-center gap-2 text-accent-strong hover:underline"
              >
                <Icon name="mail" className="size-4" /> Send us a message
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
