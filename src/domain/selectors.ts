import type {
  Category,
  Cents,
  Plan,
  Product,
  ShippingMethod,
  Step,
  Variant,
} from '../types/catalog.ts';
import type { CartState } from './cart.ts';
import {
  type CatalogIndex,
  DEFAULT_VARIANT_ID,
  findVariant,
  shippingMethodOf,
  variantIdsOf,
} from './catalogIndex.ts';
import { sanitizeConfiguration } from './sanitize.ts';

/** The variant the product card is currently bound to. */
export function activeVariantId(state: CartState, product: Product): string {
  const selected = state.activeVariants[product.id];
  if (selected && findVariant(product, selected)) return selected;
  return product.variants?.[0]?.id ?? DEFAULT_VARIANT_ID;
}

export function quantityOf(state: CartState, productId: string, variantId: string): number {
  return state.quantities[productId]?.[variantId] ?? 0;
}

/** Sum across every variant of a product. Drives the card's "selected" state. */
export function productTotalQuantity(state: CartState, product: Product): number {
  return variantIdsOf(product).reduce(
    (sum: number, variantId: string) => sum + quantityOf(state, product.id, variantId),
    0,
  );
}

/** Distinct products (not units) chosen in a step. A plan step counts the chosen plan. */
export function stepSelectedCount(state: CartState, step: Step, index: CatalogIndex): number {
  if (step.kind === 'plans') {
    return state.planId !== null && step.planIds.includes(state.planId) ? 1 : 0;
  }
  return step.productIds.filter((productId: string) => {
    const product = index.productsById.get(productId);
    return product ? productTotalQuantity(state, product) > 0 : false;
  }).length;
}

export interface ReviewLine {
  key: string;
  product: Product;
  variant: Variant | undefined;
  variantId: string;
  quantity: number;
  title: string;
  /** Only set when two or more colours of the same product are in the system. */
  variantLabel?: string;
  image: string;
  lineCents: Cents;
  lineCompareAtCents?: Cents;
}

export interface ReviewGroup {
  category: Category;
  lines: ReviewLine[];
}

function lineImage(product: Product, variant: Variant | undefined): string {
  if (!variant) return product.image;
  if (variant.image) return variant.image;
  // The first colour is the one pictured in the main product photo.
  return variant.id === product.variants?.[0]?.id ? product.image : variant.swatch;
}

/** One line per product variant with a quantity above zero, grouped by category. */
export function reviewGroups(state: CartState, index: CatalogIndex): ReviewGroup[] {
  const { categories, products } = index.catalog;
  return categories
    .map((category: Category) => {
      const lines: ReviewLine[] = [];
      products
        .filter((product: Product) => product.categoryId === category.id)
        .forEach((product: Product) => {
          const variantIds = variantIdsOf(product).filter(
            (variantId: string) => quantityOf(state, product.id, variantId) > 0,
          );
          const showVariantLabel = variantIds.length > 1;
          variantIds.forEach((variantId: string) => {
            const quantity = quantityOf(state, product.id, variantId);
            const variant = findVariant(product, variantId);
            lines.push({
              key: `${product.id}:${variantId}`,
              product,
              variant,
              variantId,
              quantity,
              title: product.reviewTitle ?? product.title,
              variantLabel: showVariantLabel ? variant?.label : undefined,
              image: lineImage(product, variant),
              lineCents: product.priceCents * quantity,
              lineCompareAtCents:
                product.compareAtCents !== undefined
                  ? product.compareAtCents * quantity
                  : undefined,
            });
          });
        });
      return { category, lines };
    })
    .filter((group: ReviewGroup) => group.lines.length > 0);
}

/** Name of one product colour, e.g. "Wyze Cam v4, White" (used in accessible labels). */
export function lineItemLabel(line: ReviewLine): string {
  return line.variant ? `${line.product.title}, ${line.variant.label}` : line.title;
}

export function selectedPlan(state: CartState, index: CatalogIndex): Plan | undefined {
  return state.planId ? index.plansById.get(state.planId) : undefined;
}

export interface Totals {
  /** Units in the cart, across every product and colour. */
  itemCount: number;
  itemsCents: Cents;
  planCents: Cents;
  shippingMethod: ShippingMethod;
  shippingCents: Cents;
  /** Due today: items, the first month of the plan and shipping. */
  totalCents: Cents;
  /** What the same system would cost without discounts. */
  compareAtTotalCents: Cents;
  savingsCents: Cents;
  perMonthCents: Cents;
}

/**
 * Totals follow the arithmetic in the design: the struck-through total is the sum of
 * every line's compare-at price (falling back to its price) plus the plan. Shipping
 * contributes its actual price, so free shipping isn't counted as a saving.
 */
export function totals(
  state: CartState,
  index: CatalogIndex,
  shippingMethodId?: string | null,
): Totals {
  const lines = reviewGroups(state, index).flatMap((group: ReviewGroup) => group.lines);
  const plan = selectedPlan(state, index);
  const shippingMethod = shippingMethodOf(index, shippingMethodId);
  const shipping = shippingMethod.priceCents;

  const itemsCents = lines.reduce((sum: number, line: ReviewLine) => sum + line.lineCents, 0);
  const itemsCompareCents = lines.reduce(
    (sum: number, line: ReviewLine) => sum + (line.lineCompareAtCents ?? line.lineCents),
    0,
  );
  const planCents = plan?.priceCents ?? 0;
  const planCompareCents = plan ? (plan.compareAtCents ?? plan.priceCents) : 0;

  const totalCents = itemsCents + planCents + shipping;
  const compareAtTotalCents = itemsCompareCents + planCompareCents + shipping;
  const months = Math.max(1, index.catalog.financing.months);

  return {
    itemCount: lines.reduce((sum: number, line: ReviewLine) => sum + line.quantity, 0),
    itemsCents,
    planCents,
    shippingMethod,
    shippingCents: shipping,
    totalCents,
    compareAtTotalCents,
    savingsCents: Math.max(0, compareAtTotalCents - totalCents),
    perMonthCents: Math.ceil(totalCents / months),
  };
}

/** Units in the cart (drives the header badge). */
export function cartItemCount(state: CartState): number {
  return Object.values(state.quantities).reduce<number>(
    (sum: number, lines: Record<string, number>) =>
      sum + Object.values(lines).reduce((acc: number, quantity: number) => acc + quantity, 0),
    0,
  );
}

/** The starter kit on its own, as a cart, so pages can show its lines and price. */
export function starterKitCart(index: CatalogIndex): CartState {
  const { quantities, planId } = index.catalog.starterKit;
  return sanitizeConfiguration({ quantities, planId, activeVariants: {} }, index);
}

/** The cart as order items: one entry per product colour with a quantity. */
export function cartItems(
  state: CartState,
): Array<{ productId: string; variantId: string; quantity: number }> {
  return Object.entries(state.quantities).flatMap(
    ([productId, lines]: [string, Record<string, number>]) =>
      Object.entries(lines)
        .filter(([, quantity]: [string, number]) => quantity > 0)
        .map(([variantId, quantity]: [string, number]) => ({ productId, variantId, quantity })),
  );
}
