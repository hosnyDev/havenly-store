import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockApi } from '../test/fixtures';
import { renderRoute } from '../test/renderRoute';

beforeEach(() => {
  mockApi();
});

describe('home page', () => {
  it('sells the Essentials Kit at the design’s price and adds it in one click', async () => {
    const { user } = renderRoute('/');
    expect(await screen.findByRole('heading', { level: 1, name: /peace of mind/i })).toBeVisible();

    const kit = screen.getByRole('region', { name: 'The Essentials Kit' });
    expect(kit).toHaveTextContent('$209.87');
    expect(kit).toHaveTextContent('You save $50.92');

    await user.click(within(kit).getByRole('button', { name: /add the kit to cart/i }));
    const drawer = screen.getByRole('dialog', { name: /your cart/i });
    expect(drawer).toHaveTextContent('(8 items)');
    expect(screen.getByRole('button', { name: 'Cart, 8 items' })).toBeInTheDocument();
  });
});
