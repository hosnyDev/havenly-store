import { Link } from 'react-router';
import { cn } from '../../lib/cn';
import { container } from '../../lib/layout';
import { useCart } from '../../state/cartContext';
import type { Category, Product } from '../../types/catalog';
import { Icon } from '../ui/Icon';
import { SectionHeading } from './SectionHeading';

const pictures: Record<string, string> = {
  cameras: '/images/products/wyze-cam-pan-v3.webp',
  sensors: '/images/products/wyze-sense-motion-sensor.webp',
  accessories: '/images/products/wyze-microsd-256gb.webp',
};

export function CategoryTiles() {
  const { catalog } = useCart();
  return (
    <section aria-labelledby="categories-title" className={cn(container, 'py-20 sm:py-24')}>
      <SectionHeading
        id="categories-title"
        eyebrow="Shop by category"
        title="Everything works together."
        body="Cameras, sensors and accessories that live in one app, so your whole home is a tap away."
      />
      <ul className="mt-12 grid gap-5 md:grid-cols-3">
        {catalog.categories.map((category: Category, position: number) => {
          const count = catalog.products.filter(
            (product: Product) => product.categoryId === category.id,
          ).length;
          return (
            <li key={category.id}>
              <article
                className={cn(
                  'group relative flex h-full min-h-[22rem] flex-col overflow-hidden rounded-[2rem] p-8 transition duration-300 hover:-translate-y-1 hover:shadow-lift',
                  position === 0 ? 'bg-night-900 text-white' : 'bg-canvas text-ink',
                )}
              >
                <p
                  className={cn(
                    'text-sm font-semibold',
                    position === 0 ? 'text-glow' : 'text-accent',
                  )}
                >
                  {count} {count === 1 ? 'product' : 'products'}
                </p>
                <h3 className="mt-2 text-2xl font-extrabold tracking-tight">
                  <Link
                    to={`/shop/${category.id}`}
                    className="after:absolute after:inset-0 after:content-['']"
                  >
                    {category.label}
                  </Link>
                </h3>
                <p
                  className={cn(
                    'mt-2 max-w-[16rem] text-[15px]',
                    position === 0 ? 'text-night-muted' : 'text-ink-muted',
                  )}
                >
                  {category.description}
                </p>
                <span
                  className={cn(
                    'mt-auto inline-flex size-11 items-center justify-center rounded-full transition group-hover:translate-x-1',
                    position === 0 ? 'bg-white text-night-900' : 'bg-night-900 text-white',
                  )}
                  aria-hidden="true"
                >
                  <Icon name="arrowRight" className="size-5" />
                </span>
                <img
                  src={pictures[category.id] ?? catalog.products[0]?.image}
                  alt=""
                  loading="lazy"
                  className={cn(
                    'pointer-events-none absolute -right-4 -bottom-4 size-44 object-contain transition duration-500 group-hover:scale-105',
                    position !== 0 && 'mix-blend-multiply',
                  )}
                />
              </article>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
