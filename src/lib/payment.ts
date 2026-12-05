/**
 * Card handling for the demo checkout. Card numbers never leave the browser: a valid
 * test card is swapped for a token (like a payment provider's SDK would do) and only
 * the token, brand and last four digits are sent to the API.
 */

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';

export const CARD_BRAND_LABELS: Record<CardBrand, string> = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  discover: 'Discover',
  unknown: 'Card',
};

/** The cards this demo accepts, mirroring a payment provider's test mode. */
export const TEST_CARDS = [
  { number: '4242 4242 4242 4242', token: 'tok_visa', label: 'Visa: approved' },
  { number: '5555 5555 5555 4444', token: 'tok_mastercard', label: 'Mastercard: approved' },
  { number: '3782 822463 10005', token: 'tok_amex', label: 'Amex: approved' },
  { number: '4000 0000 0000 0002', token: 'tok_chargeDeclined', label: 'Visa: declined' },
] as const;

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function detectBrand(number: string): CardBrand {
  const digits = digitsOnly(number);
  if (/^4/.test(digits)) return 'visa';
  if (/^(5[1-5]|2(2[2-9]|[3-6]\d|7[01]|720))/.test(digits)) return 'mastercard';
  if (/^3[47]/.test(digits)) return 'amex';
  if (/^(6011|65|64[4-9])/.test(digits)) return 'discover';
  return 'unknown';
}

/** Groups digits as they're typed: 4-4-4-4, or 4-6-5 for Amex. */
export function formatCardNumber(value: string): string {
  const digits = digitsOnly(value);
  if (detectBrand(digits) === 'amex') {
    const amex = digits.slice(0, 15);
    return [amex.slice(0, 4), amex.slice(4, 10), amex.slice(10)].filter(Boolean).join(' ');
  }
  return (digits.slice(0, 16).match(/.{1,4}/g) ?? []).join(' ');
}

/** "1228" -> "12 / 28", tolerant of what's typed. */
export function formatExpiry(value: string): string {
  const digits = digitsOnly(value).slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
}

/** The Luhn checksum every real card number satisfies. */
export function passesLuhn(number: string): boolean {
  const digits = digitsOnly(number);
  if (digits.length < 12) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i += 1) {
    let digit = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

export interface CardInput {
  number: string;
  name: string;
  expiry: string;
  cvc: string;
}

export function validateCard(card: CardInput, now = new Date()): Record<string, string> {
  const errors: Record<string, string> = {};
  const digits = digitsOnly(card.number);
  const brand = detectBrand(digits);
  const expectedLength = brand === 'amex' ? 15 : 16;

  if (!digits) errors.number = 'Enter your card number.';
  else if (digits.length !== expectedLength || !passesLuhn(digits)) {
    errors.number = 'That card number doesn’t look right.';
  } else if (!TEST_CARDS.some((test) => digitsOnly(test.number) === digits)) {
    errors.number = 'This demo store only accepts the test cards listed below.';
  }

  if (!card.name.trim()) errors.name = 'Enter the name on the card.';

  const [month, year] = [digitsOnly(card.expiry).slice(0, 2), digitsOnly(card.expiry).slice(2, 4)];
  if (month.length < 2 || year.length < 2) errors.expiry = 'Enter the expiry date as MM / YY.';
  else {
    const monthNumber = Number(month);
    const endOfMonth = new Date(2000 + Number(year), monthNumber, 1);
    if (monthNumber < 1 || monthNumber > 12) errors.expiry = 'Enter a month from 01 to 12.';
    else if (endOfMonth <= now) errors.expiry = 'This card has expired.';
  }

  const cvcLength = brand === 'amex' ? 4 : 3;
  if (digitsOnly(card.cvc).length !== cvcLength) {
    errors.cvc = `Enter the ${cvcLength}-digit security code.`;
  }
  return errors;
}

export interface PaymentToken {
  token: string;
  brand: CardBrand;
  last4: string;
}

/** Swaps a validated test card for its token. Returns null for anything else. */
export function tokenizeTestCard(number: string): PaymentToken | null {
  const digits = digitsOnly(number);
  const match = TEST_CARDS.find((test) => digitsOnly(test.number) === digits);
  if (!match) return null;
  return { token: match.token, brand: detectBrand(digits), last4: digits.slice(-4) };
}
