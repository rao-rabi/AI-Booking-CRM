// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useSave } from './use-save';

describe('useSave', () => {
  it('marks the form saved and runs the follow-up', async () => {
    const onSaved = vi.fn();
    const { result } = renderHook(() => useSave());

    act(() => result.current.save(async () => ({ ok: true }), onSaved));

    await waitFor(() => expect(result.current.saved).toBe(true));
    expect(result.current.error).toBeNull();
    expect(onSaved).toHaveBeenCalledOnce();
  });

  it('shows the friendly message when the action refuses', async () => {
    const onSaved = vi.fn();
    const { result } = renderHook(() => useSave());

    act(() => result.current.save(async () => ({ ok: false, message: 'Not valid.' }), onSaved));

    await waitFor(() => expect(result.current.error).toBe('Not valid.'));
    expect(result.current.saved).toBe(false);
    expect(onSaved).not.toHaveBeenCalled();
  });
});
