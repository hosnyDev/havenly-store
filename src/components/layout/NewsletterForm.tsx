import { type FormEvent, useId, useState } from 'react';
import { ApiError } from '../../api/http';
import { subscribeToNewsletter } from '../../api/contact';
import { isEmail } from '../../lib/validation';
import { Icon } from '../ui/Icon';

type Status =
  { kind: 'idle' } | { kind: 'sending' } | { kind: 'error'; message: string } | { kind: 'done' };

export function NewsletterForm() {
  const id = useId();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>({ kind: 'idle' });

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status.kind === 'sending') return;
    if (!isEmail(email)) {
      setStatus({ kind: 'error', message: 'Enter a valid email address.' });
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      // Signing up twice is fine: the API keeps one entry per address.
      await subscribeToNewsletter(email.trim());
      setStatus({ kind: 'done' });
    } catch (error) {
      setStatus({
        kind: 'error',
        message:
          error instanceof ApiError && error.status !== 0 && error.status < 500
            ? (error.fields.email ?? error.message)
            : 'We couldn’t sign you up just now. Please try again.',
      });
    }
  };

  if (status.kind === 'done') {
    return (
      <p role="status" className="flex items-center gap-2 text-sm font-medium text-glow">
        <Icon name="check" className="size-5" /> You’re on the list. Watch your inbox for tips.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="max-w-sm">
      <label htmlFor={`${id}-email`} className="text-sm font-semibold text-white">
        Security tips and early deals, once a month
      </label>
      <div className="mt-3 flex gap-2">
        <input
          id={`${id}-email`}
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={status.kind === 'error' || undefined}
          aria-describedby={status.kind === 'error' ? `${id}-error` : undefined}
          className="h-11 min-w-0 flex-1 rounded-full border border-white/15 bg-white/5 px-4 text-sm text-white placeholder:text-night-muted/70 focus:border-glow focus:outline-none"
        />
        <button
          type="submit"
          aria-disabled={status.kind === 'sending' || undefined}
          className="h-11 shrink-0 rounded-full bg-white px-5 text-sm font-semibold text-night-900 transition hover:bg-glow aria-disabled:cursor-wait aria-disabled:opacity-70"
        >
          {status.kind === 'sending' ? 'Signing up…' : 'Subscribe'}
        </button>
      </div>
      {status.kind === 'error' && (
        <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-[#ff9aa8]">
          {status.message}
        </p>
      )}
    </form>
  );
}
