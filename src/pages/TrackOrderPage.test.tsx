import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderRoute } from '../test/renderRoute';
import { mockOrdersApi } from '../test/orderApi';

describe('order tracking', () => {
  it('sends shoppers without a stored confirmation to the lookup form', async () => {
    mockOrdersApi();
    renderRoute('/orders/HV-ABCDEF');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Track your order' }),
    ).toBeVisible();
    expect(screen.getByLabelText('Order number')).toHaveValue('HV-ABCDEF');
  });

  it('validates the lookup before asking the API', async () => {
    const { fetchMock } = mockOrdersApi();
    const { user } = renderRoute('/track');
    await screen.findByRole('heading', { level: 1, name: 'Track your order' });
    await user.type(screen.getByLabelText('Order number'), '12');
    await user.click(screen.getByRole('button', { name: /find my order/i }));

    expect(screen.getByLabelText('Order number')).toHaveAccessibleDescription(
      'Order numbers look like HV-7K3M9Q.',
    );
    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription(
      'Enter the email you used at checkout.',
    );
    expect(fetchMock).not.toHaveBeenCalledWith(expect.stringContaining('/api/orders'), undefined);
  });

  it('gives the same friendly answer when nothing matches', async () => {
    mockOrdersApi();
    const { user } = renderRoute('/track');
    await screen.findByRole('heading', { level: 1, name: 'Track your order' });
    // Lowercase and without the prefix still works.
    await user.type(screen.getByLabelText('Order number'), 'abc234');
    await user.type(screen.getByLabelText('Email'), 'someone@example.com');
    await user.click(screen.getByRole('button', { name: /find my order/i }));

    expect(await screen.findByText(/couldn’t find an order with that number/i)).toBeVisible();
    expect(screen.getByLabelText('Order number')).toHaveValue('HV-ABC234');
  });
});
