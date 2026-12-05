import { cn } from '../../lib/cn';

interface SectionHeadingProps {
  id: string;
  eyebrow?: string;
  title: string;
  body?: string;
  align?: 'left' | 'center';
  tone?: 'light' | 'dark';
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  body,
  align = 'left',
  tone = 'light',
}: SectionHeadingProps) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center')}>
      {eyebrow && (
        <p
          className={cn(
            'text-sm font-bold tracking-[0.18em] uppercase',
            tone === 'dark' ? 'text-glow' : 'text-accent',
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        id={id}
        className={cn(
          'mt-3 text-3xl font-extrabold tracking-[-0.03em] sm:text-[42px] sm:leading-[1.1]',
          tone === 'dark' ? 'text-white' : 'text-ink',
        )}
      >
        {title}
      </h2>
      {body && (
        <p
          className={cn(
            'mt-4 text-lg leading-relaxed',
            tone === 'dark' ? 'text-night-muted' : 'text-ink-muted',
          )}
        >
          {body}
        </p>
      )}
    </div>
  );
}
