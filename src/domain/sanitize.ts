import type { Configuration, Product, Quantities } from '../types/catalog.ts';
import {
  type CatalogIndex,
  clampQuantity,
  findVariant,
  quantityBounds,
  variantIdsOf,
} from './catalogIndex.ts';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Coerces untrusted data (a saved system or the catalog's default) into a valid
 * configuration for the current catalog: unknown products, variants, plans and steps
 * are dropped, quantities are clamped and required products get their minimum.
 */
export function sanitizeConfiguration(raw: unknown, index: CatalogIndex): Configuration {
  const source = isRecord(raw) ? raw : {};
  const rawQuantities = isRecord(source.quantities) ? source.quantities : {};
  const rawActive = isRecord(source.activeVariants) ? source.activeVariants : {};

  const quantities: Quantities = {};
  index.catalog.products.forEach((product: Product) => {
    const rawLines = isRecord(rawQuantities[product.id]) ? rawQuantities[product.id] : {};
    const lines: Record<string, number> = {};
    const variantIds = variantIdsOf(product);
    variantIds.forEach((variantId: string) => {
      const value = (rawLines as Record<string, unknown>)[variantId];
      if (typeof value === 'number' && value > 0) {
        lines[variantId] = clampQuantity(product, value);
      }
    });
    // Required products (e.g. the hub) always carry their minimum quantity.
    const { min } = quantityBounds(product);
    if (min > 0 && !variantIds.some((variantId: string) => (lines[variantId] ?? 0) >= min)) {
      lines[variantIds[0]] = min;
    }
    if (Object.keys(lines).length > 0) quantities[product.id] = lines;
  });

  const activeVariants: Record<string, string> = {};
  Object.entries(rawActive).forEach(([productId, variantId]: [string, unknown]) => {
    const product = index.productsById.get(productId);
    if (product && typeof variantId === 'string' && findVariant(product, variantId)) {
      activeVariants[productId] = variantId;
    }
  });

  const planId =
    typeof source.planId === 'string' && index.plansById.has(source.planId)
      ? source.planId
      : source.planId === null
        ? null
        : (index.catalog.defaultConfiguration.planId ?? null);

  const openStepId =
    typeof source.openStepId === 'string' && index.stepsById.has(source.openStepId)
      ? source.openStepId
      : null;

  return { quantities, activeVariants, planId, openStepId };
}
