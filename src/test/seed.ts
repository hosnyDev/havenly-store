import { createCartReducer, emptyCart } from '../domain/cart';
import { buildCatalogIndex } from '../domain/catalogIndex';
import { CART_STORAGE_KEY, serializeCart } from '../state/persistence';
import { catalog } from './fixtures';

/** Starts the app with the Essentials Kit already in the (autosaved) cart. */
export function seedStarterKit() {
  const index = buildCatalogIndex(catalog);
  const cart = createCartReducer(index)(emptyCart(index), { type: 'addStarterKit' });
  window.localStorage.setItem(CART_STORAGE_KEY, serializeCart(cart, index));
}
