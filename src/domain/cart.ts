import type { Configuration, Quantities } from '../types/catalog.ts';
import {
  type CatalogIndex,
  clampQuantity,
  findVariant,
  isAutoManaged,
  isValidVariant,
} from './catalogIndex.ts';
import { applyRequirements } from './requirements.ts';

/**
 * The cart is the bundle builder's configuration: quantities per product colour, the
 * active colour of each product, the plan and the builder's open step.
 */
export type CartState = Configuration;

export type CartAction =
  | { type: 'setQuantity'; productId: string; variantId: string; quantity: number }
  | { type: 'addItem'; productId: string; variantId: string; quantity: number }
  | { type: 'selectVariant'; productId: string; variantId: string }
  | { type: 'selectPlan'; planId: string | null }
  | { type: 'toggleStep'; stepId: string }
  | { type: 'openStep'; stepId: string }
  | { type: 'addStarterKit' }
  | { type: 'clear' }
  | { type: 'replace'; cart: CartState };

export function emptyCart(index: CatalogIndex): CartState {
  return {
    quantities: {},
    activeVariants: {},
    planId: null,
    openStepId: index.catalog.steps[0]?.id ?? null,
  };
}

function withQuantities(state: CartState, quantities: Quantities, index: CatalogIndex): CartState {
  const next = applyRequirements(quantities, index);
  return next === state.quantities ? state : { ...state, quantities: next };
}

function setLine(
  quantities: Quantities,
  productId: string,
  variantId: string,
  quantity: number,
): Quantities {
  const { [variantId]: _previous, ...otherVariants } = quantities[productId] ?? {};
  const lines = quantity > 0 ? { ...otherVariants, [variantId]: quantity } : otherVariants;
  const { [productId]: _product, ...otherProducts } = quantities;
  return Object.keys(lines).length > 0 ? { ...otherProducts, [productId]: lines } : otherProducts;
}

/**
 * Builds the reducer for a given catalog. The catalog is needed to validate ids, clamp
 * quantities to each product's bounds and apply the "required with" rules.
 */
export function createCartReducer(index: CatalogIndex) {
  return function cartReducer(state: CartState, action: CartAction): CartState {
    switch (action.type) {
      case 'setQuantity':
      case 'addItem': {
        const product = index.productsById.get(action.productId);
        if (!product || isAutoManaged(product) || !isValidVariant(product, action.variantId)) {
          return state;
        }
        const current = state.quantities[product.id]?.[action.variantId] ?? 0;
        const requested = action.type === 'addItem' ? current + action.quantity : action.quantity;
        const quantity = clampQuantity(product, requested);
        if (quantity === current) return state;
        return withQuantities(
          state,
          setLine(state.quantities, product.id, action.variantId, quantity),
          index,
        );
      }

      case 'selectVariant': {
        const product = index.productsById.get(action.productId);
        if (!product || !findVariant(product, action.variantId)) return state;
        if (state.activeVariants[product.id] === action.variantId) return state;
        return {
          ...state,
          activeVariants: { ...state.activeVariants, [product.id]: action.variantId },
        };
      }

      case 'selectPlan': {
        if (action.planId !== null && !index.plansById.has(action.planId)) return state;
        if (state.planId === action.planId) return state;
        return { ...state, planId: action.planId };
      }

      case 'toggleStep': {
        if (!index.stepsById.has(action.stepId)) return state;
        // Single-open accordion: clicking the open step collapses it.
        return { ...state, openStepId: state.openStepId === action.stepId ? null : action.stepId };
      }

      case 'openStep': {
        if (!index.stepsById.has(action.stepId) || state.openStepId === action.stepId) return state;
        return { ...state, openStepId: action.stepId };
      }

      case 'addStarterKit': {
        // Adds the kit on top of whatever is already in the cart.
        const kit = index.catalog.starterKit;
        let quantities = state.quantities;
        Object.entries(kit.quantities).forEach(
          ([productId, lines]: [string, Record<string, number>]) => {
            const product = index.productsById.get(productId);
            if (!product || isAutoManaged(product)) return;
            Object.entries(lines).forEach(([variantId, quantity]: [string, number]) => {
              if (!isValidVariant(product, variantId) || quantity <= 0) return;
              const current = quantities[productId]?.[variantId] ?? 0;
              quantities = setLine(
                quantities,
                productId,
                variantId,
                clampQuantity(product, current + quantity),
              );
            });
          },
        );
        const planId =
          state.planId ?? (kit.planId && index.plansById.has(kit.planId) ? kit.planId : null);
        const next = withQuantities(state, quantities, index);
        return planId === next.planId ? next : { ...next, planId };
      }

      case 'clear':
        return { ...emptyCart(index), activeVariants: state.activeVariants };

      case 'replace':
        return action.cart;

      default:
        return state;
    }
  };
}
