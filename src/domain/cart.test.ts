import { describe, expect, it } from 'vitest';
import { catalog } from '../test/fixtures';
import { type CartAction, type CartState, createCartReducer, emptyCart } from './cart';
import { buildCatalogIndex } from './catalogIndex';
import {
  activeVariantId,
  cartItemCount,
  productTotalQuantity,
  quantityOf,
  reviewGroups,
  starterKitCart,
  stepSelectedCount,
  totals,
} from './selectors';

const index = buildCatalogIndex(catalog);
const reducer = createCartReducer(index);
const empty = () => emptyCart(index);
const withKit = () => reducer(empty(), { type: 'addStarterKit' });
const run = (...actions: CartAction[]) => actions.reduce(reducer, withKit());
const product = (id: string) => {
  const found = index.productsById.get(id);
  if (!found) throw new Error(`Unknown product ${id}`);
  return found;
};
const step = (id: string) => {
  const found = index.stepsById.get(id);
  if (!found) throw new Error(`Unknown step ${id}`);
  return found;
};
const lineKeys = (state: CartState) =>
  reviewGroups(state, index).flatMap((group) => group.lines.map((line) => line.key));

const HUB = 'wyze-sense-hub';
const SENSOR = 'wyze-sense-motion-sensor';
const CAM = 'wyze-cam-v4';

describe('empty cart', () => {
  it('starts empty, with the builder on its first step', () => {
    const state = empty();
    expect(lineKeys(state)).toEqual([]);
    expect(state.planId).toBeNull();
    expect(state.openStepId).toBe('cameras');
    expect(totals(state, index)).toMatchObject({ itemCount: 0, totalCents: 0, savingsCents: 0 });
  });
});

describe('starter kit', () => {
  it('adds the design’s system: two cameras, sensors, hub, microSD and Cam Unlimited', () => {
    const state = withKit();
    expect(lineKeys(state)).toEqual([
      'wyze-cam-v4:white',
      'wyze-cam-pan-v3:white',
      'wyze-sense-motion-sensor:default',
      'wyze-sense-hub:default',
      'wyze-microsd-256gb:default',
    ]);
    expect(state.planId).toBe('cam-unlimited');
    expect(state).toEqual({ ...starterKitCart(index), openStepId: 'cameras' });
  });

  it('computes totals in cents from unit prices', () => {
    expect(totals(withKit(), index)).toEqual({
      itemCount: 8,
      itemsCents: 19988,
      planCents: 999,
      shippingMethod: catalog.shippingMethods[0],
      shippingCents: 0,
      totalCents: 20987,
      compareAtTotalCents: 26079,
      savingsCents: 5092,
      perMonthCents: 1749,
    });
  });

  it('adds on top of the cart and keeps a plan the shopper already chose', () => {
    const actions: CartAction[] = [
      { type: 'setQuantity', productId: CAM, variantId: 'white', quantity: 2 },
      { type: 'selectPlan', planId: 'cam-plus' },
      { type: 'addStarterKit' },
    ];
    const state = actions.reduce(reducer, empty());
    expect(quantityOf(state, CAM, 'white')).toBe(3);
    expect(state.planId).toBe('cam-plus');
  });

  it('counts distinct selected products per step', () => {
    const state = withKit();
    expect(stepSelectedCount(state, step('cameras'), index)).toBe(2);
    expect(stepSelectedCount(state, step('plan'), index)).toBe(1);
    expect(stepSelectedCount(state, step('sensors'), index)).toBe(2);
    expect(stepSelectedCount(state, step('protection'), index)).toBe(1);
  });
});

describe('the Sense Hub rule', () => {
  it('is added with the first sensor and removed with the last one', () => {
    const one = reducer(empty(), {
      type: 'addItem',
      productId: SENSOR,
      variantId: 'default',
      quantity: 1,
    });
    expect(quantityOf(one, HUB, 'default')).toBe(1);
    expect(cartItemCount(one)).toBe(2);

    const three = reducer(one, {
      type: 'addItem',
      productId: SENSOR,
      variantId: 'default',
      quantity: 2,
    });
    expect(quantityOf(three, HUB, 'default')).toBe(1);

    const none = reducer(three, {
      type: 'setQuantity',
      productId: SENSOR,
      variantId: 'default',
      quantity: 0,
    });
    expect(none.quantities).toEqual({});
  });

  it('can’t be changed by hand', () => {
    const state = withKit();
    expect(
      reducer(state, { type: 'setQuantity', productId: HUB, variantId: 'default', quantity: 0 }),
    ).toBe(state);
    expect(
      reducer(empty(), { type: 'addItem', productId: HUB, variantId: 'default', quantity: 1 }),
    ).toEqual(empty());
  });
});

