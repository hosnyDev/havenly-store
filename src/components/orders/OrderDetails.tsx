import type { ReactNode } from 'react';
import { formatDeliveryWindow } from '../../lib/dates';
import { formatCents } from '../../lib/money';
import type { Order, OrderLine } from '../../types/order';
import { SummaryLines } from '../checkout/SummaryLines';
import { Icon, type IconName } from '../ui/Icon';

function InfoCard({
  icon,
  title,
  children,
}: {
  icon: IconName;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-3 rounded-2xl bg-canvas p-4">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-accent ring-1 ring-line">
        <Icon name={icon} className="size-5" />
      </span>
      <div className="min-w-0 text-sm text-ink-muted">
        <h3 className="font-semibold text-ink">{title}</h3>
        <div className="mt-0.5 break-words">{children}</div>
      </div>
    </div>
  );
}

function Row({
  label,
  children,
  strong,
}: {
  label: string;
  children: ReactNode;
  strong?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className={strong ? 'text-base font-semibold text-ink' : undefined}>{label}</dt>
      <dd className={strong ? 'text-xl font-extrabold text-ink tabular' : 'text-ink tabular'}>
        {children}
      </dd>
    </div>
  );
}

const BRAND_LABELS: Record<string, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  discover: 'Discover',
};

/** Everything about a placed order: delivery, address, payment, lines and totals. */
export function OrderDetails({ order }: { order: Order }) {
  const { shippingAddress: address, totals } = order;
  const window = formatDeliveryWindow({
    earliest: new Date(order.estimatedDelivery.earliest),
    latest: new Date(order.estimatedDelivery.latest),
  });
  const itemCount = order.lines.reduce((sum: number, line: OrderLine) => sum + line.quantity, 0);

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-3 sm:grid-cols-3">
        <InfoCard icon="truck" title="Estimated delivery">
          <p className="font-medium text-ink">{window}</p>
          <p>{order.shippingMethod.label}</p>
        </InfoCard>
        <InfoCard icon="mapPin" title="Shipping to">
          <p>
            {address.firstName} {address.lastName}
          </p>
          <p>
            {address.address1}
            {address.address2 && <>, {address.address2}</>}
          </p>
          <p>
            {address.city}, {address.state} {address.postalCode}
          </p>
        </InfoCard>
        <InfoCard icon="creditCard" title="Payment">
          <p>
            {BRAND_LABELS[order.payment.brand] ?? 'Card'} ending in {order.payment.last4}
          </p>
          <p>{order.contact.email}</p>
        </InfoCard>
      </div>

      <div>
        <h3 className="mb-4 text-base font-bold">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </h3>
        <SummaryLines
          lines={order.lines.map((line: OrderLine) => ({
            key: `${line.productId}:${line.variantId}`,
            title: line.title,
            variantLabel: line.variantLabel,
            image: line.image,
            quantity: line.quantity,
            lineCents: line.lineCents,
            lineCompareAtCents: line.lineCompareAtCents,
          }))}
        />
        {order.plan && (
          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-canvas px-4 py-3 text-sm">
            <span className="flex items-center gap-2 font-semibold text-ink">
              <Icon name="shieldCheck" className="size-5 text-accent" />
              {order.plan.name}
            </span>
            <span className="text-ink-muted tabular">{formatCents(order.plan.priceCents)}/mo</span>
          </div>
        )}
      </div>

      <dl className="flex flex-col gap-3 border-t border-line pt-5 text-[15px] text-ink-muted">
        <Row label="Subtotal">{formatCents(totals.itemsCents)}</Row>
        {order.plan && (
          <Row label={`${order.plan.name}, first month`}>{formatCents(totals.planCents)}</Row>
        )}
        <Row label={order.shippingMethod.label}>
          {totals.shippingCents === 0 ? 'FREE' : formatCents(totals.shippingCents)}
        </Row>
        <div className="border-t border-line pt-3">
          <Row label="Total paid" strong>
            {formatCents(totals.totalCents)}
          </Row>
        </div>
        {totals.savingsCents > 0 && (
          <p className="flex items-center gap-2 rounded-xl bg-success-soft px-3 py-2 text-sm font-semibold text-success">
            <Icon name="tag" className="size-4 shrink-0" /> You saved{' '}
            {formatCents(totals.savingsCents)} on this order
          </p>
        )}
      </dl>
    </div>
  );
}
