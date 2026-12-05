import { createContext, useContext } from 'react';
import type { CartState } from '../domain/cart';
import type { CatalogIndex } from '../domain/catalogIndex';
import type { Catalog } from '../types/catalog';

export interface CartContextValue {
  catalog: Catalog;
  index: CatalogIndex;
  cart: CartState;
  setQuantity: (productId: string, variantId: string, quantity: number) => void;
  addItem: (productId: string, variantId: string, quantity: number) => void;
  selectVariant: (productId: string, variantId: string) => void;
  selectPlan: (planId: string | null) => void;
  toggleStep: (stepId: string) => void;
  openStep: (stepId: string) => void;
  addStarterKit: () => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const value = useContext(CartContext);
  if (!value) throw new Error('useCart must be used inside <CartProvider>.');
  return value;
}
