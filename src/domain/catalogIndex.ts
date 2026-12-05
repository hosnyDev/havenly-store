import type { Catalog, Plan, Product, ShippingMethod, Step, Variant } from '../types/catalog.ts';

/** Variant id used for products that have no colour options. */
export const DEFAULT_VARIANT_ID = 'default';

const DEFAULT_MAX_QUANTITY = 10;

/** Lookup tables built once per catalog so selectors and the reducer stay O(1). */
export interface CatalogIndex {
  catalog: Catalog;
  productsById: Map<string, Product>;
  plansById: Map<string, Plan>;
  stepsById: Map<string, Step>;
  shippingMethodsById: Map<string, ShippingMethod>;
}

export function buildCatalogIndex(catalog: Catalog): CatalogIndex {
  return {
    catalog,
    productsById: new Map(catalog.products.map((product: Product) => [product.id, product])),
    plansById: new Map(catalog.plans.map((plan: Plan) => [plan.id, plan])),
    stepsById: new Map(catalog.steps.map((step: Step) => [step.id, step])),
    shippingMethodsById: new Map(
      catalog.shippingMethods.map((method: ShippingMethod) => [method.id, method]),
    ),
  };
}

/** Variant ids a product can hold quantities for, in display order. */
export function variantIdsOf(product: Product): string[] {
  return product.variants?.length
    ? product.variants.map((variant: Variant) => variant.id)
    : [DEFAULT_VARIANT_ID];
}

export function findVariant(product: Product, variantId: string): Variant | undefined {
  return product.variants?.find((variant: Variant) => variant.id === variantId);
}

export function quantityBounds(product: Product): { min: number; max: number } {
  const min = Math.max(0, product.minQuantity ?? 0);
  const max = Math.max(min, product.maxQuantity ?? DEFAULT_MAX_QUANTITY);
  return { min, max };
}

export function clampQuantity(product: Product, quantity: number): number {
  const { min, max } = quantityBounds(product);
  if (!Number.isFinite(quantity)) return min;
  return Math.min(max, Math.max(min, Math.trunc(quantity)));
}

/** True for a valid (product, variant) pair: a listed colour, or "default" for products without colours. */
export function isValidVariant(product: Product, variantId: string): boolean {
  return product.variants?.length
    ? Boolean(findVariant(product, variantId))
    : variantId === DEFAULT_VARIANT_ID;
}

/** Products whose quantity follows a rule instead of the shopper (see `requiredWith`). */
export function isAutoManaged(product: Product): boolean {
  return Boolean(product.requiredWith?.length);
}

/** The chosen shipping method, falling back to the catalog's first (default) one. */
export function shippingMethodOf(index: CatalogIndex, methodId?: string | null): ShippingMethod {
  const method = methodId ? index.shippingMethodsById.get(methodId) : undefined;
  const fallback = index.catalog.shippingMethods[0];
  if (!method && !fallback) throw new Error('The catalog has no shipping methods.');
  return method ?? fallback;
}
