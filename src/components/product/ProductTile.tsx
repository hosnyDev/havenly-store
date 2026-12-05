import { Link } from 'react-router';
import { findVariant, isAutoManaged } from '../../domain/catalogIndex';
import { activeVariantId } from '../../domain/selectors';
import { useAddToCart } from '../../hooks/useAddToCart';
import { useCart } from '../../state/cartContext';
import type { Product } from '../../types/catalog';
import { Icon } from '../ui/Icon';
import { Price } from '../ui/Price';
import { ProductImage } from './ProductImage';
import { VariantSwatches } from './VariantSwatches';

export function ProductBadge({ children }: { children: string }) {
  return (
    <span className="absolute top-3 left-3 rounded-full bg-night-900 px-3 py-1 text-xs font-bold tracking-wide text-glow">
      {children}
    </span>
  );
}

/** Product card for grids: links to the product page and offers a quick add. */
export function ProductTile({ product }: { product: Product }) {
  const { cart } = useCart();
  const addToCart = useAddToCart();
  const variantId = activeVariantId(cart, product);
  const variant = findVariant(product, variantId);
  const image = variant?.image ?? product.image;
  const itemLabel = variant ? `${product.title}, ${variant.label}` : product.title;
  const headingId = `tile-${product.id}`;

  return (
    <article
      aria-labelledby={headingId}
      className="group relative flex h-full flex-col rounded-3xl bg-white p-3 shadow-card ring-1 ring-line/70 transition duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative">
        <ProductImage
          src={image}
          className="aspect-square rounded-2xl"
          imgClassName="p-8 transition duration-500 group-hover:scale-105"
        />
        {product.badge && <ProductBadge>{product.badge}</ProductBadge>}
      </div>

      <div className="flex flex-1 flex-col gap-2 px-2 pt-4 pb-1">
        <h3 id={headingId} className="text-[17px] leading-snug font-bold text-ink">
          {/* The link stretches over the whole card; interactive bits sit above it. */}
          <Link
            to={`/products/${product.id}`}
            className="after:absolute after:inset-0 after:rounded-3xl after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-accent"
          >
            {product.title}
          </Link>
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-ink-muted">{product.description}</p>
        <VariantSwatches product={product} size="sm" className="relative z-10 mt-1" />

        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <Price
            priceCents={product.priceCents}
            compareAtCents={product.compareAtCents}
            className="flex-col"
            compareClassName="text-[13px] text-ink-subtle"
            priceClassName="text-lg font-extrabold text-ink"
          />
          {isAutoManaged(product) ? (
            <span className="relative z-10 rounded-full bg-success-soft px-3 py-1.5 text-xs font-semibold text-success">
              Free with sensors
            </span>
          ) : (
            <button
              type="button"
              onClick={() => addToCart(product.id, variantId)}
              aria-label={`Add ${itemLabel} to cart`}
              className="relative z-10 inline-flex h-10 items-center gap-1.5 rounded-full bg-night-900 px-4 text-sm font-semibold text-white transition hover:bg-accent"
            >
              <Icon name="bag" className="size-4" /> Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
