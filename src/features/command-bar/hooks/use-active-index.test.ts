// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import type { KeyboardEvent } from 'react';
import { describe, expect, test, vi } from 'vitest';

import { useActiveIndex } from './use-active-index';

const key = (name: string) => ({ key: name, preventDefault: vi.fn() }) as unknown as KeyboardEvent;

describe('useActiveIndex', () => {
  test('moves down and up, wrapping at the ends', () => {
    const { result } = renderHook(() => useActiveIndex(3, vi.fn()));
    act(() => result.current.onKeyDown(key('ArrowUp')));
    expect(result.current.active).toBe(2);
    act(() => result.current.onKeyDown(key('ArrowDown')));
    expect(result.current.active).toBe(0);
  });

  test('Enter chooses the highlighted result', () => {
    const onChoose = vi.fn();
    const { result } = renderHook(() => useActiveIndex(3, onChoose));
    act(() => result.current.onKeyDown(key('ArrowDown')));
    act(() => result.current.onKeyDown(key('Enter')));
    expect(onChoose).toHaveBeenCalledWith(1);
  });

  test('keeps the highlight inside a list that got shorter, and does nothing when empty', () => {
    const onChoose = vi.fn();
    const { result, rerender } = renderHook(({ count }) => useActiveIndex(count, onChoose), {
      initialProps: { count: 5 },
    });
    act(() => result.current.setActive(4));
    rerender({ count: 2 });
    expect(result.current.active).toBe(1);
    rerender({ count: 0 });
    act(() => result.current.onKeyDown(key('Enter')));
    expect(onChoose).not.toHaveBeenCalled();
  });
});
