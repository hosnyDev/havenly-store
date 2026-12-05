import { cn } from '../../lib/cn';

interface ProductImageProps {
  src: string;
  alt?: string;
  className?: string;
  imgClassName?: string;
  loading?: 'lazy' | 'eager';
}

/**
 * Product photo on a soft tile. `mix-blend-multiply` melts the white backgrounds some
 * photos have into the tile, so every product sits on the same surface.
 */
export function ProductImage({
  src,
  alt = '',
  className,
  imgClassName,
  loading = 'lazy',
}: ProductImageProps) {
  return (
    <div className={cn('relative grid place-items-center overflow-hidden bg-canvas', className)}>
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        className={cn('size-full object-contain mix-blend-multiply', imgClassName)}
      />
    </div>
  );
}
