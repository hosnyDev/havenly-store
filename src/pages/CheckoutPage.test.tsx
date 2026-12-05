import { screen, waitFor, within } from '@testing-library/react';
import type { UserEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { CART_STORAGE_KEY } from '../state/persistence';
import { mockOrdersApi } from '../test/orderApi';
import { renderRoute } from '../test/renderRoute';
import { seedStarterKit } from '../test/seed';

async function openCheckout() {
  const result = renderRoute('/checkout');
  await screen.findByRole('heading', { level: 1, name: 'Checkout' });
  return result;
}

async function fillDetails(user: UserEvent) {
  await user.type(screen.getByLabelText('Email'), 'ada@example.com');
  await user.type(screen.getByLabelText('First name'), 'Ada');
  await user.type(screen.getByLabelText('Last name'), 'Lovelace');
  await user.type(screen.getByLabelText('Street address'), '12 Analytical Ave');
  await user.type(screen.getByLabelText('City'), 'Portland');
  await user.selectOptions(screen.getByLabelText('State'), 'OR');
  await user.type(screen.getByLabelText('ZIP code'), '97209');
  await user.click(screen.getByRole('button', { name: /continue to delivery/i }));
}

beforeEach(() => {
  seedStarterKit();
});

describe('checkout', () => {
  it('places an order and shows the confirmation', async () => {
    const { requests } = mockOrdersApi();
    const { user } = await openCheckout();

    await fillDetails(user);
    await user.click(await screen.findByRole('radio', { name: /express shipping/i }));
    // The summary follows the chosen shipping method: $209.87 + $14.99.
    expect(screen.getByRole('complementary', { name: 'Order summary' })).toHaveTextContent(
      '$224.86',
    );
    await user.click(screen.getByRole('button', { name: /continue to payment/i }));

    await user.click(screen.getByRole('button', { name: /visa: approved/i }));
    expect(screen.getByLabelText('Name on card')).toHaveValue('Ada Lovelace');
    await user.click(screen.getByRole('button', { name: 'Pay $224.86' }));

    expect(await screen.findByRole('heading', { name: 'Thank you, Ada!' })).toBeVisible();
    expect(screen.getByText('HV-TEST42')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Cart, 0 items' })).toBeVisible();

    // The API got a token and the total the shopper saw, never the card number.
    const [request] = requests;
    expect(request.expectedTotalCents).toBe(22486);
    expect(request.shippingMethodId).toBe('express');
    expect(request.payment).toEqual({ token: 'tok_visa', brand: 'visa', last4: '4242' });
    expect(JSON.stringify(request)).not.toContain('4242424242424242');
  });

  it('lets the shopper track the order from the confirmation', async () => {
    mockOrdersApi();
    const { user } = await openCheckout();
    await fillDetails(user);
    await user.click(await screen.findByRole('button', { name: /continue to payment/i }));
    await user.click(screen.getByRole('button', { name: /mastercard: approved/i }));
    await user.click(screen.getByRole('button', { name: /^pay/i }));

    await user.click(await screen.findByRole('link', { name: /track this order/i }));
    const result = await screen.findByRole('region', { name: 'Order HV-TEST42' });
    expect(within(result).getByText('Mastercard ending in 4444')).toBeVisible();
    expect(within(result).getByText('$209.87')).toBeVisible();
  });

  it('flags missing details and moves focus to the first one', async () => {
    mockOrdersApi();
    const { user } = await openCheckout();
    await user.click(screen.getByRole('button', { name: /continue to delivery/i }));

    const email = screen.getByLabelText('Email');
    expect(email).toHaveAttribute('aria-invalid', 'true');
    expect(email).toHaveAccessibleDescription('Enter your email address.');
    await waitFor(() => expect(email).toHaveFocus());

    // The error clears as soon as the field is fixed.
    await user.type(email, 'ada@example.com');
    expect(email).not.toHaveAttribute('aria-invalid');
  });

  it('keeps the shopper on the payment step when the card is declined', async () => {
    mockOrdersApi();
    const { user } = await openCheckout();
    await fillDetails(user);
    await user.click(await screen.findByRole('button', { name: /continue to payment/i }));
    await user.click(screen.getByRole('button', { name: /visa: declined/i }));
    await user.click(screen.getByRole('button', { name: /^pay/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Your card was declined. Try another card. You haven’t been charged.',
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Checkout' })).toBeVisible();
    expect(window.localStorage.getItem(CART_STORAGE_KEY)).toContain('wyze-cam-v4');
  });

  it('sends the shopper back to their details when the API rejects them', async () => {
    mockOrdersApi({
      override: (url: string, init?: RequestInit) =>
        url.endsWith('/api/orders') && init?.method === 'POST'
          ? Response.json(
              {
                error: 'invalid_order',
                message: 'Some details need another look.',
                fields: { city: 'Enter your city.' },
              },
              { status: 422 },
            )
          : undefined,
    });
    const { user } = await openCheckout();
    await fillDetails(user);
    await user.click(await screen.findByRole('button', { name: /continue to payment/i }));
    await user.click(screen.getByRole('button', { name: /visa: approved/i }));
    await user.click(screen.getByRole('button', { name: /^pay/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Some details need another look.');
    expect(screen.getByLabelText('City')).toHaveAccessibleDescription('Enter your city.');
  });

  it('remembers the details after a refresh, but not the card', async () => {
    mockOrdersApi();
    const { user, view } = await openCheckout();
    await fillDetails(user);
    await user.click(await screen.findByRole('button', { name: /continue to payment/i }));
    await user.type(screen.getByLabelText('Card number'), '4242424242424242');

    view.unmount();
    await openCheckout();
    expect(screen.getByRole('region', { name: /contact and shipping/i })).toHaveTextContent(
      'ada@example.com',
    );
    expect(screen.getByLabelText('Card number')).toHaveValue('');
  });

  it('shows an empty state when there is nothing to check out', async () => {
    window.localStorage.clear();
    mockOrdersApi();
    await openCheckout();
    expect(screen.getByText('Your cart is empty')).toBeVisible();
  });
});
