import { randomInt } from 'node:crypto';
import { isEmail, validateContactMessage } from '../src/domain/validation.ts';
import { HttpError } from './lib/http.js';

/** Validates a contact form submission and returns the message to store. */
export function buildContactMessage(body, { now = new Date() } = {}) {
  const input = typeof body === 'object' && body !== null ? body : {};
  const fields = validateContactMessage(input);
  if (Object.keys(fields).length > 0) {
    throw new HttpError(422, 'invalid_message', 'Some details need another look.', { fields });
  }
  const orderNumber =
    typeof input.orderNumber === 'string' ? input.orderNumber.trim().toUpperCase() : '';
  return {
    ticketId: `T-${String(randomInt(100000, 1000000))}`,
    receivedAt: now.toISOString(),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    topic: input.topic,
    ...(orderNumber ? { orderNumber } : {}),
    message: input.message.trim(),
  };
}

export function parseNewsletterEmail(body) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!isEmail(email)) {
    throw new HttpError(422, 'invalid_email', 'Enter a valid email address.', {
      fields: { email: 'Enter a valid email address.' },
    });
  }
  return email;
}
