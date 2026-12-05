import type { CatalogIndex } from '../domain/catalogIndex';
import { type CartState, emptyCart } from '../domain/cart';
import { isRecord, sanitizeConfiguration } from '../domain/sanitize';

export const CART_STORAGE_KEY = 'havenly:cart';
const SCHEMA_VERSION = 1;

interface SavedCartV1 {
  version: typeof SCHEMA_VERSION;
  catalogVersion: number;
  cart: CartState;
}

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    // Accessing localStorage throws when storage is blocked (e.g. some privacy modes).
    return null;
  }
}

/**
 * Serialises the cart in its canonical (sanitised) form. Two tabs therefore write the
 * exact same string for the same cart, so cross-tab sync can't ping-pong.
 */
export function serializeCart(cart: CartState, index: CatalogIndex): string {
  const payload: SavedCartV1 = {
    version: SCHEMA_VERSION,
    catalogVersion: index.catalog.version,
    cart: sanitizeConfiguration(cart, index),
  };
  return JSON.stringify(payload);
}

/** Parses a stored cart; null when it's missing, corrupt or from another schema version. */
export function parseCart(raw: string | null, index: CatalogIndex): CartState | null {
  if (!raw) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(parsed) || parsed.version !== SCHEMA_VERSION || !isRecord(parsed.cart)) {
    return null;
  }
  return sanitizeConfiguration(parsed.cart, index);
}

/** Saves the cart. Returns false (instead of throwing) when storage is full or blocked. */
export function saveCart(cart: CartState, index: CatalogIndex): boolean {
  const storage = getStorage();
  if (!storage) return false;
  try {
    const serialized = serializeCart(cart, index);
    if (storage.getItem(CART_STORAGE_KEY) !== serialized) {
      storage.setItem(CART_STORAGE_KEY, serialized);
    }
    return true;
  } catch {
    return false;
  }
}

export function loadCart(index: CatalogIndex): CartState | null {
  try {
    return parseCart(getStorage()?.getItem(CART_STORAGE_KEY) ?? null, index);
  } catch {
    return null;
  }
}

/** The saved cart if there is one, otherwise an empty cart. */
export function initialCart(index: CatalogIndex): CartState {
  return loadCart(index) ?? emptyCart(index);
}
