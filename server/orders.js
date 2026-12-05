// Order validation and pricing. Pricing reuses the exact functions the storefront
// uses (src/domain, imported as TypeScript thanks to Node's type stripping), so the
// server's total can't drift from what the shopper saw.

import { randomInt } from 'node:crypto';
import { isAutoManaged, isValidVariant, quantityBounds } from '../src/domain/catalogIndex.ts';
import { applyRequirements } from '../src/domain/requirements.ts';
import { reviewGroups, selectedPlan, totals } from '../src/domain/selectors.ts';
import { deliveryWindow } from '../src/domain/shipping.ts';
import { validateAddress, validateContactDetails } from '../src/domain/validation.ts';
import { HttpError } from './lib/http.js';

const MAX_LINES = 50;
const ORDER_ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/** Simulated payment provider: which test tokens succeed, and which are declined. */
const PAYMENT_TOKENS = {
  tok_visa: 'approved',
  tok_mastercard: 'approved',
  tok_amex: 'approved',
  tok_chargeDeclined: 'declined',
};

function invalid(message, fields) {
  return new HttpError(422, 'invalid_order', message, fields ? { fields } : undefined);
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseItems(items, index) {
  if (!Array.isArray(items) || items.length === 0) throw invalid('Your cart is empty.');
  if (items.length > MAX_LINES) throw invalid('Too many items in one order.');
  const quantities = {};
  for (const item of items) {
    if (!isRecord(item)) throw invalid('Every item needs a product, colour and quantity.');
    const { productId, variantId, quantity } = item;
    const product = typeof productId === 'string' ? index.productsById.get(productId) : undefined;
    if (!product) throw invalid(`Unknown product: ${String(productId)}.`);
    // Products like the Sense Hub follow a rule; whatever the client sent is ignored.
    if (isAutoManaged(product)) continue;
    if (typeof variantId !== 'string' || !isValidVariant(product, variantId)) {
      throw invalid(`Unknown colour for ${product.title}.`);
    }
    const { min, max } = quantityBounds(product);
    if (!Number.isInteger(quantity) || quantity < Math.max(1, min) || quantity > max) {
      throw invalid(`Choose between ${Math.max(1, min)} and ${max} of ${product.title}.`);
    }
    if (quantities[productId]?.[variantId]) throw invalid(`${product.title} is listed twice.`);
    quantities[productId] = { ...quantities[productId], [variantId]: quantity };
  }
  if (Object.keys(quantities).length === 0) throw invalid('Your cart is empty.');
  return applyRequirements(quantities, index);
}

function generateOrderNumber() {
  let code = '';
  for (let i = 0; i < 6; i += 1) code += ORDER_ALPHABET[randomInt(ORDER_ALPHABET.length)];
  return `HV-${code}`;
}

/**
 * Validates an order request against the catalog, prices it on the server and returns
 * the order to store. Throws HttpError with a precise status for every failure.
 */
export function buildOrder(
  body,
  index,
  { now = new Date(), orderNumber = generateOrderNumber() } = {},
) {
  if (!isRecord(body)) throw invalid('The order is missing.');

  const quantities = parseItems(body.items, index);

  const planId = body.planId ?? null;
  if (planId !== null && (typeof planId !== 'string' || !index.plansById.has(planId))) {
    throw invalid('That plan is no longer available.');
  }
  if (
    typeof body.shippingMethodId !== 'string' ||
    !index.shippingMethodsById.has(body.shippingMethodId)
  ) {
    throw invalid('Choose a shipping method.');
  }

  const contact = isRecord(body.contact) ? body.contact : {};
  const address = isRecord(body.shippingAddress) ? body.shippingAddress : {};
  const fields = { ...validateContactDetails(contact), ...validateAddress(address) };
  if (Object.keys(fields).length > 0) throw invalid('Some details need another look.', fields);

  const payment = isRecord(body.payment) ? body.payment : {};
  const outcome = PAYMENT_TOKENS[payment.token];
  if (!outcome || typeof payment.last4 !== 'string' || !/^\d{4}$/.test(payment.last4)) {
    throw invalid('We couldn’t read that card. Please enter it again.');
  }
  if (outcome === 'declined') {
    throw new HttpError(402, 'card_declined', 'Your card was declined. Try another card.');
  }

  const cart = { quantities, activeVariants: {}, planId, openStepId: null };
  const summary = totals(cart, index, body.shippingMethodId);
  if (body.expectedTotalCents !== summary.totalCents) {
    throw new HttpError(409, 'price_changed', 'Prices changed since you started checking out.', {
      totalCents: summary.totalCents,
    });
  }

  const plan = selectedPlan(cart, index);
  const window = deliveryWindow(summary.shippingMethod, now);
  const lines = reviewGroups(cart, index).flatMap((group) =>
    group.lines.map((line) => ({
      productId: line.product.id,
      variantId: line.variantId,
      title: line.product.title,
      variantLabel: line.variant?.label,
      image: line.image,
      quantity: line.quantity,
      unitCents: line.product.priceCents,
      lineCents: line.lineCents,
      lineCompareAtCents: line.lineCompareAtCents,
    })),
  );

  return {
    orderNumber,
    createdAt: now.toISOString(),
    status: 'confirmed',
    contact: {
      email: contact.email.trim().toLowerCase(),
      ...(contact.phone?.trim() ? { phone: contact.phone.trim() } : {}),
    },
    shippingAddress: {
      firstName: address.firstName.trim(),
      lastName: address.lastName.trim(),
      address1: address.address1.trim(),
      ...(address.address2?.trim() ? { address2: address.address2.trim() } : {}),
      city: address.city.trim(),
      state: address.state.trim(),
      postalCode: address.postalCode.trim(),
      country: 'US',
    },
    shippingMethod: {
      id: summary.shippingMethod.id,
      label: summary.shippingMethod.label,
      priceCents: summary.shippingCents,
    },
    estimatedDelivery: {
      earliest: window.earliest.toISOString(),
      latest: window.latest.toISOString(),
    },
    lines,
    plan: plan
      ? { id: plan.id, name: `${plan.brand} ${plan.tier}`, priceCents: plan.priceCents }
      : null,
    totals: {
      itemsCents: summary.itemsCents,
      planCents: summary.planCents,
      shippingCents: summary.shippingCents,
      totalCents: summary.totalCents,
      compareAtTotalCents: summary.compareAtTotalCents,
      savingsCents: summary.savingsCents,
    },
    payment: { brand: String(payment.brand ?? 'card').slice(0, 20), last4: payment.last4 },
  };
}
