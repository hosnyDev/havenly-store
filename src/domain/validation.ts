/**
 * Form rules shared by the browser (instant feedback) and the API (the real check).
 * Every validator returns field → message, empty when valid.
 */
export type FieldErrors = Record<string, string>;

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;
export const ORDER_NUMBER_PATTERN = /^HV-[A-Z0-9]{6}$/;

export const US_STATES = [
  ['AL', 'Alabama'],
  ['AK', 'Alaska'],
  ['AZ', 'Arizona'],
  ['AR', 'Arkansas'],
  ['CA', 'California'],
  ['CO', 'Colorado'],
  ['CT', 'Connecticut'],
  ['DE', 'Delaware'],
  ['DC', 'District of Columbia'],
  ['FL', 'Florida'],
  ['GA', 'Georgia'],
  ['HI', 'Hawaii'],
  ['ID', 'Idaho'],
  ['IL', 'Illinois'],
  ['IN', 'Indiana'],
  ['IA', 'Iowa'],
  ['KS', 'Kansas'],
  ['KY', 'Kentucky'],
  ['LA', 'Louisiana'],
  ['ME', 'Maine'],
  ['MD', 'Maryland'],
  ['MA', 'Massachusetts'],
  ['MI', 'Michigan'],
  ['MN', 'Minnesota'],
  ['MS', 'Mississippi'],
  ['MO', 'Missouri'],
  ['MT', 'Montana'],
  ['NE', 'Nebraska'],
  ['NV', 'Nevada'],
  ['NH', 'New Hampshire'],
  ['NJ', 'New Jersey'],
  ['NM', 'New Mexico'],
  ['NY', 'New York'],
  ['NC', 'North Carolina'],
  ['ND', 'North Dakota'],
  ['OH', 'Ohio'],
  ['OK', 'Oklahoma'],
  ['OR', 'Oregon'],
  ['PA', 'Pennsylvania'],
  ['RI', 'Rhode Island'],
  ['SC', 'South Carolina'],
  ['SD', 'South Dakota'],
  ['TN', 'Tennessee'],
  ['TX', 'Texas'],
  ['UT', 'Utah'],
  ['VT', 'Vermont'],
  ['VA', 'Virginia'],
  ['WA', 'Washington'],
  ['WV', 'West Virginia'],
  ['WI', 'Wisconsin'],
  ['WY', 'Wyoming'],
] as const;

const STATE_CODES = new Set<string>(US_STATES.map(([code]) => code));

export interface ContactDetails {
  email: string;
  phone?: string;
}

export interface Address {
  firstName: string;
  lastName: string;
  address1: string;
  address2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: 'US';
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function required(errors: FieldErrors, field: string, value: unknown, label: string, max = 80) {
  const trimmed = text(value);
  if (!trimmed) errors[field] = `Enter your ${label}.`;
  else if (trimmed.length > max) errors[field] = `Keep your ${label} under ${max} characters.`;
}

export function isEmail(value: unknown): boolean {
  const trimmed = text(value);
  return trimmed.length <= 254 && EMAIL_PATTERN.test(trimmed);
}

export function validateContactDetails(input: Partial<ContactDetails>): FieldErrors {
  const errors: FieldErrors = {};
  if (!text(input.email)) errors.email = 'Enter your email address.';
  else if (!isEmail(input.email)) errors.email = 'Enter an email address like name@example.com.';
  const phone = text(input.phone);
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10 && !(digits.length === 11 && digits.startsWith('1'))) {
      errors.phone = 'Enter a 10-digit US phone number, or leave it empty.';
    }
  }
  return errors;
}

export function validateAddress(input: Partial<Address>): FieldErrors {
  const errors: FieldErrors = {};
  required(errors, 'firstName', input.firstName, 'first name', 50);
  required(errors, 'lastName', input.lastName, 'last name', 50);
  required(errors, 'address1', input.address1, 'street address', 100);
  if (text(input.address2).length > 100) errors.address2 = 'Keep this under 100 characters.';
  required(errors, 'city', input.city, 'city', 60);
  if (!STATE_CODES.has(text(input.state))) errors.state = 'Choose your state.';
  if (!text(input.postalCode)) errors.postalCode = 'Enter your ZIP code.';
  else if (!ZIP_PATTERN.test(text(input.postalCode)))
    errors.postalCode = 'Enter a 5-digit ZIP code.';
  if (input.country !== undefined && input.country !== 'US')
    errors.country = 'We only ship within the US.';
  return errors;
}

export const CONTACT_TOPICS = [
  { id: 'order', label: 'Help with an order' },
  { id: 'product', label: 'Product question' },
  { id: 'returns', label: 'Returns and warranty' },
  { id: 'partnerships', label: 'Partnerships and press' },
  { id: 'other', label: 'Something else' },
] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number]['id'];

export interface ContactMessage {
  name: string;
  email: string;
  topic: ContactTopic;
  orderNumber?: string;
  message: string;
}

export function validateContactMessage(
  input: Partial<Record<keyof ContactMessage, unknown>>,
): FieldErrors {
  const errors: FieldErrors = {};
  required(errors, 'name', input.name, 'name', 80);
  if (!text(input.email)) errors.email = 'Enter your email address.';
  else if (!isEmail(input.email)) errors.email = 'Enter an email address like name@example.com.';
  if (!CONTACT_TOPICS.some((topic) => topic.id === input.topic)) errors.topic = 'Choose a topic.';
  const orderNumber = text(input.orderNumber).toUpperCase();
  if (orderNumber && !ORDER_NUMBER_PATTERN.test(orderNumber)) {
    errors.orderNumber = 'Order numbers look like HV-7K3M9Q.';
  }
  const message = text(input.message);
  if (message.length < 10) errors.message = 'Tell us a little more (at least 10 characters).';
  else if (message.length > 2000) errors.message = 'Keep your message under 2,000 characters.';
  return errors;
}
