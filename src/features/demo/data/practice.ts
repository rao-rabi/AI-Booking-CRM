import type { WeeklyHours } from '@/shared/lib/db/schema/columns';

// Fixed ids keep the demo stable across nightly resets and make links shareable.
export const DEMO_WORKSPACE_ID = '00000000-0000-4000-8000-000000000001';
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const weekdays = (opens: string, closes: string, days: (keyof WeeklyHours)[]): WeeklyHours =>
  Object.fromEntries(days.map((day) => [day, [{ opens, closes }]]));

export const PRACTICE = {
  id: DEMO_WORKSPACE_ID,
  name: 'Riverside Dental Practice',
  timezone: 'Europe/London',
  openingHours: {
    ...weekdays('08:30', '17:30', ['mon', 'tue', 'wed', 'thu', 'fri']),
    sat: [{ opens: '09:00', closes: '13:00' }],
  } satisfies WeeklyHours,
};

export const STAFF = [
  {
    id: id(101),
    name: 'Dr Hughes',
    colour: '#0e7490',
    workingHours: weekdays('08:30', '17:30', ['mon', 'tue', 'wed', 'thu', 'fri']),
  },
  {
    id: id(102),
    name: 'Dr Patel',
    colour: '#c2410c',
    workingHours: {
      ...weekdays('09:00', '17:30', ['tue', 'wed', 'thu', 'fri']),
      sat: [{ opens: '09:00', closes: '13:00' }],
    },
  },
  {
    id: id(103),
    name: 'Hygienist Chloe',
    colour: '#be185d',
    workingHours: weekdays('08:30', '16:00', ['mon', 'tue', 'wed', 'thu']),
  },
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
];

// 07700 900xxx numbers are reserved by Ofcom for drama, so they reach nobody.
export const CUSTOMERS = NAMES.map((name, i) => ({
  id: id(301 + i),
  name,
  phone: `+447700900${String(101 + i).padStart(3, '0')}`,
  email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
}));
