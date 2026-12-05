import { type ReactNode, useEffect, useMemo, useReducer } from 'react';
import { createCartReducer } from '../domain/cart';
import { buildCatalogIndex } from '../domain/catalogIndex';
import type { Catalog } from '../types/catalog';
import { CartContext, type CartContextValue } from './cartContext';
import { CART_STORAGE_KEY, initialCart, parseCart, saveCart } from './persistence';

export function CartProvider({ catalog, children }: { catalog: Catalog; children: ReactNode }) {
  const index = useMemo(() => buildCatalogIndex(catalog), [catalog]);
  const reducer = useMemo(() => createCartReducer(index), [index]);
  const [cart, dispatch] = useReducer(reducer, index, initialCart);

  // The cart autosaves, like any real store.
  useEffect(() => {
    saveCart(cart, index);
  }, [cart, index]);

  // Keep other tabs in sync: they'll fire a storage event when their cart changes.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== CART_STORAGE_KEY) return;
      const next = parseCart(event.newValue, index);
      if (next) dispatch({ type: 'replace', cart: next });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [index]);

  const value = useMemo<CartContextValue>(
    () => ({
      catalog,
      index,
      cart,
      setQuantity: (productId, variantId, quantity) =>
        dispatch({ type: 'setQuantity', productId, variantId, quantity }),
      addItem: (productId, variantId, quantity) =>
        dispatch({ type: 'addItem', productId, variantId, quantity }),
      selectVariant: (productId, variantId) =>
        dispatch({ type: 'selectVariant', productId, variantId }),
      selectPlan: (planId) => dispatch({ type: 'selectPlan', planId }),
      toggleStep: (stepId) => dispatch({ type: 'toggleStep', stepId }),
      openStep: (stepId) => dispatch({ type: 'openStep', stepId }),
      addStarterKit: () => dispatch({ type: 'addStarterKit' }),
      clearCart: () => dispatch({ type: 'clear' }),
    }),
    [catalog, index, cart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
