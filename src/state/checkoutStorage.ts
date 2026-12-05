import type { Order } from '../types/order';

const DRAFT_KEY = 'havenly:checkout-draft';
const LAST_ORDER_KEY = 'havenly:last-order';

/** What the shopper typed in the first checkout step, as the form holds it. */
export interface CheckoutDetails {
  email: string;
  phone: string;
  firstName: string;
  lastName: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postalCode: string;
}

export type CheckoutStepId = 'details' | 'delivery' | 'payment';

/** Contact and address details survive a refresh during checkout. Card data never does. */
export interface CheckoutDraft {
  details: CheckoutDetails;
  shippingMethodId: string;
  step: CheckoutStepId;
}

export const EMPTY_DETAILS: CheckoutDetails = {
  email: '',
  phone: '',
  firstName: '',
  lastName: '',
  address1: '',
  address2: '',
  city: '',
  state: '',
  postalCode: '',
};

function session(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function read(key: string): unknown {
  try {
    const raw = session()?.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    session()?.setItem(key, JSON.stringify(value));
  } catch {
    // Storage full or blocked: checkout still works, it just won't survive a refresh.
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function loadDraft(): CheckoutDraft | null {
  const draft = read(DRAFT_KEY);
  if (!isRecord(draft) || !isRecord(draft.details)) return null;
  const stored = draft.details;
  const details = { ...EMPTY_DETAILS };
  for (const key of Object.keys(EMPTY_DETAILS) as Array<keyof CheckoutDetails>) {
    if (typeof stored[key] === 'string') details[key] = stored[key];
  }
  const step = draft.step === 'delivery' || draft.step === 'payment' ? draft.step : 'details';
  const shippingMethodId = typeof draft.shippingMethodId === 'string' ? draft.shippingMethodId : '';
  return { details, shippingMethodId, step };
}

export const saveDraft = (draft: CheckoutDraft) => write(DRAFT_KEY, draft);
export const clearDraft = () => {
  try {
    session()?.removeItem(DRAFT_KEY);
  } catch {
    // Nothing to clear.
  }
};

export function loadLastOrder(): Order | null {
  const order = read(LAST_ORDER_KEY);
  return isRecord(order) && typeof order.orderNumber === 'string'
    ? (order as unknown as Order)
    : null;
}
export const saveLastOrder = (order: Order) => write(LAST_ORDER_KEY, order);
