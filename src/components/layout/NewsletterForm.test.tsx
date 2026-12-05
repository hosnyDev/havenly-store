import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mockApi } from '../../test/fixtures';
import { NewsletterForm } from './NewsletterForm';

const LABEL = 'Security tips and early deals, once a month';

describe('newsletter sign-up', () => {
  it('signs the address up through the API', async () => {
    const fetchMock = mockApi((url: string) =>
      url.endsWith('/api/newsletter') ? Response.json({ ok: true }, { status: 201 }) : undefined,
    );
    const user = userEvent.setup();
    render(<NewsletterForm />);
    await user.type(screen.getByLabelText(LABEL), ' ada@example.com ');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));

    expect(await screen.findByRole('status')).toHaveTextContent('You’re on the list');
    const [, init] = fetchMock.mock.calls[0];
    expect(JSON.parse(String(init?.body))).toEqual({ email: 'ada@example.com' });
  });

  it('checks the address before sending it', async () => {
    const fetchMock = mockApi();
    const user = userEvent.setup();
    render(<NewsletterForm />);
    await user.type(screen.getByLabelText(LABEL), 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.');
    expect(screen.getByLabelText(LABEL)).toHaveAttribute('aria-invalid', 'true');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('says so when the API is unreachable', async () => {
    mockApi((url: string) =>
      url.endsWith('/api/newsletter') ? Response.json({}, { status: 503 }) : undefined,
    );
    const user = userEvent.setup();
    render(<NewsletterForm />);
    await user.type(screen.getByLabelText(LABEL), 'ada@example.com');
    await user.click(screen.getByRole('button', { name: 'Subscribe' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('couldn’t sign you up');
  });
});
