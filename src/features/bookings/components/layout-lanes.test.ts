import { describe, expect, test } from 'vitest';

import { layoutLanes } from './layout-lanes';

const item = (id: string, start: string, end: string) => ({
  id,
  startsAt: new Date(`2026-06-01T${start}:00Z`),
  endsAt: new Date(`2026-06-01T${end}:00Z`),
});

describe('layoutLanes', () => {
  test('gives a lone appointment the full width', () => {
    expect(layoutLanes([item('a', '09:00', '09:30')]).get('a')).toEqual({ lane: 0, lanes: 1 });
  });

  test('puts overlapping appointments side by side and reuses freed lanes', () => {
    const lanes = layoutLanes([
      item('a', '09:00', '10:00'),
      item('b', '09:15', '09:45'),
      item('c', '09:45', '10:15'),
    ]);
    expect(lanes.get('a')).toEqual({ lane: 0, lanes: 2 });
    expect(lanes.get('b')).toEqual({ lane: 1, lanes: 2 });
    expect(lanes.get('c')).toEqual({ lane: 1, lanes: 2 });
  });

  test('starts a fresh group once the overlap ends', () => {
    const lanes = layoutLanes([
      item('a', '09:00', '09:30'),
      item('b', '09:00', '09:30'),
      item('c', '11:00', '11:30'),
    ]);
    expect(lanes.get('c')).toEqual({ lane: 0, lanes: 1 });
  });
});
