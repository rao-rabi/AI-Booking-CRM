import { expect, test } from 'vitest';

import { matchRevenueQuestion } from './match-revenue-question';

test('keeps the reporting period in a typed revenue question', () => {
  expect(matchRevenueQuestion('How much did we make last month?')).toEqual({
    kind: 'stat',
    metric: 'revenue',
    period: 'last_month',
  });
});

test.each([
  'Revenue last year',
  'How much did we get paid today?',
  'Revenue and appointments today',
])('leaves %s to normal interpretation', (question) =>
  expect(matchRevenueQuestion(question)).toBeNull(),
);
