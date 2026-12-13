// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { useCommandShortcut } from './use-command-shortcut';

const press = (init: KeyboardEventInit) =>
  window.dispatchEvent(new KeyboardEvent('keydown', { cancelable: true, ...init }));

describe('useCommandShortcut', () => {
  test('opens on Ctrl+K and on ⌘K', () => {
    const onOpen = vi.fn();
    renderHook(() => useCommandShortcut(onOpen));
    press({ key: 'k', ctrlKey: true });
    press({ key: 'K', metaKey: true });
    expect(onOpen).toHaveBeenCalledTimes(2);
  });

  test('ignores a plain K, so typing is never hijacked', () => {
    const onOpen = vi.fn();
    renderHook(() => useCommandShortcut(onOpen));
    press({ key: 'k' });
    expect(onOpen).not.toHaveBeenCalled();
  });

  test('stops listening once the bar is gone', () => {
    const onOpen = vi.fn();
    const { unmount } = renderHook(() => useCommandShortcut(onOpen));
    unmount();
    press({ key: 'k', ctrlKey: true });
    expect(onOpen).not.toHaveBeenCalled();
  });
});
