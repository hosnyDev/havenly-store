export const steps = [
  {
    title: 'Build your system',
    body: 'Pick cameras and sensors room by room, or start from the Essentials Kit and tweak it.',
  },
  {
    title: 'Plug in and pair',
    body: 'No drilling marathons or technicians. Most devices plug in and pair with the app in minutes.',
  },
  {
    title: 'Relax',
    body: 'Get smart alerts for people, packages and pets, and check in on home from anywhere.',
  },
] as const;

/** Plan features shown on the home page, keyed by plan id from the catalog. */
export const planFeatures: Record<string, string[]> = {
  'cam-unlimited': [
    'Every camera in your home',
    'Smart AI alerts: people, packages, vehicles, pets',
    'Unlimited event recording, no cooldowns',
    'Video history in the cloud',
  ],
  'cam-plus': [
    'One camera',
    'Smart AI alerts: people, packages, vehicles, pets',
    'Unlimited event recording, no cooldowns',
  ],
};

export const noPlanFeatures = [
  'Live view and two-way audio',
  'Motion alerts',
  'Local recording to a microSD card',
];

/** Illustrative reviews for the demo store (the names are made up). */
export const testimonials = [
  {
    quote:
      'I set up three cameras and the sensors on a Saturday morning, before my coffee went cold. The app just works.',
    name: 'Jordan M.',
    detail: 'Townhouse, Denver',
  },
  {
    quote:
      'The package camera on the doorbell has already paid for itself. Two deliveries saved this month alone.',
    name: 'Priya S.',
    detail: 'Family home, Austin',
  },
  {
    quote:
      'No contract and a real person answered when I called. That alone made me switch from my old provider.',
    name: 'Marcus T.',
    detail: 'Apartment, Chicago',
  },
] as const;

export const faqs = [
  {
    question: 'Do I need a monitoring plan?',
    answer:
      'No. Every camera works without a plan: you get live view, motion alerts and local recording to a microSD card. A plan adds smart AI alerts, unlimited event recording and cloud video history.',
  },
  {
    question: 'How long does shipping take?',
    answer:
      'Fast Shipping is free on every order and arrives in 3 to 5 business days. Express Shipping arrives in 1 to 2 business days for $14.99.',
  },
  {
    question: 'What if it’s not right for my home?',
    answer:
      'Send it back within 30 days for a full refund, no questions asked. We’ll even email you a prepaid return label.',
  },
  {
    question: 'Why is the Sense Hub in my cart?',
    answer:
      'Sense sensors talk to your Wi-Fi through the hub, so we add one free whenever your cart has a sensor, and take it off again if you remove them.',
  },
  {
    question: 'Is there a warranty?',
    answer:
      'Yes. Every device has a 1-year Havenly warranty. If something stops working, we replace it for free.',
  },
] as const;
