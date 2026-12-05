import type { Product, Quantities } from '../types/catalog.ts';
import { type CatalogIndex, clampQuantity, variantIdsOf } from './catalogIndex.ts';

function unitsOf(quantities: Quantities, productId: string): number {
  return Object.values(quantities[productId] ?? {}).reduce(
    (sum: number, quantity: number) => sum + quantity,
    0,
  );
}

/**
 * Applies the catalog's "required with" rules: a product such as the Sense Hub is in the
 * cart exactly when something that needs it is (one unit, its first variant), and gone
 * otherwise. Returns the same object when nothing changes.
 */
export function applyRequirements(quantities: Quantities, index: CatalogIndex): Quantities {
  let next = quantities;
  index.catalog.products.forEach((product: Product) => {
    if (!product.requiredWith?.length) return;
    const needed = product.requiredWith.some((productId: string) => unitsOf(next, productId) > 0);
    const target = needed ? clampQuantity(product, Math.max(1, product.minQuantity ?? 0)) : 0;
    const [variantId] = variantIdsOf(product);
    const current = next[product.id];
    const isAlreadyRight =
      target === 0
        ? current === undefined
        : current !== undefined &&
          Object.keys(current).length === 1 &&
          current[variantId] === target;
    if (isAlreadyRight) return;

    const { [product.id]: _removed, ...others } = next;
    next = target === 0 ? others : { ...others, [product.id]: { [variantId]: target } };
  });
  return next;
}
