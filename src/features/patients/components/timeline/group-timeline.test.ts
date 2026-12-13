import { describe, expect, test } from 'vitest';

import { gapLabel, groupTimeline } from './group-timeline';
import type { TimelineEvent } from './timeline-types';

const day = (date: string) => new Date(`${date}T10:00:00Z`);

describe('gapLabel', () => {
  test('says nothing within the same day', () => {
    expect(gapLabel(new Date('2026-12-08T17:00:00Z'), new Date('2026-12-08T09:00:00Z'))).toBeNull();
  });

  test('uses the unit a person would: days, weeks, months, years', () => {
    expect(gapLabel(day('2026-12-08'), day('2026-12-07'))).toBe('1 day earlier');
    expect(gapLabel(day('2026-12-08'), day('2026-11-17'))).toBe('3 weeks earlier');
    expect(gapLabel(day('2026-12-08'), day('2026-06-08'))).toBe('6 months earlier');
    expect(gapLabel(day('2026-12-08'), day('2023-12-08'))).toBe('3 years earlier');
  });
});

describe('groupTimeline', () => {
  const event = (id: string, date: string, key: string): TimelineEvent => ({
    id,
    at: day(date),
    kind: 'attended',
    title: id,
    meta: '',
    group: { key, label: key },
  });

  test('keeps the order, starts a group at each new month and measures gaps across them', () => {
    const groups = groupTimeline([
      event('a', '2026-12-08', '2026-12'),
      event('b', '2026-12-01', '2026-12'),
      event('c', '2026-10-01', '2026-10'),
    ]);
    expect(groups.map((g) => [g.key, g.items.map((i) => [i.event.id, i.gap])])).toEqual([
      [
        '2026-12',
        [
          ['a', null],
          ['b', '7 days earlier'],
        ],
      ],
      ['2026-10', [['c', '2 months earlier']]],
    ]);
  });

  test('an empty timeline has no groups', () => {
    expect(groupTimeline([])).toEqual([]);
  });
});
