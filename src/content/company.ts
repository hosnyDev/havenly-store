/**
 * Havenly is a fictional company. Every detail below is made up for the demo: the
 * phone number is in the 555-01xx range reserved for fiction and the emails use the
 * reserved .example domain.
 */
export const company = {
  name: 'Havenly',
  legalName: 'Havenly Home Security, Inc.',
  tagline: 'Peace of mind, installed in minutes.',
  founded: 2019,
  phone: { display: '(503) 555-0142', href: 'tel:+15035550142' },
  emails: {
    support: 'support@havenly.example',
    press: 'press@havenly.example',
    partners: 'partners@havenly.example',
    careers: 'careers@havenly.example',
  },
  address: {
    line1: '88 Lantern Way, Suite 300',
    city: 'Portland',
    region: 'OR',
    postalCode: '97209',
  },
  hours: [
    { days: 'Monday to Friday', time: '7am – 7pm PT' },
    { days: 'Saturday and Sunday', time: '9am – 5pm PT' },
  ],
  replyTime: 'We reply within one business day.',
} as const;

export const perks = [
  { icon: 'truck', title: 'Free fast shipping', body: 'On every order, no minimum.' },
  { icon: 'returns', title: '30-day returns', body: 'Not in love? Full refund.' },
  { icon: 'tag', title: 'No contracts', body: 'Plans are monthly. Cancel anytime.' },
  { icon: 'headset', title: 'Real humans, 7 days', body: 'Setup help from our Portland team.' },
] as const;
