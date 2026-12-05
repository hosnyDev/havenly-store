import { describe, expect, it } from 'vitest';
import {
  detectBrand,
  formatCardNumber,
  formatExpiry,
  passesLuhn,
  tokenizeTestCard,
  validateCard,
} from './payment';

const now = new Date('2026-12-05T12:00:00Z');
const valid = {
  number: '4242 4242 4242 4242',
  name: 'Ada Lovelace',
  expiry: '12 / 28',
  cvc: '123',
};

describe('card helpers', () => {
  it('detects brands and formats numbers as they are typed', () => {
    expect(detectBrand('4242')).toBe('visa');
    expect(detectBrand('5555')).toBe('mastercard');
    expect(detectBrand('3782')).toBe('amex');
    expect(formatCardNumber('4242424242424242999')).toBe('4242 4242 4242 4242');
    expect(formatCardNumber('378282246310005')).toBe('3782 822463 10005');
    expect(formatExpiry('1228')).toBe('12 / 28');
    expect(formatExpiry('1')).toBe('1');
  });

  it('checks the Luhn checksum', () => {
    expect(passesLuhn('4242424242424242')).toBe(true);
    expect(passesLuhn('4242424242424241')).toBe(false);
  });

  it('accepts the test cards and nothing else', () => {
    expect(validateCard(valid, now)).toEqual({});
    expect(validateCard({ ...valid, number: '4242 4242 4242 4241' }, now).number).toMatch(
      /doesn’t look right/,
    );
    // A Luhn-valid number that isn't a test card.
    expect(validateCard({ ...valid, number: '4111 1111 1111 1111' }, now).number).toMatch(
      /test cards/,
    );
  });

  it('validates expiry and security code', () => {
    expect(validateCard({ ...valid, expiry: '11 / 26' }, now).expiry).toMatch(/expired/);
    expect(validateCard({ ...valid, expiry: '12 / 26' }, now).expiry).toBeUndefined();
    expect(validateCard({ ...valid, expiry: '13 / 30' }, now).expiry).toMatch(/01 to 12/);
    expect(validateCard({ ...valid, cvc: '12' }, now).cvc).toMatch(/3-digit/);
    expect(validateCard({ ...valid, number: '3782 822463 10005', cvc: '123' }, now).cvc).toMatch(
      /4-digit/,
    );
  });

  it('turns a test card into a token without keeping the number', () => {
    expect(tokenizeTestCard('4242424242424242')).toEqual({
      token: 'tok_visa',
      brand: 'visa',
      last4: '4242',
    });
    expect(tokenizeTestCard('4000 0000 0000 0002')?.token).toBe('tok_chargeDeclined');
    expect(tokenizeTestCard('4111111111111111')).toBeNull();
  });
});
