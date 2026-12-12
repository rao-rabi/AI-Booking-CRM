// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import type { DayBooking } from '../data/day-schedule';
import { useScheduleDrag } from './use-schedule-drag';

const moveBookingAction = vi.hoisted(() => vi.fn());
vi.mock('../api/booking-actions', () => ({ moveBookingAction }));

// 09:00 to 09:30 in London (BST) on Monday 1 June 2026.
const booking: DayBooking = {
  id: 'b1',
  staffId: 'hughes',
  customerId: 'sam',
  serviceId: 'check-up',
  patientName: 'Sam',
  serviceName: 'Check-up',
  startsAt: new Date('2026-06-01T08:00:00Z'),
  endsAt: new Date('2026-06-01T08:30:00Z'),
  bufferMin: 0,
  status: 'confirmed',
};
const options = {
  bookings: [booking],
  timeZone: 'Europe/London',
  window: { startMin: 480, endMin: 1080 },
};
const drop = (date: string, staffId: string | undefined, deltaY: number) =>
  ({
    active: { id: 'b1' },
    over: { data: { current: { date, staffId } } },
    delta: { x: 0, y: deltaY },
  }) as never;

beforeEach(() => {
  moveBookingAction.mockReset();
});

describe('useScheduleDrag', () => {
  test('moves to another day and an hour later, keeping the clinician in week view', async () => {
    moveBookingAction.mockResolvedValue({ ok: true });
    const { result } = renderHook(() => useScheduleDrag(options));

    act(() => result.current.onDragEnd(drop('2026-06-02', undefined, 96)));

    await waitFor(() =>
      expect(moveBookingAction).toHaveBeenCalledWith({
        bookingId: 'b1',
        staffId: 'hughes',
        date: '2026-06-02',
        time: '10:00',
      }),
    );
  });

  test('shows the refusal message when the server rejects the move', async () => {
    moveBookingAction.mockResolvedValue({
      ok: false,
      message: 'That time overlaps another appointment.',
    });
    const { result } = renderHook(() => useScheduleDrag(options));

    act(() => result.current.onDragEnd(drop('2026-06-01', 'patel', 0)));

    await waitFor(() =>
      expect(result.current.error).toBe('That time overlaps another appointment.'),
    );
    expect(result.current.shown[0]?.staffId).toBe('hughes');
  });

  test('does nothing when dropped back where it started', () => {
    const { result } = renderHook(() => useScheduleDrag(options));

    act(() => result.current.onDragEnd(drop('2026-06-01', 'hughes', 4)));

    expect(moveBookingAction).not.toHaveBeenCalled();
  });
});
