// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

import { useNextFree } from './use-next-free';

const findNextFreeAction = vi.hoisted(() => vi.fn());
vi.mock('../api/find-next-free-action', () => ({ findNextFreeAction }));

const request = { staffId: 'patel', serviceId: 'check-up', fromDate: '2026-12-12' };

beforeEach(() => {
  findNextFreeAction.mockReset();
});

describe('useNextFree', () => {
  test('loads, then returns the next free time', async () => {
    findNextFreeAction.mockResolvedValue({ ok: true, next: { date: '2026-12-14', time: '08:30' } });
    const { result } = renderHook(() => useNextFree(request));

    expect(result.current).toEqual({ status: 'loading' });
    await waitFor(() =>
      expect(result.current).toEqual({
        status: 'ready',
        next: { date: '2026-12-14', time: '08:30' },
      }),
    );
    expect(findNextFreeAction).toHaveBeenCalledWith(request);
  });

  test('reports a failure instead of hanging when the server errors', async () => {
    findNextFreeAction.mockRejectedValue(new Error('network down'));
    const { result } = renderHook(() => useNextFree(request));

    await waitFor(() => expect(result.current).toEqual({ status: 'failed' }));
  });

  test('stays idle and asks nothing without a request', () => {
    const { result } = renderHook(() => useNextFree(null));

    expect(result.current).toEqual({ status: 'idle' });
    expect(findNextFreeAction).not.toHaveBeenCalled();
  });
});