describe('variants', () => {
  it('tracks each colour separately and binds the card to the active colour', () => {
    const state = run(
      { type: 'selectVariant', productId: CAM, variantId: 'grey' },
      { type: 'setQuantity', productId: CAM, variantId: 'grey', quantity: 2 },
      { type: 'selectVariant', productId: CAM, variantId: 'black' },
    );

    // The card now shows Black, which has none...
    expect(activeVariantId(state, product(CAM))).toBe('black');
    expect(quantityOf(state, CAM, 'black')).toBe(0);
    // ...while Grey (and the kit's White) are untouched and still in the cart.
    expect(quantityOf(state, CAM, 'grey')).toBe(2);
    expect(lineKeys(state)).toContain(`${CAM}:grey`);
    expect(lineKeys(state)).toContain(`${CAM}:white`);
    expect(productTotalQuantity(state, product(CAM))).toBe(3);
  });

  it('labels lines with the colour only when several colours are listed', () => {
    const single = reviewGroups(withKit(), index)[0].lines[0];
    expect(single.variantLabel).toBeUndefined();
    expect(single.variant?.label).toBe('White');

    const state = run({ type: 'setQuantity', productId: CAM, variantId: 'black', quantity: 1 });
    const camLines = reviewGroups(state, index)[0].lines.filter((line) => line.product.id === CAM);
    expect(camLines.map((line) => line.variantLabel)).toEqual(['White', 'Black']);
  });

  it('still counts a product once in "N selected", however many colours are chosen', () => {
    const state = run({ type: 'setQuantity', productId: CAM, variantId: 'black', quantity: 3 });
    expect(stepSelectedCount(state, step('cameras'), index)).toBe(2);
  });

  it('removes a line when its quantity reaches zero', () => {
    const state = run({ type: 'setQuantity', productId: CAM, variantId: 'white', quantity: 0 });
    expect(lineKeys(state)).not.toContain(`${CAM}:white`);
    expect(state.quantities[CAM]).toBeUndefined();
    expect(stepSelectedCount(state, step('cameras'), index)).toBe(1);
  });

  it('ignores unknown variants and products without colours receiving one', () => {
    const state = withKit();
    expect(
      reducer(state, { type: 'setQuantity', productId: CAM, variantId: 'red', quantity: 1 }),
    ).toBe(state);
    expect(
      reducer(state, {
        type: 'addItem',
        productId: 'wyze-duo-cam-doorbell',
        variantId: 'white',
        quantity: 1,
      }),
    ).toBe(state);
    expect(reducer(state, { type: 'selectVariant', productId: CAM, variantId: 'red' })).toBe(state);
  });
});

describe('quantities', () => {
  const doorbell = 'wyze-duo-cam-doorbell';

  it('clamps to each product’s bounds', () => {
    const set = (quantity: number) =>
      quantityOf(
        run({ type: 'setQuantity', productId: doorbell, variantId: 'default', quantity }),
        doorbell,
        'default',
      );
    expect(set(99)).toBe(10);
    expect(set(-4)).toBe(0);
  });

  it('adds to the existing quantity and clamps the result', () => {
    const add = (state: CartState, quantity: number) =>
      reducer(state, { type: 'addItem', productId: doorbell, variantId: 'default', quantity });
    expect(quantityOf(add(add(empty(), 3), 4), doorbell, 'default')).toBe(7);
    expect(quantityOf(add(add(empty(), 8), 8), doorbell, 'default')).toBe(10);
  });

  it('recalculates totals as quantities change', () => {
    const state = run({
      type: 'setQuantity',
      productId: doorbell,
      variantId: 'default',
      quantity: 2,
    });
    expect(totals(state, index).totalCents).toBe(20987 + 2 * 6998);
    // The doorbell has no compare-at price, so savings are unchanged.
    expect(totals(state, index).savingsCents).toBe(5092);
  });

  it('drops the plan from the totals when no plan is chosen', () => {
    const state = run({ type: 'selectPlan', planId: null });
    expect(totals(state, index).totalCents).toBe(20987 - 999);
    expect(stepSelectedCount(state, step('plan'), index)).toBe(0);
  });

  it('charges the chosen shipping method', () => {
    expect(totals(withKit(), index, 'express')).toMatchObject({
      shippingCents: 1499,
      totalCents: 20987 + 1499,
      savingsCents: 5092,
    });
    expect(totals(withKit(), index, 'carrier-pigeon').shippingMethod.id).toBe('standard');
  });

  it('empties the cart but remembers the chosen colours', () => {
    const state = run(
      { type: 'selectVariant', productId: CAM, variantId: 'black' },
      { type: 'clear' },
    );
    expect(state).toEqual({ ...empty(), activeVariants: { [CAM]: 'black' } });
  });
});

describe('accordion', () => {
  it('keeps a single step open and lets the open step collapse', () => {
    expect(run({ type: 'toggleStep', stepId: 'plan' }).openStepId).toBe('plan');
    expect(run({ type: 'toggleStep', stepId: 'cameras' }).openStepId).toBeNull();
    expect(run({ type: 'openStep', stepId: 'sensors' }).openStepId).toBe('sensors');
    expect(run({ type: 'openStep', stepId: 'nope' }).openStepId).toBe('cameras');
  });
});
