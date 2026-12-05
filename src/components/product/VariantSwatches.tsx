import { useId } from 'react';
import { cn } from '../../lib/cn';
import { activeVariantId } from '../../domain/selectors';
import { useCart } from '../../state/cartContext';
import type { Product, Variant } from '../../types/catalog';

interface VariantSwatchesProps {
  product: Product;
  /** "sm": round swatches for tiles. "md": labelled chips for the product page. */
  size: 'sm' | 'md';
  className?: string;
}

/**
 * Colour picker as a native radio group (arrow keys work). The choice is stored in the
 * cart's activeVariants, so tiles, the product page and the builder stay in step.
 */
export function VariantSwatches({ product, size, className }: VariantSwatchesProps) {
  const { cart, selectVariant } = useCart();
  const name = useId();
  if (!product.variants?.length) return null;
  const activeId = activeVariantId(cart, product);
  const active = product.variants.find((variant: Variant) => variant.id === activeId);
  const isSmall = size === 'sm';

  return (
    <fieldset className={className}>
      <legend className={isSmall ? 'sr-only' : 'mb-3 text-sm font-semibold text-ink'}>
        Color
        <span className={isSmall ? undefined : 'font-normal text-ink-muted'}>
          : {active?.label}
        </span>
      </legend>
      <div className={cn('flex flex-wrap', isSmall ? 'gap-1.5' : 'gap-2')}>
        {product.variants.map((variant: Variant) => (
          <label key={variant.id} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={variant.id}
              checked={variant.id === activeId}
              onChange={() => selectVariant(product.id, variant.id)}
              className="peer sr-only"
            />
            {isSmall ? (
              <span className="block rounded-full p-0.5 ring-1 ring-transparent transition peer-checked:ring-2 peer-checked:ring-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent hover:ring-line">
                <img
                  src={variant.swatch}
                  alt=""
                  width={28}
                  height={28}
                  loading="lazy"
                  className="size-7 rounded-full bg-canvas object-cover ring-1 ring-line"
                />
                <span className="sr-only">{variant.label}</span>
              </span>
            ) : (
              <span className="flex items-center gap-2 rounded-full bg-white py-1.5 pr-4 pl-1.5 text-sm font-semibold text-ink ring-1 ring-line transition peer-checked:ring-2 peer-checked:ring-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent hover:ring-ink/30">
                <img
                  src={variant.swatch}
                  alt=""
                  width={32}
                  height={32}
                  loading="lazy"
                  className="size-8 rounded-full bg-canvas object-cover"
                />
                {variant.label}
              </span>
            )}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
