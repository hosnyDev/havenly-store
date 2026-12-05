import { type FormEvent, type ReactNode, useRef, useState } from 'react';
import { formatCents } from '../../lib/money';
import {
  CARD_BRAND_LABELS,
  type CardInput,
  detectBrand,
  digitsOnly,
  formatCardNumber,
  formatExpiry,
  type PaymentToken,
  TEST_CARDS,
  tokenizeTestCard,
  validateCard,
} from '../../lib/payment';
import { cn } from '../../lib/cn';
import { focusFirstInvalid } from '../../lib/forms';
import { TextField } from '../form/Field';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';

interface PaymentFormProps {
  totalCents: number;
  defaultName: string;
  submitting: boolean;
  /** An error from the API (declined card, changed prices…), shown above the button. */
  error?: ReactNode;
  onPay: (payment: PaymentToken) => void;
}

const EMPTY_CARD: CardInput = { number: '', name: '', expiry: '', cvc: '' };

/** An expiry date safely in the future, for the test-card shortcuts. */
function futureExpiry(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = String((now.getFullYear() + 4) % 100).padStart(2, '0');
  return `${month} / ${year}`;
}

/** Step 3: card details. The card number is tokenized in the browser and never sent. */
export function PaymentForm({
  totalCents,
  defaultName,
  submitting,
  error,
  onPay,
}: PaymentFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [card, setCard] = useState<CardInput>(() => ({ ...EMPTY_CARD, name: defaultName }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const brand = detectBrand(card.number);

  const update = (field: keyof CardInput, value: string) => {
    const next = { ...card, [field]: value };
    setCard(next);
    if (errors[field]) {
      // Once a field has shown an error, re-check it as the shopper fixes it.
      const { [field]: previous, ...rest } = errors;
      const again = validateCard(next)[field];
      setErrors(again ? { ...rest, [field]: again } : rest);
    }
  };

  const fillTestCard = (number: string) => {
    const amex = detectBrand(number) === 'amex';
    setCard({
      number,
      name: card.name.trim() || defaultName,
      expiry: futureExpiry(),
      cvc: amex ? '1234' : '123',
    });
    setErrors({});
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    const found = validateCard(card);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      window.requestAnimationFrame(() => focusFirstInvalid(formRef.current));
      return;
    }
    const token = tokenizeTestCard(card.number);
    if (token) onPay(token);
  };

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-6">
      <div className="rounded-2xl bg-accent-soft/70 p-4 ring-1 ring-accent/15 sm:p-5">
        <p className="flex items-start gap-2 text-sm text-ink">
          <Icon name="info" className="mt-0.5 size-4 shrink-0 text-accent" />
          <span>
            <strong className="font-semibold">This is a demo store</strong>, so no real payment is
            taken. Pick a test card to fill in the form:
          </span>
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {TEST_CARDS.map((test: (typeof TEST_CARDS)[number]) => (
            <li key={test.token}>
              <button
                type="button"
                onClick={() => fillTestCard(test.number)}
                className="flex w-full flex-col items-start rounded-xl bg-white px-3 py-2 text-left ring-1 ring-line transition hover:ring-accent"
              >
                <span className="text-[13px] font-semibold text-ink">{test.label}</span>
                <span className="font-mono text-[13px] text-ink-subtle">{test.number}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <TextField
          label="Card number"
          name="cc-number"
          autoComplete="cc-number"
          inputMode="numeric"
          placeholder="1234 1234 1234 1234"
          value={card.number}
          onChange={(event) => update('number', formatCardNumber(event.target.value))}
          error={errors.number}
          hint={brand !== 'unknown' ? CARD_BRAND_LABELS[brand] : undefined}
          wrapperClassName="col-span-2"
          className="font-mono tracking-wide"
        />
        <TextField
          label="Name on card"
          name="cc-name"
          autoComplete="cc-name"
          value={card.name}
          onChange={(event) => update('name', event.target.value)}
          error={errors.name}
          wrapperClassName="col-span-2"
        />
        <TextField
          label="Expiry date"
          name="cc-exp"
          autoComplete="cc-exp"
          inputMode="numeric"
          placeholder="MM / YY"
          value={card.expiry}
          onChange={(event) => update('expiry', formatExpiry(event.target.value))}
          error={errors.expiry}
        />
        <TextField
          label="Security code"
          name="cc-csc"
          autoComplete="cc-csc"
          inputMode="numeric"
          placeholder={brand === 'amex' ? '4 digits' : '3 digits'}
          maxLength={4}
          value={card.cvc}
          onChange={(event) => update('cvc', digitsOnly(event.target.value))}
          error={errors.cvc}
        />
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl bg-danger-soft p-4 text-sm text-danger"
        >
          <Icon name="alert" className="mt-0.5 size-5 shrink-0" />
          <div className="font-medium">{error}</div>
        </div>
      )}

      <button
        type="submit"
        aria-disabled={submitting || undefined}
        className={cn(
          buttonClass('primary', 'lg', 'w-full'),
          submitting && 'cursor-wait opacity-80',
        )}
      >
        {submitting ? (
          <>
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
            />
            Placing your order…
          </>
        ) : (
          <>
            <Icon name="lock" className="size-4" /> Pay {formatCents(totalCents)}
          </>
        )}
      </button>
      <p className="-mt-2 flex items-center justify-center gap-2 text-center text-[13px] text-ink-subtle">
        <Icon name="shieldCheck" className="size-4 shrink-0" />
        Your card number stays in your browser. Only a payment token reaches our server.
      </p>
    </form>
  );
}
