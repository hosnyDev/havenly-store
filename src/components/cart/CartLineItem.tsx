import { Link } from 'react-router';
import { cn } from '../../lib/cn';
import { isAutoManaged, quantityBounds } from '../../domain/catalogIndex';
import { type ReviewLine, lineItemLabel } from '../../domain/selectors';
import { ProductImage } from '../product/ProductImage';
import { Icon } from '../ui/Icon';
import { Price } from '../ui/Price';
import { QuantityStepper } from '../ui/QuantityStepper';

interface CartLineItemProps {
  line: ReviewLine;
  size: 'compact' | 'full';
  onQuantityChange: (line: ReviewLine, quantity: number) => void;
  /** Called when the shopper follows the product link (the drawer closes). */
  onNavigate?: () => void;
}

export function CartLineItem({ line, size, onQuantityChange, onNavigate }: CartLineItemProps) {
  const { min, max } = quantityBounds(line.product);
  const isLocked = isAutoManaged(line.product);
  const itemLabel = lineItemLabel(line);
  const isFull = size === 'full';

  return (
    <li data-line-key={line.key} className={cn('flex gap-4', isFull ? 'py-6' : 'py-4')}>
      <Link
        to={`/products/${line.product.id}`}
        onClick={onNavigate}
        tabIndex={-1}
        aria-hidden="true"
        className="shrink-0"
      >
        <ProductImage
          src={line.image}
          className={cn('rounded-2xl', isFull ? 'size-24 sm:size-28' : 'size-[72px]')}
          imgClassName="p-2"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              to={`/products/${line.product.id}`}
              onClick={onNavigate}
              className={cn(
                'font-semibold text-ink hover:text-accent-strong',
                isFull ? 'text-base sm:text-lg' : 'text-[15px] leading-snug',
              )}
            >
              {line.product.title}
            </Link>
            {line.variant && (
              <p className="mt-0.5 text-sm text-ink-subtle">Color: {line.variant.label}</p>
            )}
            {isLocked && (
              <p className="mt-1 flex items-center gap-1 text-[13px] font-medium text-success">
                <Icon name="check" className="size-4" /> Included free with your sensors
              </p>
            )}
          </div>
          <Price
            priceCents={line.lineCents}
            compareAtCents={line.lineCompareAtCents}
            className="shrink-0 flex-col items-end text-right"
            compareClassName="text-[13px] text-ink-subtle"
            priceClassName={cn(
              'font-bold text-ink',
              isFull ? 'text-base sm:text-lg' : 'text-[15px]',
            )}
          />
        </div>

        <div className="flex items-center gap-3">
          {isLocked ? (
            <span className="text-sm text-ink-subtle">Qty {line.quantity}</span>
          ) : (
            <>
              <QuantityStepper
                size="sm"
                value={line.quantity}
                min={min}
                max={max}
                itemLabel={itemLabel}
                onChange={(next: number) => onQuantityChange(line, next)}
              />
              <button
                type="button"
                onClick={() => onQuantityChange(line, 0)}
                aria-label={`Remove ${itemLabel} from cart`}
                className="inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-ink-subtle transition hover:bg-danger-soft hover:text-danger"
              >
                <Icon name="trash" className="size-4" />
                <span className={cn(!isFull && 'sr-only sm:not-sr-only')}>Remove</span>
              </button>
            </>
          )}
        </div>
      </div>
    </li>
  );
}
