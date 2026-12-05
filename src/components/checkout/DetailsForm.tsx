import { type FormEvent, useRef } from 'react';
import { US_STATES, type FieldErrors } from '../../domain/validation';
import type { CheckoutDetails } from '../../state/checkoutStorage';
import { focusFirstInvalid } from '../../lib/forms';
import { SelectField, TextField } from '../form/Field';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';

interface DetailsFormProps {
  values: CheckoutDetails;
  errors: FieldErrors;
  onChange: (field: keyof CheckoutDetails, value: string) => void;
  /** Returns the errors found; the form focuses the first one. */
  onSubmit: () => FieldErrors;
}

/** Step 1: contact details and the shipping address. */
export function DetailsForm({ values, errors, onChange, onSubmit }: DetailsFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  const field = (name: keyof CheckoutDetails) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event: { target: { value: string } }) => onChange(name, event.target.value),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const found = onSubmit();
    if (Object.keys(found).length > 0) {
      // Wait for the error messages to render before moving focus.
      window.requestAnimationFrame(() => focusFirstInvalid(formRef.current));
    }
  };

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="flex flex-col gap-8">
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-4 text-[15px] font-bold text-ink">Contact</legend>
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          hint="Your receipt and delivery updates go here."
          {...field('email')}
        />
        <TextField
          label="Phone"
          type="tel"
          autoComplete="tel"
          optional
          hint="Only used if the courier needs to reach you."
          {...field('phone')}
        />
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-4 text-[15px] font-bold text-ink">Shipping address</legend>
        <TextField label="First name" autoComplete="shipping given-name" {...field('firstName')} />
        <TextField label="Last name" autoComplete="shipping family-name" {...field('lastName')} />
        <TextField
          label="Street address"
          autoComplete="shipping address-line1"
          wrapperClassName="sm:col-span-2"
          {...field('address1')}
        />
        <TextField
          label="Apartment, suite, etc."
          autoComplete="shipping address-line2"
          optional
          wrapperClassName="sm:col-span-2"
          {...field('address2')}
        />
        <TextField label="City" autoComplete="shipping address-level2" {...field('city')} />
        <div className="grid grid-cols-2 gap-4">
          <SelectField label="State" autoComplete="shipping address-level1" {...field('state')}>
            <option value="">Select</option>
            {US_STATES.map(([code, name]: readonly [string, string]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </SelectField>
          <TextField
            label="ZIP code"
            autoComplete="shipping postal-code"
            inputMode="numeric"
            maxLength={10}
            {...field('postalCode')}
          />
        </div>
        <p className="flex items-center gap-2 text-[13px] text-ink-subtle sm:col-span-2">
          <Icon name="mapPin" className="size-4" /> We ship within the United States only.
        </p>
      </fieldset>

      <button
        type="submit"
        className={buttonClass('primary', 'lg', 'w-full sm:w-auto sm:self-end')}
      >
        Continue to delivery <Icon name="arrowRight" className="size-4" />
      </button>
    </form>
  );
}
