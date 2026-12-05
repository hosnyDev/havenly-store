import { createContext, useContext } from 'react';

export interface CartDrawerValue {
  isOpen: boolean;
  open: () => void;
  close: () => void;
}

export const CartDrawerContext = createContext<CartDrawerValue | null>(null);

export function useCartDrawer(): CartDrawerValue {
  const value = useContext(CartDrawerContext);
  if (!value) throw new Error('useCartDrawer must be used inside <CartDrawerProvider>.');
  return value;
}
