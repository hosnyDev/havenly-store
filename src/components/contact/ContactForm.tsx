import { type FormEvent, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { sendContactMessage } from '../../api/contact';
import { ApiError } from '../../api/http';
import {
  CONTACT_TOPICS,
  type ContactMessage,
  type ContactTopic,
  type FieldErrors,
  validateContactMessage,
} from '../../domain/validation';
import { focusFirstInvalid } from '../../lib/forms';
import { SelectField, TextAreaField, TextField } from '../form/Field';
import { buttonClass } from '../ui/Button';
import { Icon } from '../ui/Icon';

type Values = Record<keyof ContactMessage, string>;

const MESSAGE_LIMIT = 2000;
const ORDER_TOPICS = new Set<string>(['order', 'returns']);

function isTopic(value: string | null): value is ContactTopic {
  return CONTACT_TOPICS.some((topic: (typeof CONTACT_TOPICS)[number]) => topic.id === value);
}

type Status =
  | { kind: 'editing' }
  | { kind: 'sending' }
  | { kind: 'sent'; ticketId: string; name: string; email: string };

/** The contact form. Links can preselect a topic and order: /contact?topic=order&order=HV-… */
export function ContactForm() {
  const [searchParams] = useSearchParams();
  const formRef = useRef<HTMLFormElement>(null);
  const [values, setValues] = useState<Values>(() => {
    const topic = searchParams.get('topic');
    return {
      name: '',
      email: '',
      topic: isTopic(topic) ? topic : '',
      orderNumber: searchParams.get('order') ?? '',
      message: '',
    };
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [alert, setAlert] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: 'editing' });
  const showOrderNumber = ORDER_TOPICS.has(values.topic);

  const message = (): Partial<ContactMessage> => ({
    name: values.name.trim(),
    email: values.email.trim(),
    topic: values.topic as ContactTopic,
    ...(showOrderNumber && values.orderNumber.trim()
      ? { orderNumber: values.orderNumber.trim().toUpperCase() }
      : {}),
    message: values.message.trim(),
  });

  const change = (field: keyof Values, value: string) => {
    const next = { ...values, [field]: value };
    setValues(next);
    if (errors[field]) {
      const { [field]: previous, ...rest } = errors;
      const again = validateContactMessage({ ...next })[field];
      setErrors(again ? { ...rest, [field]: again } : rest);
    }
  };

  const showErrors = (found: FieldErrors) => {
    setErrors(found);
    window.requestAnimationFrame(() => focusFirstInvalid(formRef.current));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (status.kind === 'sending') return;
    setAlert(null);
    const payload = message();
    const found = validateContactMessage(payload);
    if (Object.keys(found).length > 0) {
      showErrors(found);
      return;
    }
    setStatus({ kind: 'sending' });
    try {
      const { ticketId } = await sendContactMessage(payload as ContactMessage);
      setStatus({ kind: 'sent', ticketId, name: payload.name ?? '', email: payload.email ?? '' });
    } catch (error) {
      setStatus({ kind: 'editing' });
      if (error instanceof ApiError && Object.keys(error.fields).length > 0) {
        showErrors(error.fields);
      } else if (error instanceof ApiError && error.status === 429) {
        setAlert('You’ve sent a few messages in a short time. Please wait a minute and try again.');
      } else {
        setAlert('We couldn’t send your message just now. Please try again, or call us instead.');
      }
    }
  };

  if (status.kind === 'sent') {
    return (
      <div role="status" className="flex flex-col items-start gap-4 py-6">
        <span className="grid size-14 place-items-center rounded-full bg-success-soft text-success">
          <Icon name="check" className="size-7" />
        </span>
        <h3 className="text-2xl font-bold">Thanks, {status.name.split(' ')[0]}!</h3>
        <p className="text-lg text-ink-muted">
          Your message is in. Your ticket number is{' '}
          <strong className="font-bold text-ink">{status.ticketId}</strong>, and we’ll reply to{' '}
          <strong className="font-semibold text-ink">{status.email}</strong> within one business
          day.
        </p>
        <button
          type="button"
          onClick={() => {
            setValues((current: Values) => ({ ...current, message: '', orderNumber: '' }));
            setStatus({ kind: 'editing' });
          }}
          className={buttonClass('secondary', 'md', 'mt-2')}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={submit}
      aria-label="Send us a message"
      className="grid gap-4 sm:grid-cols-2"
    >
      <TextField
        label="Your name"
        name="name"
        autoComplete="name"
        value={values.name}
        onChange={(event) => change('name', event.target.value)}
        error={errors.name}
      />
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        spellCheck={false}
        value={values.email}
        onChange={(event) => change('email', event.target.value)}
        error={errors.email}
      />
      <SelectField
        label="What’s it about?"
        name="topic"
        value={values.topic}
        onChange={(event) => change('topic', event.target.value)}
        error={errors.topic}
        wrapperClassName={showOrderNumber ? undefined : 'sm:col-span-2'}
      >
        <option value="">Choose a topic</option>
        {CONTACT_TOPICS.map((topic: (typeof CONTACT_TOPICS)[number]) => (
          <option key={topic.id} value={topic.id}>
            {topic.label}
          </option>
        ))}
      </SelectField>
      {showOrderNumber && (
        <TextField
          label="Order number"
          name="orderNumber"
          optional
          placeholder="HV-7K3M9Q"
          autoCapitalize="characters"
          spellCheck={false}
          value={values.orderNumber}
          onChange={(event) => change('orderNumber', event.target.value)}
          error={errors.orderNumber}
        />
      )}
      <TextAreaField
        label="Message"
        name="message"
        rows={6}
        maxLength={MESSAGE_LIMIT}
        value={values.message}
        onChange={(event) => change('message', event.target.value)}
        error={errors.message}
        hint={`${values.message.length.toLocaleString('en-US')} / ${MESSAGE_LIMIT.toLocaleString('en-US')} characters`}
        wrapperClassName="sm:col-span-2"
      />
      {alert && (
        <p
          role="alert"
          className="flex items-start gap-3 rounded-2xl bg-danger-soft p-4 text-sm font-medium text-danger sm:col-span-2"
        >
          <Icon name="alert" className="mt-0.5 size-5 shrink-0" /> {alert}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4 sm:col-span-2">
        <p className="text-[13px] text-ink-subtle">We only use your details to reply to you.</p>
        <button
          type="submit"
          aria-disabled={status.kind === 'sending' || undefined}
          className={buttonClass('primary', 'lg', 'w-full sm:w-auto')}
        >
          {status.kind === 'sending' ? 'Sending…' : 'Send message'}
          <Icon name="arrowRight" className="size-4" />
        </button>
      </div>
    </form>
  );
}
