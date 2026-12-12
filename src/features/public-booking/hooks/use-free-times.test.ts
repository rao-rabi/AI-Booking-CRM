// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { freeTimesAction } from '../api/free-times-action';
import { useFreeTimes } from './use-free-times';

vi.mock('../api/free-times-action', () => ({ freeTimesAction: vi.fn() }));
const action = vi.mocked(freeTimesAction);

beforeEach(() => action.mockReset());

describe('useFreeTimes', () => {
  it('loads the times for the chosen day', async () => {
    action.mockResolvedValue({ ok: true, times: [{ staffId: 'patel', time: '10:00' }] });
    const { result } = renderHook(() => useFreeTimes('riverside', 'check-up', '2026-12-14'));

    expect(result.current.times).toBeNull();
    await waitFor(() =>
      expect(result.current.times).toEqual([{ staffId: 'patel', time: '10:00' }]),
    );
  });

  it('reports a failure instead of showing an empty day as fully booked', async () => {
    action.mockResolvedValue({ ok: false });
    const { result } = renderHook(() => useFreeTimes('riverside', 'check-up', '2026-12-14'));

    await waitFor(() => expect(result.current.failed).toBe(true));
  });
});
