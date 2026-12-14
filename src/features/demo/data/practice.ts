import type { WeeklyHours } from '@/shared/lib/db/schema/columns';

// Fixed ids keep the demo stable across nightly resets and make links shareable.
export const DEMO_WORKSPACE_ID = '00000000-0000-4000-8000-000000000001';
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const weekdays = (opens: string, closes: string, days: (keyof WeeklyHours)[]): WeeklyHours =>
  Object.fromEntries(days.map((day) => [day, [{ opens, closes }]]));

export const PRACTICE = {
  id: DEMO_WORKSPACE_ID,
  name: 'Riverside Dental Practice',
  slug: 'riverside-dental',
  timezone: 'Europe/London',
  // Ofcom's drama range and example.com: realistic, but nobody real is reached.
  addressLine1: '14 Riverside Walk',
  town: 'Bristol',
  postcode: 'BS1 5DB',
  phone: '+441174960123',
  email: 'hello@riverside-dental.example.com',
  // England's NHS charges from April 2025, as a practice would enter them.
  nhsCharges: { band1: 2740, band2: 7530, band3: 32670, urgent: 2740 },
  openingHours: {
    ...weekdays('08:30', '17:30', ['mon', 'tue', 'wed', 'thu', 'fri']),
    sat: [{ opens: '09:00', closes: '13:00' }],
  } satisfies WeeklyHours,
};

// Clinician colours are the first three slots of a palette validated for colour-blind readers.
export const STAFF = [
  {
    id: id(101),
    name: 'Dr Hughes',
    colour: '#257de0',
    role: 'dentist' as const,
    gdcNumber: '81234',
    workingHours: weekdays('08:30', '17:30', ['mon', 'tue', 'wed', 'thu', 'fri']),
  },
  {
    id: id(102),
    name: 'Dr Patel',
    colour: '#f47230',
    role: 'dentist' as const,
    gdcNumber: '79456',
    workingHours: {
      ...weekdays('09:00', '17:30', ['tue', 'wed', 'thu', 'fri']),
      sat: [{ opens: '09:00', closes: '13:00' }],
    },
  },
  {
    id: id(103),
    name: 'Hygienist Chloe',
    role: 'hygienist' as const,
    gdcNumber: '254871',
    colour: '#00b894',
    workingHours: weekdays('08:30', '16:00', ['mon', 'tue', 'wed', 'thu']),
  },
];

/** Portraits under public/images/team, uploaded for the demo clinicians as an owner would. */
export const STAFF_PHOTO_FILES = [
  { staffId: id(101), file: 'hughes.webp' },
  { staffId: id(102), file: 'patel.webp' },
  { staffId: id(103), file: 'chloe.webp' },
];

export const SERVICES = [
  { id: id(201), name: 'Check-up', durationMin: 30, bufferMin: 0, pricePence: 4500 },
  { id: id(202), name: 'Scale and polish', durationMin: 45, bufferMin: 15, pricePence: 7500 },
  { id: id(203), name: 'Filling', durationMin: 45, bufferMin: 15, pricePence: 12000 },
  { id: id(204), name: 'Emergency appointment', durationMin: 30, bufferMin: 0, pricePence: 8500 },
  { id: id(205), name: 'Root canal treatment', durationMin: 90, bufferMin: 15, pricePence: 49500 },
  { id: id(206), name: 'Whitening consultation', durationMin: 30, bufferMin: 0, pricePence: 4000 },
];

/** Which services each person offers: the hygienist does cleans and check-ups only. */
export const SERVICES_BY_STAFF: Record<string, string[]> = {
  [id(101)]: [id(201), id(203), id(204), id(205), id(206)],
  [id(102)]: [id(201), id(203), id(204), id(205), id(206)],
  [id(103)]: [id(201), id(202)],
};

const NAMES = [
  'Sarah Mitchell',
  'James Okafor',
  'Emily Clarke',
  'Mohammed Rahman',
  'Charlotte Evans',
  'Daniel Price',
  'Aisha Begum',
  'Oliver Bennett',
  'Sophie Turner',
  'Liam Doherty',
  'Grace Williams',
  'Harry Patterson',
  'Priya Sharma',
  'Thomas Wright',
  'Megan Hughes',
  'Ella Robinson',
  'Noah Campbell',
  'Fatima Hussain',
  'George Thompson',
  'Isla Morgan',
  'Arjun Patel',
  'Lucy Walker',
  'Ethan Davies',
  'Zara Ahmed',
  'Jack Murphy',
  'Hannah Lewis',
  'Samuel Adeyemi',
  'Chloe Roberts',
  'William Hall',
  'Amelia Green',
  'Kwame Mensah',
  'Ruby Edwards',
  'Oscar Phillips',
  'Maya Kaur',
  'Freddie Cooper',
  'Niamh Kelly',
  'Ibrahim Ali',
  'Poppy Ward',
  'Rhys Jenkins',
  'Evie Scott',
];

// 07700 900xxx numbers are reserved by Ofcom for drama, so they reach nobody.
// The first 25 patients registered long ago; the rest joined over the last three months,
// so "new patients" on the dashboard is a real figure.
export const CUSTOMERS = NAMES.map((name, i) => ({
  id: id(301 + i),
  name,
  joinedDaysAgo: i < 25 ? 400 + i * 7 : (40 - i) * 6 + 1,
  // A few long-standing patients who haven't been in for months: the recall list.
  lapsed: i < 25 && i % 6 === 3,
  // Two who failed to attend their last appointment and haven't rebooked: the FTA call list.
  missedLast: i === 12 || i === 30,
  phone: `+447700900${String(101 + i).padStart(3, '0')}`,
  email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
}));
