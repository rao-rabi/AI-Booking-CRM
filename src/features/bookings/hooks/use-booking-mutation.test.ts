// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { useBookingMutation } from './use-booking-mutation';

describe('useBookingMutation', () => {
  test('calls onSuccess and keeps no error when the action succeeds', async () => {
    const onSuccess = vi.fn();
    const { result } = renderHook(() => useBookingMutation());

    act(() => result.current.run(async () => ({ ok: true }), onSuccess));

    await waitFor(() => expect(onSuccess).toHaveBeenCalledOnce());
    expect(result.current.error).toBeNull();
  });

  test("shows the action's friendly message when it is refused", async () => {
    const onSuccess = vi.fn();
    const { result } = renderHook(() => useBookingMutation());

    act(() =>
      result.current.run(async () => ({ ok: false, message: 'That time overlaps.' }), onSuccess),
    );

    await waitFor(() => expect(result.current.error).toBe('That time overlaps.'));
    expect(onSuccess).not.toHaveBeenCalled();
  });

  test('shows a generic sentence, never the raw error, when the action throws', async () => {
    const { result } = renderHook(() => useBookingMutation());

    act(() =>
      result.current.run(async () => {
        throw new Error('connect ECONNREFUSED 10.0.0.5:5432');
      }),
    );

    await waitFor(() => expect(result.current.error).toMatch(/nothing was saved/));
    expect(result.current.error).not.toMatch(/ECONNREFUSED/);
  });
});
