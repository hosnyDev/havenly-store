import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ApiError } from '../api/http';
import { placeOrder } from '../api/orders';
import { EmptyCart } from '../components/cart/EmptyCart';
import { CheckoutStep, type StepState } from '../components/checkout/CheckoutSteps';
import { CheckoutSummary } from '../components/checkout/CheckoutSummary';
import { DetailsForm } from '../components/checkout/DetailsForm';
import { PaymentForm } from '../components/checkout/PaymentForm';
import { ShippingMethodOptions } from '../components/checkout/ShippingMethodOptions';
import { buttonClass } from '../components/ui/Button';
import { Icon } from '../components/ui/Icon';
import { shippingMethodOf } from '../domain/catalogIndex';
import { cartItemCount, cartItems, totals as computeTotals } from '../domain/selectors';
import { deliveryWindow } from '../domain/shipping';
import {
  type Address,
  type FieldErrors,
  validateAddress,
  validateContactDetails,
} from '../domain/validation';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { formatDeliveryWindow } from '../lib/dates';
import { container } from '../lib/layout';
import { formatCents } from '../lib/money';
import type { PaymentToken } from '../lib/payment';
import { useCart } from '../state/cartContext';
import {
  type CheckoutDetails,
  type CheckoutStepId,
  clearDraft,
  EMPTY_DETAILS,
  loadDraft,
  saveDraft,
  saveLastOrder,
} from '../state/checkoutStorage';

const STEPS: CheckoutStepId[] = ['details', 'delivery', 'payment'];

function toAddress(details: CheckoutDetails): Address {
  return {
    firstName: details.firstName.trim(),
    lastName: details.lastName.trim(),
    address1: details.address1.trim(),
    ...(details.address2.trim() ? { address2: details.address2.trim() } : {}),
    city: details.city.trim(),
    state: details.state,
    postalCode: details.postalCode.trim(),
    country: 'US',
  };
}

function validateDetails(details: CheckoutDetails): FieldErrors {
  return {
    ...validateContactDetails({ email: details.email, phone: details.phone }),
    ...validateAddress(toAddress(details)),
  };
}

