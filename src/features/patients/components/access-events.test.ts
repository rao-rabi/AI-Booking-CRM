import { describe, expect, test } from 'vitest';

import type { AccessEntry } from '../data/medical-repo';
import { toAccessEvents } from './access-events';

const NOW = new Date('2026-12-13T15:00:00Z');
let n = 0;
const entry = (at: string, change: Partial<AccessEntry> = {}): AccessEntry => ({
  id: `e${(n += 1)}`,
  userId: 'me',
  role: 'owner',
  action: 'view',
  record: 'medical_record',
  at: new Date(at),
  ...change,
});

describe('toAccessEvents', () => {
  test('folds one person opening the record again and again into one visit', () => {
    const events = toAccessEvents(
      [entry('2026-12-13T14:20:00Z'), entry('2026-12-13T14:05:00Z'), entry('2026-12-13T14:00:00Z')],
      'me',
      'Europe/London',
      NOW,
    );
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      times: 3,
      title: 'Opened the record',
      meta: 'You · 14:00–14:20',
    });
    expect(events[0]!.group.label).toBe('Today');
  });

  test('a change, another person or a long pause starts a new event', () => {
    const events = toAccessEvents(
      [
        entry('2026-12-13T14:20:00Z', { action: 'update', record: 'allergies' }),
        entry('2026-12-13T14:10:00Z', { userId: 'colleague', role: 'clinician' }),
        entry('2026-12-12T09:00:00Z'),
        entry('2026-12-12T08:00:00Z', { userId: null, role: null }),
      ],
      'me',
      'Europe/London',
      NOW,
    );
    expect(events.map((e) => `${e.title} · ${e.meta}`)).toEqual([
      'Changed an allergy · You · 14:20',
      'Opened the record · Clinician · 14:10',
      'Opened the record · You · 09:00',
      'Opened the record · System · 08:00',
    ]);
    expect(events[2]!.group.label).toBe('Yesterday');
  });
});
