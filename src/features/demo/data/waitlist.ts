import { CUSTOMERS, SERVICES, STAFF } from './practice';

const patient = (index: number) => CUSTOMERS[index]!.id;
const service = (name: string) => SERVICES.find((s) => s.name === name)!.id;

/** Patients hoping for an earlier appointment, so cancelled slots have someone to offer. */
export const WAITLIST = [
  {
    customerId: patient(10),
    serviceId: service('Check-up'),
    staffId: null,
    partOfDay: 'any' as const,
    note: 'Can come at short notice',
    daysAgo: 12,
  },
  {
    customerId: patient(15),
    serviceId: service('Check-up'),
    staffId: STAFF[0]!.id,
    partOfDay: 'morning' as const,
    note: '',
    daysAgo: 6,
  },
  {
    customerId: patient(21),
    serviceId: service('Filling'),
    staffId: null,
    partOfDay: 'afternoon' as const,
    note: 'Works nearby, lunchtimes best',
    daysAgo: 3,
  },
  {
    customerId: patient(26),
    serviceId: service('Scale and polish'),
    staffId: STAFF[2]!.id,
    partOfDay: 'any' as const,
    note: '',
    daysAgo: 1,
  },
];
