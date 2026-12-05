import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockApi } from '../test/fixtures';
import { renderRoute } from '../test/renderRoute';

beforeEach(() => {
  mockApi();
});

const productNames = () =>
  screen.getAllByRole('article').map((article) => within(article).getByRole('heading').textContent);

describe('shop', () => {
  it('lists every product and filters by category', async () => {
    const { user } = renderRoute('/shop');
    expect(await screen.findByRole('heading', { level: 1, name: 'Shop all' })).toBeVisible();
    expect(productNames()).toHaveLength(8);

    await user.click(screen.getByRole('link', { name: /sensors 2/i }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Sensors' })).toBeVisible();
    expect(productNames()).toEqual(['Wyze Sense Motion Sensor', 'Wyze Sense Hub']);
  });

  it('sorts by price', async () => {
    const { user } = renderRoute('/shop/cameras');
    await screen.findByRole('heading', { level: 1, name: 'Cameras' });
    await user.selectOptions(screen.getByRole('combobox', { name: /sort by/i }), 'price-desc');
    expect(productNames()[0]).toBe('Wyze Battery Cam Pro');
  });

  it('quick-adds the chosen colour and opens the cart', async () => {
    const { user } = renderRoute('/shop/cameras');
    const card = await screen.findByRole('article', { name: 'Wyze Cam v4' });
    await user.click(within(card).getByRole('radio', { name: 'Black' }));
    await user.click(within(card).getByRole('button', { name: 'Add Wyze Cam v4, Black to cart' }));

    const drawer = screen.getByRole('dialog', { name: /your cart/i });
    expect(within(drawer).getByText('Color: Black')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Cart, 1 item' })).toBeInTheDocument();
  });

  it('shows a 404 for unknown categories', async () => {
    renderRoute('/shop/drones');
    expect(await screen.findByRole('heading', { name: /wrong turn/i })).toBeVisible();
  });
});
