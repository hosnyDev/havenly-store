import { Link, useParams, useSearchParams } from 'react-router';
import { StarterKitBanner } from '../components/home/StarterKitBanner';
import { Breadcrumbs } from '../components/product/Breadcrumbs';
import { ProductTile } from '../components/product/ProductTile';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';
import { useCart } from '../state/cartContext';
import type { Category, Product } from '../types/catalog';
import { NotFoundPage } from './NotFoundPage';

const sorts = {
  featured: { label: 'Featured', compare: () => 0 },
  'price-asc': {
    label: 'Price: low to high',
    compare: (a: Product, b: Product) => a.priceCents - b.priceCents,
  },
  'price-desc': {
    label: 'Price: high to low',
    compare: (a: Product, b: Product) => b.priceCents - a.priceCents,
  },
} as const;

type SortKey = keyof typeof sorts;

function isSortKey(value: string | null): value is SortKey {
  return value !== null && value in sorts;
}

export function ShopPage() {
  const { categoryId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { catalog } = useCart();
  const category = catalog.categories.find((item: Category) => item.id === categoryId);
  usePageTitle(category ? category.label : 'Shop all');

  if (categoryId && !category) return <NotFoundPage />;

  const sortParam = searchParams.get('sort');
  const sort: SortKey = isSortKey(sortParam) ? sortParam : 'featured';
  const products = catalog.products
    .filter((product: Product) => !category || product.categoryId === category.id)
    .sort(sorts[sort].compare);
  const countFor = (id?: string) =>
    catalog.products.filter((product: Product) => !id || product.categoryId === id).length;
  const tabs = [{ id: undefined, label: 'All' }, ...catalog.categories];

  return (
    <>
      <section className="bg-canvas">
        <div className={cn(container, 'pt-8 pb-10 sm:pt-10')}>
          <Breadcrumbs
            items={
              category
                ? [
                    { label: 'Home', to: '/' },
                    { label: 'Shop', to: '/shop' },
                    { label: category.label },
                  ]
                : [{ label: 'Home', to: '/' }, { label: 'Shop' }]
            }
          />
          <h1 className="mt-5 text-4xl font-extrabold tracking-tight sm:text-5xl">
            {category ? category.label : 'Shop all'}
          </h1>
          <p className="mt-3 max-w-2xl text-lg text-ink-muted">
            {category
              ? category.description
              : 'Cameras, sensors and accessories that work together in one app. Free fast shipping on every order.'}
          </p>
          <nav aria-label="Categories" className="-mx-4 mt-8 overflow-x-auto px-4 pb-1">
            <ul className="flex w-max gap-2">
              {tabs.map((tab) => {
                const isActive = tab.id === category?.id;
                return (
                  <li key={tab.label}>
                    <Link
                      to={tab.id ? `/shop/${tab.id}` : '/shop'}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'inline-flex h-10 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition',
                        isActive
                          ? 'bg-night-900 text-white'
                          : 'bg-white text-ink ring-1 ring-line hover:ring-ink/30',
                      )}
                    >
                      {tab.label}{' '}
                      <span
                        className={cn(
                          'text-xs tabular',
                          isActive ? 'text-night-muted' : 'text-ink-subtle',
                        )}
                      >
                        {countFor(tab.id)}
                        <span className="sr-only"> products</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </section>

      <section aria-label="Products" className={cn(container, 'py-10')}>
        <div className="mb-6 flex items-center justify-between gap-4">
          <p className="text-[15px] text-ink-muted" aria-live="polite">
            {products.length} {products.length === 1 ? 'product' : 'products'}
          </p>
          <label className="flex items-center gap-2 text-[15px] text-ink-muted">
            Sort by
            <select
              value={sort}
              onChange={(event) => {
                const next = new URLSearchParams(searchParams);
                if (event.target.value === 'featured') next.delete('sort');
                else next.set('sort', event.target.value);
                setSearchParams(next, { replace: true, preventScrollReset: true });
              }}
              className="h-10 rounded-full bg-white px-4 font-semibold text-ink ring-1 ring-line"
            >
              {Object.entries(sorts).map(([key, option]) => (
                <option key={key} value={key}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product: Product) => (
            <li key={product.id}>
              <ProductTile product={product} />
            </li>
          ))}
        </ul>
      </section>

      <div className={cn(container, 'pb-16')}>
        <StarterKitBanner />
      </div>
    </>
  );
}
