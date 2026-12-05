/**
 * About page copy. Havenly is fictional: the people, numbers and milestones below are
 * invented for the demo.
 */

export const stats = [
  { value: '2019', label: 'Founded in Portland, Oregon' },
  { value: '180k+', label: 'Homes protected' },
  { value: '4.8/5', label: 'From 12,400+ reviews' },
  { value: '9 min', label: 'Average setup time' },
] as const;

export const story = [
  'Havenly started in a Portland garage in 2019, a few weeks after our co-founder Maya’s apartment was broken into for the second time in one winter.',
  'The alarm companies she called all wanted the same things: a three-year contract, an installer appointment a month out, and a monthly fee bigger than her phone bill. None of them could tell her what the system would actually cost.',
  'So we built the store we wished existed. Great cameras and sensors at honest prices, a builder that shows the full price as you go, plans you can cancel from your phone, and people who pick up when you call.',
] as const;

export const values = [
  {
    icon: 'tag',
    title: 'Honest prices',
    body: 'No contracts, no activation fees, no surprises. The total you see while you build is the total you pay.',
  },
  {
    icon: 'eyeOff',
    title: 'Privacy by default',
    body: 'We ask only for what an order needs and never sell your data. You don’t even need an account to buy or track an order.',
  },
  {
    icon: 'bolt',
    title: 'Minutes, not appointments',
    body: 'Everything is wireless and pairs in the app. Most of our customers are protected before their coffee gets cold.',
  },
  {
    icon: 'headset',
    title: 'Humans who help',
    body: 'Our support team works out of Portland, seven days a week. No scripts, no phone trees, no hold music marathons.',
  },
] as const;

export const milestones = [
  {
    year: '2019',
    title: 'The garage',
    body: 'Three camera models on a shelf and a hand-built checkout.',
  },
  {
    year: '2020',
    title: 'The builder',
    body: 'Launched the system builder. 10,000 homes by December.',
  },
  {
    year: '2022',
    title: 'A real office',
    body: 'Opened our Portland support center, staffed 7 days a week.',
  },
  {
    year: '2024',
    title: '100,000 homes',
    body: 'Introduced monthly plans with no contracts, ever.',
  },
  {
    year: '2026',
    title: 'Still growing',
    body: '180,000 homes protected, and the same honest prices.',
  },
] as const;

export const team = [
  {
    name: 'Maya Okafor',
    role: 'Co-founder and CEO',
    bio: 'Got tired of alarm-company quotes and decided to fix the whole thing.',
    tone: 'from-accent to-glow',
  },
  {
    name: 'Daniel Reyes',
    role: 'Co-founder and CTO',
    bio: 'Builds the store, the builder and the systems that ship your order today.',
    tone: 'from-[#7c5cff] to-accent',
  },
  {
    name: 'Hannah Weiss',
    role: 'Head of Customer Care',
    bio: 'Leads the Portland team that answers every call and email, seven days a week.',
    tone: 'from-success to-glow',
  },
  {
    name: 'Tomás Alvarez',
    role: 'Hardware Partnerships',
    bio: 'Tests every device in a real home before it earns a spot in the store.',
    tone: 'from-[#ff8a5c] to-[#ffc65c]',
  },
  {
    name: 'Aisha Bello',
    role: 'Lead Product Designer',
    bio: 'Makes sure buying a security system feels as calm as having one.',
    tone: 'from-[#ff5c8a] to-[#7c5cff]',
  },
  {
    name: 'Kenji Watanabe',
    role: 'Operations',
    bio: 'Runs the warehouse that gets orders out the door the same business day.',
    tone: 'from-night-600 to-accent',
  },
] as const;

export const openRoles = [
  { title: 'Senior Frontend Engineer', team: 'Engineering', location: 'Remote (US)' },
  { title: 'Customer Care Specialist', team: 'Customer Care', location: 'Portland, OR' },
  { title: 'Supply Chain Analyst', team: 'Operations', location: 'Portland, OR (hybrid)' },
] as const;

export const benefits = [
  'Health, dental and vision from day one',
  'A free Havenly system for your home',
  'Remote-friendly, with a real office in Portland',
  '20 days off, plus the week between holidays',
] as const;
