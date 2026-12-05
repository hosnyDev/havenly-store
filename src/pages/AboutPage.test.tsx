import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { mockApi } from '../test/fixtures';
import { renderRoute } from '../test/renderRoute';

beforeEach(() => {
  mockApi();
});

describe('about page', () => {
  it('tells the company story and introduces the team', async () => {
    renderRoute('/about');
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Security that feels like home.' }),
    ).toBeVisible();
    const team = screen.getByRole('region', { name: 'The people behind your peace of mind.' });
    expect(within(team).getAllByRole('listitem')).toHaveLength(6);
  });

  it('lists open roles under the #careers anchor the footer links to', async () => {
    const { user } = renderRoute('/');
    await screen.findByRole('heading', { level: 1 });
    await user.click(screen.getByRole('link', { name: 'Careers' }));

    const careers = await screen.findByRole('region', {
      name: 'Help us protect the next million homes.',
    });
    expect(careers).toHaveAttribute('id', 'careers');
    expect(
      within(careers).getByRole('link', { name: /apply for senior frontend engineer/i }),
    ).toHaveAttribute('href', expect.stringMatching(/^mailto:careers@havenly\.example\?subject=/));
  });
});
