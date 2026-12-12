// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import type { PointerEvent } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useTilt } from './use-tilt';

function pointer(pointerType: string, clientX: number, clientY: number) {
  const el = document.createElement('div');
  el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 100, height: 100 }) as DOMRect;
  return {
    el,
    event: {
      pointerType,
      clientX,
      clientY,
      currentTarget: el,
    } as unknown as PointerEvent<HTMLElement>,
  };
}

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
});

describe('useTilt', () => {
  it('tilts towards the mouse and flattens when it leaves', () => {
    const { result } = renderHook(() => useTilt());
    const { el, event } = pointer('mouse', 100, 0);

    result.current.onPointerMove(event);
    expect(el.style.getPropertyValue('--tilt-y')).toBe('4.00deg');
    expect(el.style.getPropertyValue('--tilt-x')).toBe('4.00deg');
    result.current.onPointerLeave(event);
    expect(el.style.getPropertyValue('--tilt-y')).toBe('0deg');
  });

  it('stays flat for touch', () => {
    const { result } = renderHook(() => useTilt());
    const { el, event } = pointer('touch', 100, 0);

    result.current.onPointerMove(event);
    expect(el.style.getPropertyValue('--tilt-y')).toBe('');
  });
});
