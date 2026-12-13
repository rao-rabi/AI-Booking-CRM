import { describe, expect, it } from 'vitest';

import { aiLimits, withinBudget } from './ai-budget';

describe('AI budget', () => {
  it('reads limits from the environment and ignores nonsense', () => {
    expect(aiLimits({ AI_DAILY_BUDGET: '50', AI_HOURLY_PER_USER: 'lots' })).toEqual({
      daily: 50,
      hourlyPerUser: 20,
    });
  });

  it('stops at either the practice or the personal limit', () => {
    const limits = { daily: 10, hourlyPerUser: 3 };
    expect(withinBudget({ practiceToday: 9, userLastHour: 2 }, limits)).toBe(true);
    expect(withinBudget({ practiceToday: 10, userLastHour: 0 }, limits)).toBe(false);
    expect(withinBudget({ practiceToday: 0, userLastHour: 3 }, limits)).toBe(false);
  });
});
