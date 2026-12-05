import { cn } from '../../lib/cn';

export function LogoMark({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="havenly-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7ae7ff" />
          <stop offset="1" stopColor="#3366ff" />
        </linearGradient>
      </defs>
      <path
        d="M16 2.5 4.5 7v8.2c0 7.2 4.9 12.6 11.5 14.3 6.6-1.7 11.5-7.1 11.5-14.3V7L16 2.5Z"
        fill="url(#havenly-mark)"
      />
      <path
        d="M10 16.4 16 11.2l6 5.2V22a1 1 0 0 1-1 1h-3.3v-4.1h-3.4V23H11a1 1 0 0 1-1-1v-5.6Z"
        fill="#0a1128"
      />
    </svg>
  );
}

/** The Havenly wordmark. `tone` is the colour of the text. */
export function Logo({
  tone = 'light',
  className,
}: {
  tone?: 'light' | 'dark';
  className?: string;
}) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark />
      <span
        className={cn(
          'text-[22px] leading-none font-extrabold tracking-[-0.03em]',
          tone === 'light' ? 'text-white' : 'text-ink',
        )}
      >
        Havenly
      </span>
    </span>
  );
}
