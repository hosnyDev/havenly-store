import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { PlanUpsellCard } from '../components/product/PlanUpsellCard';
import { Breadcrumbs } from '../components/product/Breadcrumbs';
import { ProductImage } from '../components/product/ProductImage';
import { ProductBadge, ProductTile } from '../components/product/ProductTile';
import { VariantSwatches } from '../components/product/VariantSwatches';
import { buttonClass } from '../components/ui/Button';
import { Icon, type IconName } from '../components/ui/Icon';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { findVariant, isAutoManaged, quantityBounds } from '../domain/catalogIndex';
import { activeVariantId, quantityOf } from '../domain/selectors';
import { deliveryWindow } from '../domain/shipping';
import { useAddToCart } from '../hooks/useAddToCart';
import { usePageTitle } from '../hooks/usePageTitle';
import { cn } from '../lib/cn';
import { container } from '../lib/layout';
import { formatDeliveryWindow } from '../lib/dates';
import { formatCents } from '../lib/money';
import { useCart } from '../state/cartContext';
import { useCartDrawer } from '../state/cartDrawerContext';
import type { Category, Product, Variant } from '../types/catalog';
import { NotFoundPage } from './NotFoundPage';

function Gallery({ product }: { product: Product }) {
  const { cart, selectVariant } = useCart();
  const activeId = activeVariantId(cart, product);
  const active = findVariant(product, activeId);
  const image = active?.image ?? product.image;
  // Only offer thumbnails when the colours really have their own photos.
  const photoVariants = (product.variants ?? []).filter((variant: Variant) => variant.image);

  return (
    <div className="flex flex-col gap-4 lg:sticky lg:top-28">
      <div className="relative">
        <ProductImage
          key={image}
          src={image}
          alt={active ? `${product.title} in ${active.label}` : product.title}
          loading="eager"
          className="aspect-square rounded-[2rem]"
          imgClassName="animate-fade-in p-10 sm:p-16"
        />
        {product.badge && <ProductBadge>{product.badge}</ProductBadge>}
      </div>
      {photoVariants.length > 1 && (
        <ul className="flex gap-3" aria-label="Photos">
          {photoVariants.map((variant: Variant) => (
            <li key={variant.id}>
              <button
                type="button"
                onClick={() => selectVariant(product.id, variant.id)}
                aria-label={`Show ${variant.label}`}
                aria-pressed={variant.id === activeId}
                className={cn(
                  'block rounded-2xl ring-offset-2 transition',
                  variant.id === activeId
                    ? 'ring-2 ring-accent'
                    : 'ring-1 ring-line hover:ring-ink/30',
                )}
              >
                <ProductImage
                  src={variant.image ?? product.image}
                  className="size-20 rounded-2xl"
                  imgClassName="p-2"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Perk({ icon, title, body }: { icon: IconName; title: string; body: string }) {
  return (
    <li className="flex gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent-soft text-accent">
        <Icon name={icon} className="size-5" />
      </span>
      <span className="text-sm">
        <span className="block font-semibold text-ink">{title}</span>
        <span className="text-ink-muted">{body}</span>
      </span>
    </li>
  );
}

function BuyBox({ product }: { product: Product }) {
  const { cart, catalog } = useCart();
  const { open } = useCartDrawer();
  const addToCart = useAddToCart();
  const [quantity, setQuantity] = useState(1);
  const variantId = activeVariantId(cart, product);
  const variant = findVariant(product, variantId);
  const inCart = quantityOf(cart, product.id, variantId);
  const { max } = quantityBounds(product);
  const canAdd = max - inCart;
  const savings = product.compareAtCents ? product.compareAtCents - product.priceCents : 0;
  const perMonth = Math.ceil(product.priceCents / catalog.financing.months);
  const itemLabel = variant ? `${product.title}, ${variant.label}` : product.title;
  const shipping = catalog.shippingMethods[0];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
        <p className="text-3xl font-extrabold tracking-tight text-ink tabular">
          {product.priceCents === 0 ? 'Free' : formatCents(product.priceCents)}
        </p>
        {product.compareAtCents !== undefined && savings > 0 && (
          <>
            <s className="text-lg text-ink-subtle tabular">
              <span className="sr-only">Regular price </span>
              {formatCents(product.compareAtCents)}
            </s>
            <span className="rounded-full bg-success-soft px-2.5 py-1 text-sm font-semibold text-success">
              Save {formatCents(savings)}
            </span>
          </>
        )}
      </div>
      {product.priceCents > 0 && (
        <p className="-mt-4 text-sm text-ink-subtle">
          or as low as{' '}
          <strong className="font-semibold text-ink">{formatCents(perMonth)}/mo</strong> over{' '}
          {catalog.financing.months} months
        </p>
      )}

      <VariantSwatches product={product} size="md" />

      {isAutoManaged(product) ? (
        <div className="flex flex-col gap-3 rounded-2xl bg-success-soft p-5">
          <p className="flex items-center gap-2 font-semibold text-success">
            <Icon name="check" className="size-5" /> Included free with any Wyze Sense sensor
          </p>
          <p className="text-sm text-ink-muted">
            We add the hub to your cart automatically when you add a sensor, and take it off again
            if you remove them.
          </p>
          <Link
            to="/products/wyze-sense-motion-sensor"
            className={buttonClass('primary', 'md', 'self-start')}
          >
            Shop motion sensors
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex gap-3">
            <QuantityStepper
              value={Math.min(quantity, Math.max(1, canAdd))}
              min={1}
              max={Math.max(1, canAdd)}
              itemLabel={itemLabel}
              onChange={setQuantity}
              className="h-13"
            />
            <button
              type="button"
              disabled={canAdd <= 0}
              onClick={() => {
                addToCart(product.id, variantId, Math.min(quantity, canAdd));
                setQuantity(1);
              }}
              className={buttonClass('primary', 'lg', 'flex-1')}
            >
              <Icon name="bag" className="size-5" />
              {canAdd <= 0 ? 'Limit reached' : 'Add to cart'}
            </button>
          </div>
          {inCart > 0 && (
            <p className="flex items-center gap-2 text-sm text-ink-muted">
              <Icon name="check" className="size-4 text-success" />
              {inCart} in your cart.
              <button
                type="button"
                onClick={open}
                className="font-semibold text-accent-strong hover:underline"
              >
                View cart
              </button>
            </p>
          )}
        </div>
      )}

      <ul className="grid gap-4 border-t border-line pt-6 sm:grid-cols-2">
        <Perk
          icon="truck"
          title={`${shipping.label}, on us`}
          body={`Arrives ${formatDeliveryWindow(deliveryWindow(shipping, new Date()))}`}
        />
        <Perk icon="returns" title="30-day returns" body="Full refund, no questions asked" />
        <Perk icon="shieldCheck" title="1-year warranty" body="We replace faulty gear for free" />
        <Perk icon="headset" title="Setup help" body="Real people, 7 days a week" />
      </ul>
    </div>
  );
}

export function ProductPage() {
  const { productId } = useParams();
  const { catalog, index } = useCart();
  const product = productId ? index.productsById.get(productId) : undefined;
  usePageTitle(product?.title ?? 'Product not found');
  if (!product) return <NotFoundPage />;

  const category = catalog.categories.find((item: Category) => item.id === product.categoryId);
  const related = catalog.products
    .filter((item: Product) => item.id !== product.id && !isAutoManaged(item))
    .sort(
      (a: Product, b: Product) =>
        Number(b.categoryId !== product.categoryId) - Number(a.categoryId !== product.categoryId),
    )
    .slice(0, 4);

  return (
    <>
      <div className={cn(container, 'pt-8 pb-16')}>
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: 'Shop', to: '/shop' },
            ...(category ? [{ label: category.label, to: `/shop/${category.id}` }] : []),
            { label: product.title },
          ]}
        />
        <section
          aria-labelledby="product-title"
          className="mt-8 grid items-start gap-10 lg:grid-cols-2 lg:gap-16"
        >
          <Gallery product={product} />
          <div className="flex flex-col gap-6">
            <div>
              {category && (
                <p className="text-sm font-bold tracking-[0.16em] text-accent uppercase">
                  {category.label}
                </p>
              )}
              <h1
                id="product-title"
                className="mt-2 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl"
              >
                {product.title}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-ink-muted">{product.description}</p>
            </div>
            <BuyBox product={product} />
          </div>
        </section>
      </div>

      <section aria-labelledby="highlights-title" className="bg-canvas">
        <div className={cn(container, 'grid gap-10 py-16 lg:grid-cols-[1fr_2fr]')}>
          <div>
            <h2 id="highlights-title" className="text-3xl font-extrabold tracking-tight">
              Why you’ll love it
            </h2>
            {product.learnMoreUrl && (
              <a
                href={product.learnMoreUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 font-semibold text-accent-strong hover:underline"
              >
                Full specs on the manufacturer’s site
                <Icon name="arrowRight" className="size-4 -rotate-45" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            )}
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {product.highlights.map((highlight: string) => (
              <li key={highlight} className="flex gap-3 rounded-2xl bg-white p-5 shadow-card">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-white">
                  <Icon name="check" className="size-4" />
                </span>
                <span className="pt-1 font-medium text-ink">{highlight}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {product.categoryId === 'cameras' && (
        <div className={cn(container, 'pt-16')}>
          <PlanUpsellCard />
        </div>
      )}

      <section aria-labelledby="related-title" className={cn(container, 'py-16')}>
        <h2 id="related-title" className="text-3xl font-extrabold tracking-tight">
          Complete your system
        </h2>
        <ul className="-mx-4 mt-8 grid snap-x snap-mandatory auto-cols-[78%] grid-flow-col gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:auto-cols-auto sm:grid-flow-row sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
          {related.map((item: Product) => (
            <li key={item.id} className="snap-start">
              <ProductTile product={item} />
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
