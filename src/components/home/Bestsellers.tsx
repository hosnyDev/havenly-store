import { Link } from 'react-router';
import { cn } from '../../lib/cn';
import { container } from '../../lib/layout';
import { useCart } from '../../state/cartContext';
import type { Product } from '../../types/catalog';
import { ProductTile } from '../product/ProductTile';
import { Icon } from '../ui/Icon';
import { SectionHeading } from './SectionHeading';

export function Bestsellers() {
  const { catalog } = useCart();
  const products = catalog.products
    .filter((product: Product) => product.categoryId === 'cameras')
    .slice(0, 4);
  return (
    <section aria-labelledby="bestsellers-title" className={cn(container, 'py-20 sm:py-24')}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading
          id="bestsellers-title"
          eyebrow="Best sellers"
          title="Cameras our customers love."
        />
        <Link
          to="/shop/cameras"
          className="inline-flex items-center gap-1.5 font-semibold text-accent-strong hover:underline"
        >
          Shop all cameras <Icon name="arrowRight" className="size-4" />
        </Link>
      </div>
      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product: Product) => (
          <li key={product.id}>
            <ProductTile product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