export function CheckoutPage() {
  usePageTitle('Checkout');
  const { cart, index, catalog, clearCart } = useCart();
  const navigate = useNavigate();

  const [draft] = useState(loadDraft);
  const [details, setDetails] = useState<CheckoutDetails>(draft?.details ?? EMPTY_DETAILS);
  const [detailsErrors, setDetailsErrors] = useState<FieldErrors>({});
  const [shippingMethodId, setShippingMethodId] = useState(
    () => shippingMethodOf(index, draft?.shippingMethodId).id,
  );
  // A refresh mid-checkout comes back to the same step, unless the details are incomplete.
  const [step, setStep] = useState<CheckoutStepId>(() =>
    draft && Object.keys(validateDetails(draft.details)).length === 0 ? draft.step : 'details',
  );
  const [notice, setNotice] = useState<string | null>(null);
  const [payError, setPayError] = useState<ReactNode>(null);
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState(false);

  const detailsHeading = useRef<HTMLHeadingElement>(null);
  const deliveryHeading = useRef<HTMLHeadingElement>(null);
  const paymentHeading = useRef<HTMLHeadingElement>(null);
  const previousStep = useRef(step);

  useEffect(() => {
    if (placed) return;
    saveDraft({ details, shippingMethodId, step });
  }, [details, shippingMethodId, step, placed]);

  // Moving between steps takes focus to the new step, so keyboard users follow along.
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    const heading = {
      details: detailsHeading,
      delivery: deliveryHeading,
      payment: paymentHeading,
    }[step].current;
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [step]);

  const summary = computeTotals(cart, index, shippingMethodId);
  const method = summary.shippingMethod;

  if (placed) {
    return (
      <div className={cn(container, 'py-24 text-center')}>
        <h1 className="text-2xl font-bold">Finishing your order…</h1>
      </div>
    );
  }

  if (cartItemCount(cart) === 0) {
    return (
      <div className={cn(container, 'max-w-2xl py-12 sm:py-16')}>
        <h1 className="text-3xl font-extrabold tracking-tight">Checkout</h1>
        <div className="mt-8 rounded-3xl bg-white shadow-card">
          <EmptyCart />
        </div>
      </div>
    );
  }

  const stateOf = (id: CheckoutStepId): StepState => {
    const current = STEPS.indexOf(step);
    const position = STEPS.indexOf(id);
    if (position === current) return 'active';
    return position < current ? 'complete' : 'upcoming';
  };

  const goTo = (id: CheckoutStepId) => {
    setNotice(null);
    setPayError(null);
    setStep(id);
  };

  const changeDetail = (field: keyof CheckoutDetails, value: string) => {
    const next = { ...details, [field]: value };
    setDetails(next);
    if (detailsErrors[field]) {
      const { [field]: previous, ...rest } = detailsErrors;
      const again = validateDetails(next)[field];
      setDetailsErrors(again ? { ...rest, [field]: again } : rest);
    }
  };

  const submitDetails = () => {
    const found = validateDetails(details);
    setDetailsErrors(found);
    if (Object.keys(found).length === 0) goTo('delivery');
    return found;
  };

  const pay = async (payment: PaymentToken) => {
    setSubmitting(true);
    setPayError(null);
    try {
      const order = await placeOrder({
        items: cartItems(cart),
        planId: cart.planId,
        shippingMethodId,
        contact: {
          email: details.email.trim(),
          ...(details.phone.trim() ? { phone: details.phone.trim() } : {}),
        },
        shippingAddress: toAddress(details),
        payment,
        expectedTotalCents: summary.totalCents,
      });
      saveLastOrder(order);
      clearDraft();
      setPlaced(true);
      clearCart();
      navigate(`/orders/${order.orderNumber}`, { replace: true });
    } catch (error) {
      const apiError = error instanceof ApiError ? error : new ApiError(0, {});
      if (apiError.status === 402) {
        setPayError(`${apiError.message} You haven’t been charged.`);
      } else if (apiError.status === 409 && apiError.code === 'price_changed') {
        const serverTotal = apiError.body.totalCents;
        setPayError(
          <>
            <p>
              Prices changed while you were checking out
              {typeof serverTotal === 'number' && (
                <> and your total is now {formatCents(serverTotal)}</>
              )}
              . You haven’t been charged.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-2 font-semibold underline underline-offset-2"
            >
              Refresh prices
            </button>
          </>,
        );
      } else if (apiError.status === 422 && Object.keys(apiError.fields).length > 0) {
        setDetailsErrors(apiError.fields);
        setStep('details');
        setNotice(apiError.message);
      } else if (apiError.status === 429) {
        setPayError('Too many attempts in a short time. Please wait a minute and try again.');
      } else {
        setPayError(
          apiError.status === 0 || apiError.status >= 500
            ? `${apiError.message} You haven’t been charged.`
            : apiError.message,
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const windowLabel = formatDeliveryWindow(deliveryWindow(method, new Date()));

  return (
    <div className={cn(container, 'py-8 sm:py-12')}>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Checkout</h1>
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-accent-strong hover:underline"
        >
          <Icon name="arrowLeft" className="size-4" /> Back to cart
        </Link>
      </div>

      <div className="mt-6 grid items-start gap-6 sm:mt-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-8">
        <div className="lg:col-start-2 lg:row-start-1">
          <CheckoutSummary shippingMethodId={shippingMethodId} />
        </div>

        <div className="flex flex-col gap-4 lg:col-start-1 lg:row-start-1">
          {notice && (
            <p
              role="alert"
              className="flex items-start gap-3 rounded-2xl bg-danger-soft p-4 text-sm font-medium text-danger"
            >
              <Icon name="alert" className="mt-0.5 size-5 shrink-0" /> {notice}
            </p>
          )}

          <CheckoutStep
            number={1}
            title="Contact and shipping"
            state={stateOf('details')}
            headingRef={detailsHeading}
            onEdit={() => goTo('details')}
            summary={
              <>
                <p className="font-medium text-ink">
                  {details.email}
                  {details.phone && <> · {details.phone}</>}
                </p>
                <p>
                  {details.firstName} {details.lastName}, {details.address1}
                  {details.address2 && <>, {details.address2}</>}, {details.city}, {details.state}{' '}
                  {details.postalCode}
                </p>
              </>
            }
          >
            <DetailsForm
              values={details}
              errors={detailsErrors}
              onChange={changeDetail}
              onSubmit={submitDetails}
            />
          </CheckoutStep>

          <CheckoutStep
            number={2}
            title="Delivery"
            state={stateOf('delivery')}
            headingRef={deliveryHeading}
            onEdit={() => goTo('delivery')}
            summary={
              <p>
                <span className="font-medium text-ink">{method.label}</span> ·{' '}
                {method.priceCents === 0 ? 'Free' : formatCents(method.priceCents)} · Arrives{' '}
                {windowLabel}
              </p>
            }
          >
            <div className="flex flex-col gap-6">
              <ShippingMethodOptions
                methods={catalog.shippingMethods}
                value={shippingMethodId}
                onChange={setShippingMethodId}
              />
              <button
                type="button"
                onClick={() => goTo('payment')}
                className={buttonClass('primary', 'lg', 'w-full sm:w-auto sm:self-end')}
              >
                Continue to payment <Icon name="arrowRight" className="size-4" />
              </button>
            </div>
          </CheckoutStep>

          <CheckoutStep
            number={3}
            title="Payment"
            state={stateOf('payment')}
            headingRef={paymentHeading}
          >
            <PaymentForm
              totalCents={summary.totalCents}
              defaultName={`${details.firstName} ${details.lastName}`.trim()}
              submitting={submitting}
              error={payError}
              onPay={pay}
            />
          </CheckoutStep>
        </div>
      </div>
    </div>
  );
}
