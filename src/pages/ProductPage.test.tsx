import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockApi } from '../test/fixtures';
import { renderRoute } from '../test/renderRoute';

beforeEach(() => {
  mockApi();
});

describe('product page', () => {
  it('adds the chosen colour and quantity to the cart', async () => {
    const { user } = renderRoute('/products/wyze-cam-floodlight-v2');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Wyze Cam Floodlight v2' }),
    ).toBeVisible();

    const product = screen.getByRole('region', { name: 'Wyze Cam Floodlight v2' });
    await user.click(within(product).getByRole('radio', { name: /black/i }));
    expect(
      within(product).getByRole('img', { name: 'Wyze Cam Floodlight v2 in Black' }),
    ).toBeVisible();
    await user.click(
      within(product).getByRole('button', { name: 'Add one Wyze Cam Floodlight v2, Black' }),
    );
    await user.click(within(product).getByRole('button', { name: /add to cart/i }));

    const drawer = screen.getByRole('dialog', { name: /your cart/i });
    expect(
      within(drawer).getByRole('group', { name: 'Quantity of Wyze Cam Floodlight v2, Black' }),
    ).toHaveTextContent('2');
    expect(drawer).toHaveTextContent('$139.96');
  });

  it('explains that the hub comes with sensors instead of selling it', async () => {
    renderRoute('/products/wyze-sense-hub');
    await screen.findByRole('heading', { level: 1, name: 'Wyze Sense Hub' });
    expect(screen.queryByRole('button', { name: /add to cart/i })).toBeNull();
    expect(screen.getByText(/included free with any wyze sense sensor/i)).toBeVisible();
  });

  it('shows a 404 for unknown products', async () => {
    renderRoute('/products/flux-capacitor');
    expect(await screen.findByRole('heading', { name: /wrong turn/i })).toBeVisible();
  });
});
