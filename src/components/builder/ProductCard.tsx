import { Link } from 'react-router';
import type { Product } from '../../types/catalog';
import { cn } from '../../lib/cn';
import { useCart } from '../../state/cartContext';
import { findVariant, isAutoManaged, quantityBounds } from '../../domain/catalogIndex';
import { activeVariantId, productTotalQuantity, quantityOf } from '../../domain/selectors';
import { ProductImage } from '../product/ProductImage';
import { VariantSwatches } from '../product/VariantSwatches';
import { Icon } from '../ui/Icon';
import { Price } from '../ui/Price';
import { QuantityStepper } from '../ui/QuantityStepper';

/** Builder card: its stepper edits the cart directly, for the active colour. */
export function ProductCard({ product }: { product: Product }) {
  const { cart, setQuantity } = useCart();
  const variantId = activeVariantId(cart, product);
  const variant = findVariant(product, variantId);
  const quantity = quantityOf(cart, product.id, variantId);
  const isSelected = productTotalQuantity(cart, product) > 0;
  const isLocked = isAutoManaged(product);
  const { min, max } = quantityBounds(product);
  const itemLabel = variant ? `${product.title}, ${variant.label}` : product.title;
  const titleId = `product-${product.id}-title`;

  return (
    <article
      aria-labelledby={titleId}
      className={cn(
        'relative flex h-full flex-col gap-4 rounded-3xl bg-white p-4 ring-1 transition',
        isSelected
          ? 'shadow-[0_12px_30px_-18px_rgb(51_102_255/0.7)] ring-2 ring-accent'
          : 'ring-line hover:ring-ink/20',
      )}
    >
      {isSelected && (
        <span className="absolute top-6 right-6 z-10 grid size-7 place-items-center rounded-full bg-accent text-white shadow-glow">
          <Icon name="check" className="size-3.5" />
          <span className="sr-only">In your system</span>
        </span>
      )}
      <div className="relative shrink-0">
        <ProductImage
          src={variant?.image ?? product.image}
          alt={itemLabel}
          className="h-44 w-full rounded-2xl"
          imgClassName="p-5"
        />
        {product.badge && (
          <span className="absolute top-3 left-3 rounded-full bg-night-900 px-2.5 py-0.5 text-xs font-bold text-glow">
            {product.badge}
          </span>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div>
          <h3 id={titleId} className="text-base font-bold text-ink sm:text-[17px]">
            {product.title}
          </h3>
          <p className="mt-1 text-sm leading-snug text-ink-muted">
            {product.description}{' '}
            <Link
              to={`/products/${product.id}`}
              className="font-semibold whitespace-nowrap text-accent-strong hover:underline"
            >
              Learn more <span className="sr-only">about {product.title}</span>
            </Link>
          </p>
        </div>

        <VariantSwatches
          product={product}
          size="md"
          className="[&_img]:size-6 [&_label>span]:py-1 [&_label>span]:text-[13px]"
        />

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
          {isLocked ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-soft px-3 py-1.5 text-[13px] font-semibold text-success">
              <Icon name="check" className="size-4" />
              {quantity > 0 ? 'Included with your sensors' : 'Free with any sensor'}
            </span>
          ) : (
            <QuantityStepper
              size="sm"
              value={quantity}
              min={min}
              max={max}
              itemLabel={itemLabel}
              onChange={(next: number) => setQuantity(product.id, variantId, next)}
            />
          )}
          <Price
            priceCents={product.priceCents}
            compareAtCents={product.compareAtCents}
            className="items-baseline gap-2"
            compareClassName="text-[13px] text-ink-subtle"
            priceClassName="text-base font-bold text-ink"
          />
        </div>
      </div>
    </article>
  );
}
