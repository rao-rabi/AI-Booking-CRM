type Timed = { id: string; startsAt: Date; endsAt: Date };
export type Lane = { lane: number; lanes: number };

/**
 * Side-by-side placement for overlapping appointments, like a paper diary: each group of
 * overlapping cards shares the column width, and a card takes the first free lane.
 */
export function layoutLanes(items: Timed[]): Map<string, Lane> {
  const sorted = [...items].sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  const placed = new Map<string, Lane>();
  let group: { id: string; lane: number }[] = [];
  let laneEnds: Date[] = [];
  let groupEnd = 0;

  const closeGroup = () => {
    for (const item of group) placed.set(item.id, { lane: item.lane, lanes: laneEnds.length });
    group = [];
    laneEnds = [];
  };

  for (const item of sorted) {
    if (group.length > 0 && item.startsAt.getTime() >= groupEnd) closeGroup();
    let lane = laneEnds.findIndex((end) => end <= item.startsAt);
    if (lane === -1) lane = laneEnds.push(item.endsAt) - 1;
    else laneEnds[lane] = item.endsAt;
    group.push({ id: item.id, lane });
    groupEnd = Math.max(groupEnd, item.endsAt.getTime());
  }
  closeGroup();
  return placed;
}
