import type { ContactMessage } from '../domain/validation';
import { requestJson } from './http';

export function sendContactMessage(message: ContactMessage) {
  return requestJson<{ ticketId: string; receivedAt: string }>('/api/contact', {
    method: 'POST',
    body: JSON.stringify(message),
  });
}

export function subscribeToNewsletter(email: string) {
  return requestJson<{ ok: true }>('/api/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}
