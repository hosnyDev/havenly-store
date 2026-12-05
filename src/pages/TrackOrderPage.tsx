import { type FormEvent, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router';
import { ApiError } from '../api/http';
import { fetchOrder } from '../api/orders';
import { TextField } from '../components/form/Field';
import { focusFirstInvalid } from '../lib/forms';
import { OrderDetails } from '../components/orders/OrderDetails';
import { OrderTimeline } from '../components/orders/OrderTimeline';
import { buttonClass } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { type FieldErrors, isEmail, ORDER_NUMBER_PATTERN } from '../domain/validation';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';
import { orderStatusLabel } from '../lib/orderProgress';
import type { Order } from '../types/order';

type Lookup =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'found'; order: Order };

function validateLookup(orderNumber: string, email: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!orderNumber) errors.orderNumber = 'Enter your order number.';
  else if (!ORDER_NUMBER_PATTERN.test(orderNumber))
    errors.orderNumber = 'Order numbers look like HV-7K3M9Q.';
  if (!email.trim()) errors.email = 'Enter the email you used at checkout.';
  else if (!isEmail(email)) errors.email = 'Enter an email address like name@example.com.';
  return errors;
}

function lookupError(error: unknown): string {
  if (error instanceof ApiError && error.status === 404) {
    return 'We couldn’t find an order with that number and email. Check both and try again.';
  }
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
}

function normalizeOrderNumber(value: string): string {
  const compact = value.trim().toUpperCase().replace(/\s+/g, '');
  return /^[A-Z0-9]{6}$/.test(compact) ? `HV-${compact}` : compact;
}

/**
 * Order lookup by number and email (no account needed). The confirmation page links
 * here with both in router state, so the email never ends up in the URL.
 */
export function TrackOrderPage() {
  usePageTitle('Track your order');
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const handoff = (location.state ?? {}) as { orderNumber?: string; email?: string };
  const [orderNumber, setOrderNumber] = useState(
    handoff.orderNumber ?? searchParams.get('order') ?? '',
  );
  const [email, setEmail] = useState(handoff.email ?? '');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [lookup, setLookup] = useState<Lookup>(() =>
    handoff.orderNumber && handoff.email ? { status: 'loading' } : { status: 'idle' },
  );
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const requestId = useRef(0);

  const showOrder = (order: Order) => {
    setLookup({ status: 'found', order });
    window.requestAnimationFrame(() => resultRef.current?.focus());
  };

  const find = async (number: string, address: string) => {
    const id = (requestId.current += 1);
    try {
      const order = await fetchOrder(number, address.trim());
      if (id === requestId.current) showOrder(order);
    } catch (error) {
      if (id === requestId.current) setLookup({ status: 'error', message: lookupError(error) });
    }
  };

  // Arriving from the confirmation page: look the order up straight away.
  useEffect(() => {
    if (!handoff.orderNumber || !handoff.email) return;
    let cancelled = false;
    fetchOrder(handoff.orderNumber, handoff.email).then(
      (order: Order) => {
        if (!cancelled) showOrder(order);
      },
      (error: unknown) => {
        if (!cancelled) setLookup({ status: 'error', message: lookupError(error) });
      },
    );
    return () => {
      cancelled = true;
    };
    // Only on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const number = normalizeOrderNumber(orderNumber);
    setOrderNumber(number);
    const found = validateLookup(number, email);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      window.requestAnimationFrame(() => focusFirstInvalid(formRef.current));
      return;
    }
    setLookup({ status: 'loading' });
    void find(number, email);
  };

  return (
    <div className="bg-canvas">
      <section className="bg-night-900 text-white">
        <div className={cn(container, 'py-12 sm:py-16')}>
          <p className="text-sm font-semibold tracking-wide text-glow uppercase">Order status</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Track your order
          </h1>
          <p className="mt-3 max-w-xl text-lg text-night-muted">
            Enter the order number from your confirmation and the email you used at checkout.
          </p>
        </div>
      </section>

      <div className={cn(container, 'flex flex-col gap-6 py-10 sm:py-14')}>
        <form
          ref={formRef}
          noValidate
          onSubmit={submit}
          aria-label="Find your order"
          className="grid items-start gap-4 rounded-3xl bg-white p-5 shadow-card sm:p-8 md:grid-cols-[1fr_1.4fr_auto]"
        >
          <TextField
            label="Order number"
            name="orderNumber"
            placeholder="HV-7K3M9Q"
            autoCapitalize="characters"
            spellCheck={false}
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            error={errors.orderNumber}
          />
          <TextField
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            spellCheck={false}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            error={errors.email}
          />
          <button
            type="submit"
            aria-disabled={lookup.status === 'loading' || undefined}
            className={buttonClass('primary', 'lg', 'md:mt-7')}
          >
            <Icon name="search" className="size-4" />
            {lookup.status === 'loading' ? 'Looking…' : 'Find my order'}
          </button>
        </form>

        <div aria-live="polite">
          {lookup.status === 'error' && (
            <p className="flex items-start gap-3 rounded-2xl bg-danger-soft p-4 text-sm font-medium text-danger">
              <Icon name="alert" className="mt-0.5 size-5 shrink-0" /> {lookup.message}
            </p>
          )}
        </div>

        {lookup.status === 'found' && (
          <section
            aria-labelledby="tracked-order-title"
            className="flex animate-fade-up flex-col gap-8 rounded-3xl bg-white p-5 shadow-card sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="tracked-order-title"
                ref={resultRef}
                tabIndex={-1}
                className="text-xl font-bold sm:text-2xl"
              >
                Order {lookup.order.orderNumber}
              </h2>
              <span className="rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-success">
                {orderStatusLabel(lookup.order)}
              </span>
            </div>
            <OrderTimeline order={lookup.order} />
            <OrderDetails order={lookup.order} />
          </section>
        )}

        {lookup.status !== 'found' && (
          <p className="text-center text-sm text-ink-muted">
            Can’t find your confirmation?{' '}
            <Link to="/contact" className="font-semibold text-accent-strong hover:underline">
              Contact our team
            </Link>{' '}
            and we’ll look it up for you.
          </p>
        )}
      </div>
    </div>
  );
}
