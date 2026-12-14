import type { Period, Question } from '../data/question';

const PERIODS: Readonly<Record<string, Period>> = {
  today: 'today',
  'this week': 'this_week',
  'this month': 'this_month',
  'last month': 'last_month',
};

const REVENUE_QUESTION =
  /^(?:(?:(?:what is|show me) )?(?:our |the |practice )?revenue|how much (?:we have|have we|did we|we|has the practice) (?:earn(?:ed)?|made|make))$/u;
const PERIOD_SUFFIX =
  / (today|this week|this month|last month|so far|till now|until now|to date)$/u;

/** Match whole requests so unrelated questions and unsupported periods still go to the model. */
export function matchRevenueQuestion(text: string): Question | null {
  const question = text
    .trim()
    .toLowerCase()
    .replaceAll(/\s+/g, ' ')
    .replace(/[?.!]$/u, '');
  const suffix = PERIOD_SUFFIX.exec(question);
  const intent = question.slice(0, suffix?.index ?? question.length);
  if (!REVENUE_QUESTION.test(intent)) return null;
  return { kind: 'stat', metric: 'revenue', period: PERIODS[suffix?.[1] ?? ''] ?? 'this_month' };
}
