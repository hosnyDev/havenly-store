import { screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { mockApi } from '../test/fixtures';
import { renderRoute } from '../test/renderRoute';

async function openContact(path = '/contact') {
  const result = renderRoute(path);
  await screen.findByRole('heading', { level: 1, name: 'We’re here to help.' });
  return { ...result, form: screen.getByRole('form', { name: 'Send us a message' }) };
}

describe('contact page', () => {
  it('sends a message and shows the ticket number', async () => {
    const fetchMock = mockApi((url: string) =>
      url.endsWith('/api/contact')
        ? Response.json(
            { ticketId: 'T-482913', receivedAt: '2026-12-05T10:00:00Z' },
            { status: 201 },
          )
        : undefined,
    );
    const { user, form } = await openContact();
    await user.type(within(form).getByLabelText('Your name'), 'Ada Lovelace');
    await user.type(within(form).getByLabelText('Email'), 'ada@example.com');
    await user.selectOptions(within(form).getByLabelText('What’s it about?'), 'product');
    await user.type(
      within(form).getByLabelText('Message'),
      'Does the Pan v3 work outdoors under a porch?',
    );
    await user.click(within(form).getByRole('button', { name: /send message/i }));

    expect(await screen.findByRole('status')).toHaveTextContent('Your ticket number is T-482913');
    const call = fetchMock.mock.calls.find(([input]) => String(input).endsWith('/api/contact'));
    expect(JSON.parse(String(call?.[1]?.body))).toEqual({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      topic: 'product',
      message: 'Does the Pan v3 work outdoors under a porch?',
    });
  });

  it('points out what is missing before sending', async () => {
    const fetchMock = mockApi();
    const { user, form } = await openContact();
    await user.click(within(form).getByRole('button', { name: /send message/i }));

    const name = within(form).getByLabelText('Your name');
    expect(name).toHaveAccessibleDescription('Enter your name.');
    expect(within(form).getByLabelText('What’s it about?')).toHaveAccessibleDescription(
      'Choose a topic.',
    );
    await waitFor(() => expect(name).toHaveFocus());
    expect(fetchMock).not.toHaveBeenCalledWith('/api/contact', expect.anything());
  });

  it('prefills the topic and order number from the link', async () => {
    mockApi();
    const { form } = await openContact('/contact?topic=order&order=HV-ABC234');
    expect(within(form).getByLabelText('What’s it about?')).toHaveValue('order');
    expect(within(form).getByLabelText(/order number/i)).toHaveValue('HV-ABC234');
  });

  it('answers shipping, returns and warranty questions under #faq', async () => {
    mockApi();
    const { user } = renderRoute('/');
    await screen.findByRole('heading', { level: 1 });
    await user.click(screen.getByRole('link', { name: 'Warranty' }));

    const faq = await screen.findByRole('region', { name: 'Shipping, returns and warranty.' });
    expect(faq).toHaveAttribute('id', 'faq');
    expect(within(faq).getByText('What does the warranty cover?')).toBeVisible();
  });
});
