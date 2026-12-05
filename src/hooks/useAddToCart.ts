import { useCallback } from 'react';
import { useCart } from '../state/cartContext';
import { useCartDrawer } from '../state/cartDrawerContext';

/** Adds a product colour to the cart and opens the cart drawer to confirm it. */
export function useAddToCart() {
  const { addItem } = useCart();
  const { open } = useCartDrawer();
  return useCallback(
    (productId: string, variantId: string, quantity = 1) => {
      addItem(productId, variantId, quantity);
      open();
    },
    [addItem, open],
  );
}
