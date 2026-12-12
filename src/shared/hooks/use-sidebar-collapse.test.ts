// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { useSidebarCollapse } from './use-sidebar-collapse';

afterEach(() => {
  document.cookie = 'dentora-sidebar=; max-age=0; path=/';
  delete document.documentElement.dataset.sidebar;
});

describe('useSidebarCollapse', () => {
  it('collapses, remembering the choice for the next page', () => {
    const { result } = renderHook(() => useSidebarCollapse('expanded'));

    act(() => result.current.toggle());

    expect(result.current.collapsed).toBe(true);
    expect(document.documentElement.dataset.sidebar).toBe('collapsed');
    expect(document.cookie).toContain('dentora-sidebar=collapsed');
  });

  it('expands again from a collapsed start', () => {
    const { result } = renderHook(() => useSidebarCollapse('collapsed'));

    act(() => result.current.toggle());

    expect(result.current.collapsed).toBe(false);
    expect(document.documentElement.dataset.sidebar).toBe('expanded');
  });
});
