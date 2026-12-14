import { describe, expect, test } from 'vitest';

import type { Diary, Lookups, PatientFile } from '../data/answer';
import { answerQuestion } from './answer-question';
import { matchRevenueQuestion } from './match-revenue-question';

const HOURS = { wed: [{ opens: '09:00', closes: '11:00' }] };
const diary: Diary = {
  timeZone: 'Europe/London',
  openingHours: HOURS,
  staff: [
    { id: 'hughes', name: 'Dr Hughes', workingHours: HOURS },
    { id: 'patel', name: 'Dr Patel', workingHours: HOURS },
  ],
  bookings: [
    {
      staffId: 'hughes',
      customerId: 'p1',
      patientName: 'Sarah Collins',
      serviceName: 'Check-up',
      startsAt: new Date('2026-12-16T09:00:00Z'),
      endsAt: new Date('2026-12-16T10:30:00Z'),
      bufferMin: 0,
      status: 'confirmed',
    },
  ],
  services: [{ id: 'checkup', name: 'Check-up', durationMin: 30, bufferMin: 0 }],
};
const sarah: PatientFile = {
  id: 'p1',
  name: 'Sarah Collins',
  phone: '+447700900123',
  email: null,
  patientType: 'nhs',
  dateOfBirth: '1990-02-01',
  allergies: [{ substance: 'Penicillin', severity: 'severe' }],
  visits: [],
  medical: null,
};

const lookups = (overrides: Partial<Lookups> = {}): Lookups => ({
  today: '2026-12-16',
  timeZone: 'Europe/London',
  now: new Date('2026-12-16T08:00:00Z'),
  diary: async () => diary,
  findPatients: async () => [{ id: 'p1', name: 'Sarah Collins', phone: null }],
  patient: async () => sarah,
  patientList: async () => ({ total: 0, rows: [] }),
  count: async () => 0,
  revenuePence: async () => 0,
  waitlist: async () => ({ waiting: 0, gaps: [] }),
  ...overrides,
});

describe('answerQuestion', () => {
  test('lists free times only where the diary is clear', async () => {
    const answer = await answerQuestion(
      { kind: 'free_slots', service: 'checkup', clinician: null, day: 'today', part: 'any' },
      lookups(),
    );
    const times = answer.kind === 'rows' ? answer.rows.map((r) => r.primary) : [];
    // Dr Hughes is booked 09:00-10:30, so only 10:30 is free for him.
    expect(
      answer.kind === 'rows' && answer.rows.filter((r) => r.secondary === 'Dr Hughes'),
    ).toEqual([expect.objectContaining({ primary: 'Wed 16 Dec · 10:30' })]);
    expect(times).toContain('Wed 16 Dec · 09:00');
  });

  test('asks which patient when several match', async () => {
    const answer = await answerQuestion(
      { kind: 'patient', name: 'Sar', focus: 'summary' },
      lookups({
        findPatients: async () => [
          { id: 'p1', name: 'Sarah Collins', phone: null },
          { id: 'p2', name: 'Sara Jones', phone: null },
        ],
      }),
    );
    expect(answer).toMatchObject({ kind: 'rows', title: expect.stringContaining('Which one?') });
  });

  test('tells reception that medical history is for the clinical team', async () => {
    const answer = await answerQuestion(
      { kind: 'patient', name: null, focus: 'medical' },
      lookups(),
      'p1',
    );
    expect(answer).toMatchObject({
      kind: 'patient',
      alerts: ['Penicillin (severe)'],
      note: 'Only the clinical team can see medical history.',
    });
  });

  test('answers the reported earnings question using month-to-date practice revenue', async () => {
    const question = matchRevenueQuestion('how much we have earned till now?');
    const answer = await answerQuestion(
      question,
      lookups({
        revenuePence: async (from, days) => (from === '2026-12-01' && days === 16 ? 128050 : 0),
      }),
    );
    expect(answer).toMatchObject({
      kind: 'stat',
      title: 'Estimated revenue',
      value: '£1,280.50',
      detail: 'Tue 1 Dec to Wed 16 Dec',
      note: expect.stringContaining('completed appointments'),
    });
  });

  test('shows zero revenue for an empty period', async () => {
    const answer = await answerQuestion(
      { kind: 'stat', metric: 'revenue', period: 'last_month' },
      lookups(),
    );
    expect(answer).toMatchObject({ kind: 'stat', value: '£0.00' });
  });

  test('says so when it did not understand', async () => {
    expect(await answerQuestion(null, lookups())).toMatchObject({ kind: 'text' });
  });
});
