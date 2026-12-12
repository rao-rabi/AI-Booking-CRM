type Limits = { daily: number; hourlyPerUser: number };

const DEFAULT_LIMITS: Limits = { daily: 100, hourlyPerUser: 20 };

function positive(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

/** Limits from the environment, so a practice's spend can be capped without a release. */
export function aiLimits(env: Record<string, string | undefined> = process.env): Limits {
  return {
    daily: positive(env.AI_DAILY_BUDGET, DEFAULT_LIMITS.daily),
    hourlyPerUser: positive(env.AI_HOURLY_PER_USER, DEFAULT_LIMITS.hourlyPerUser),
  };
}

/** Counted from the AI log, so the cap holds across servers without another service. */
export function withinBudget(
  used: { practiceToday: number; userLastHour: number },
  limits: Limits,
) {
  return used.practiceToday < limits.daily && used.userLastHour < limits.hourlyPerUser;
}
