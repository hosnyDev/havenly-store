import { afterEach, describe, expect, it, vi } from 'vitest';
import { catalog } from '../test/fixtures';
import { createCartReducer, emptyCart } from '../domain/cart';
import { buildCatalogIndex } from '../domain/catalogIndex';
import {
  CART_STORAGE_KEY,
  initialCart,
  loadCart,
  parseCart,
  saveCart,
  serializeCart,
} from './persistence';

const index = buildCatalogIndex(catalog);
const kit = () => createCartReducer(index)(emptyCart(index), { type: 'addStarterKit' });

afterEach(() => vi.restoreAllMocks());

describe('cart persistence', () => {
  it('round-trips the full cart, including active colours and the open step', () => {
    const cart = {
      ...kit(),
      quantities: { ...kit().quantities, 'wyze-cam-v4': { white: 1, black: 2 } },
      activeVariants: { 'wyze-cam-v4': 'black' },
      planId: 'cam-plus',
      openStepId: 'sensors',
    };
    expect(saveCart(cart, index)).toBe(true);
    expect(loadCart(index)).toEqual(cart);
    expect(initialCart(index)).toEqual(cart);
  });

  it('starts with an empty cart when nothing is saved or the data is corrupt', () => {
    expect(initialCart(index)).toEqual(emptyCart(index));

    window.localStorage.setItem(CART_STORAGE_KEY, '{not json');
    expect(loadCart(index)).toBeNull();

    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify({ version: 999, cart: {} }));
    expect(loadCart(index)).toBeNull();
  });

  it('drops data that no longer matches the catalog and re-applies the hub rule', () => {
    const loaded = parseCart(
      JSON.stringify({
        version: 1,
        cart: {
          quantities: {
            'wyze-cam-v4': { white: 2, purple: 4 },
            'discontinued-camera': { default: 1 },
            'wyze-duo-cam-doorbell': { default: 500 },
            'wyze-sense-hub': { default: 3 },
          },
          activeVariants: { 'wyze-cam-v4': 'purple', 'wyze-cam-pan-v3': 'black' },
          planId: 'cam-gold',
          openStepId: 'checkout',
        },
      }),
      index,
    );
    expect(loaded).toEqual({
      quantities: {
        'wyze-cam-v4': { white: 2 },
        'wyze-duo-cam-doorbell': { default: 10 },
        // No sensors, so no hub.
      },
      activeVariants: { 'wyze-cam-pan-v3': 'black' },
      planId: null,
      openStepId: null,
    });
  });

  it('writes the same string for the same cart, so tabs can’t ping-pong', () => {
    const a = kit();
    const b = { ...a, quantities: Object.fromEntries(Object.entries(a.quantities).reverse()) };
    expect(serializeCart(a, index)).toBe(serializeCart(b, index));
  });

  it('reports a failure instead of throwing when storage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    expect(saveCart(kit(), index)).toBe(false);
  });
});
