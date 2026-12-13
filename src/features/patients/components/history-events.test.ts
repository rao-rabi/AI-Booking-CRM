import { describe, expect, test } from 'vitest';

import { toHistoryEvents, type HistorySources } from './history-events';

const NOW = new Date('2026-12-13T12:00:00Z');
const visit = (id: string, startsAt: string, status: 'completed' | 'no_show' | 'confirmed') => ({
  id,
  startsAt: new Date(startsAt),
  endsAt: new Date(new Date(startsAt).getTime() + 30 * 60_000),
  status,
  service: 'Check-up',
  clinician: 'Dr Hughes',
});
const sources: HistorySources = {
  visits: [
    visit('next', '2026-12-17T09:30:00Z', 'confirmed'),
    visit('fta', '2026-11-02T10:00:00Z', 'no_show'),
    visit('seen', '2026-06-01T08:00:00Z', 'completed'),
  ],
  treatments: [
    { id: 'filling', treatedOn: '2026-06-01', description: 'Filling, LL6', staffId: 's1' },
  ],
  clinicians: [{ id: 's1', name: 'Dr Patel' }],
  messages: [
    {
      id: 'msg',
      at: new Date('2026-11-03T08:15:00Z'),
      direction: 'inbound',
      channel: 'whatsapp',
      preview: 'Sorry I missed it',
    },
  ],
};

describe('toHistoryEvents', () => {
  const events = toHistoryEvents(sources, 'Europe/London', NOW);

  test('one story, newest first, with what happened at each visit', () => {
    expect(events.map((e) => [e.id, e.kind])).toEqual([
      ['next', 'booked'],
      ['msg', 'message'],
      ['fta', 'missed'],
      ['filling', 'treatment'],
      ['seen', 'attended'],
    ]);
  });

  test('future appointments are grouped as coming up, the rest by month', () => {
    expect(events.map((e) => e.group.label)).toEqual([
      'Coming up',
      'November 2026',
      'November 2026',
      'June 2026',
      'June 2026',
    ]);
  });

  test('times are shown in the practice time zone, with the clinician', () => {
    expect(events[4]!.meta).toBe('Mon 1 Jun 2026, 09:00–09:30 · Dr Hughes');
    expect(events[3]!.meta).toBe('Mon 1 Jun 2026 · Dr Patel');
    expect(events[1]!.meta).toBe('Tue 3 Nov 2026, 08:15 · WhatsApp (simulated)');
  });

  test('a patient with no history has an empty timeline', () => {
    expect(
      toHistoryEvents(
        { visits: [], treatments: [], clinicians: [], messages: [] },
        'Europe/London',
        NOW,
      ),
    ).toEqual([]);
  });
});
