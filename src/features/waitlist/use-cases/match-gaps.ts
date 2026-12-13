import type { Gap, PartOfDay, WaitlistEntry } from '../data/types';

const NOON = 12 * 60;

const suitsTime = (wanted: PartOfDay, startMinute: number) =>
  wanted === 'any' || (wanted === 'morning' ? startMinute < NOON : startMinute >= NOON);

/**
 * Whether the patient's treatment fits the gap, with the right clinician at a time they like.
 * Clean-up time is left to the booking check: the cancelled visit's own clean-up is free too.
 */
/** Which clinicians have done each treatment: "any clinician" means any who does it. */
export type TreatedBy = Map<string, Set<string>>;

const canTreat = (entry: WaitlistEntry, gap: Gap, treatedBy: TreatedBy) => {
  if (entry.staffId !== null) return entry.staffId === gap.staffId;
  // A treatment never done before has no history to go on: anyone may be offered it.
  return treatedBy.get(entry.serviceId)?.has(gap.staffId) ?? true;
};

export function fits(entry: WaitlistEntry, gap: Gap, treatedBy: TreatedBy = new Map()): boolean {
  const gapMinutes = (gap.endsAt.getTime() - gap.startsAt.getTime()) / 60_000;
  return (
    entry.durationMin <= gapMinutes &&
    canTreat(entry, gap, treatedBy) &&
    suitsTime(entry.partOfDay, gap.startMinute)
  );
}

export type GapMatch = { gap: Gap; candidates: WaitlistEntry[] };

/** Each gap with the patients who fit it, longest waiting first: fair, and easy to explain. */
export function matchGaps(
  gaps: Gap[],
  entries: WaitlistEntry[],
  treatedBy: TreatedBy = new Map(),
): GapMatch[] {
  const byWait = [...entries].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  return gaps.map((gap) => ({
    gap,
    candidates: byWait.filter((entry) => fits(entry, gap, treatedBy)),
  }));
}
