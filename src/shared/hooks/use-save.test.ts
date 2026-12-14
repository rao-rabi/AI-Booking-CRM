// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { onFormSubmit, SAVE_FAILED, useSave } from './use-save';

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

  it('keeps the page up and explains when the action fails unexpectedly', async () => {
    const onSaved = vi.fn();
    const { result } = renderHook(() => useSave());

    act(() => result.current.save(async () => Promise.reject(new Error('db down')), onSaved));

    await waitFor(() => expect(result.current.error).toBe(SAVE_FAILED));
    expect(onSaved).not.toHaveBeenCalled();
  });
});

describe('onFormSubmit', () => {
  it('stops the browser submit and hands over the fields', () => {
    const form = document.createElement('form');
    form.innerHTML = '<input name="name" value="Check-up" />';
    const handle = vi.fn();
    const event = { preventDefault: vi.fn(), currentTarget: form };

    onFormSubmit(handle)(event as never);

    expect(event.preventDefault).toHaveBeenCalled();
    expect(handle.mock.calls[0]?.[0].get('name')).toBe('Check-up');
  });
});
