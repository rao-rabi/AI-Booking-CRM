// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { useNow } from './use-now';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-06-01T09:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

test('starts at the current time and moves on every minute', () => {
  const { result } = renderHook(() => useNow());
  expect(result.current.toISOString()).toBe('2026-06-01T09:00:00.000Z');

  act(() => {
    vi.advanceTimersByTime(60_000);
  });

  expect(result.current.toISOString()).toBe('2026-06-01T09:01:00.000Z');
});

test('stops ticking once unmounted', () => {
  const { unmount } = renderHook(() => useNow());
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
