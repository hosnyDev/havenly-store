import { cn } from '../../lib/cn';

type Variant = 'primary' | 'secondary' | 'dark' | 'ghost-dark' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

const variants: Record<Variant, string> = {
  primary:
    'bg-accent text-white shadow-glow hover:bg-accent-strong active:translate-y-px disabled:shadow-none',
  secondary: 'bg-white text-ink ring-1 ring-line hover:ring-ink/25 hover:bg-canvas',
  dark: 'bg-night-900 text-white hover:bg-night-700',
  'ghost-dark': 'bg-white/8 text-white ring-1 ring-white/20 hover:bg-white/15',
  ghost: 'text-accent-strong hover:bg-accent-soft',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-13 px-7 text-base',
};

/** Class names for anything that should look like a button (buttons and router links). */
export function buttonClass(
  variant: Variant = 'primary',
  size: Size = 'md',
  className?: string,
): string {
  return cn(
    'inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition',
    'disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  );
}
