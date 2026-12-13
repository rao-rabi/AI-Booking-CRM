import { describe, expect, test } from 'vitest';

import type { RecallRow } from '../data/recall-repo';
import { groupRecalls, weeksOverdue } from './group-recalls';

const NOW = new Date('2026-12-13T12:00:00Z');
const DAY = 86_400_000;
const due = (name: string, days: number): RecallRow => ({
  id: name,
  name,
  phone: null,
  email: null,
  patientType: 'nhs',
  recallMonths: null,
  lastVisit: new Date(NOW.getTime() - 200 * DAY),
  recallDue: new Date(NOW.getTime() + days * DAY),
});

describe('grouping recalls', () => {
  test('puts each patient in the group their due date falls into', () => {
    const groups = groupRecalls([due('Late', -10), due('Soon', 5), due('Later', 45)], NOW);
    expect(groups.overdue.map((r) => r.name)).toEqual(['Late']);
    expect(groups.dueSoon.map((r) => r.name)).toEqual(['Soon']);
    expect(groups.comingUp.map((r) => r.name)).toEqual(['Later']);
  });

  test('a recall due exactly 30 days out is coming up, not due soon', () => {
    expect(groupRecalls([due('Edge', 30)], NOW).comingUp).toHaveLength(1);
  });

  test('counts whole weeks overdue and never goes negative', () => {
    expect(weeksOverdue(new Date(NOW.getTime() - 22 * DAY), NOW)).toBe(3);
    expect(weeksOverdue(new Date(NOW.getTime() + DAY), NOW)).toBe(0);
  });
});
