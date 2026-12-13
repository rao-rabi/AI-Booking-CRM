import type { RecallRow } from '../data/recall-repo';

export type RecallGroups = { overdue: RecallRow[]; dueSoon: RecallRow[]; comingUp: RecallRow[] };

const DAY = 86_400_000;
/** Due within this many days counts as "due soon": time to send a reminder. */
const DUE_SOON_DAYS = 30;

/** Splits the recall list by urgency, so the overdue are called first. */
export function groupRecalls(rows: RecallRow[], now: Date): RecallGroups {
  const soon = now.getTime() + DUE_SOON_DAYS * DAY;
  const groups: RecallGroups = { overdue: [], dueSoon: [], comingUp: [] };
  for (const row of rows) {
    const due = row.recallDue.getTime();
    if (due < now.getTime()) groups.overdue.push(row);
    else if (due < soon) groups.dueSoon.push(row);
    else groups.comingUp.push(row);
  }
  return groups;
}

/** Whole weeks between the due date and now: "3 weeks overdue" reads better than a date. */
export function weeksOverdue(due: Date, now: Date): number {
  return Math.max(0, Math.floor((now.getTime() - due.getTime()) / (7 * DAY)));
}
