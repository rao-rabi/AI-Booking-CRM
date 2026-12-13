// @vitest-environment jsdom
import { renderHook } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';

import { ASK_MOLLY_EVENT, askMolly } from '@/shared/lib/ai/ask-molly';

import { useAskMollyEvent } from './use-ask-molly-event';

describe('useAskMollyEvent', () => {
  test('passes on questions from other screens until unmounted', () => {
    const onAsk = vi.fn();
    const { unmount } = renderHook(() => useAskMollyEvent(onAsk));

    askMolly(' Free times on Friday? ');
    expect(onAsk).toHaveBeenCalledWith('Free times on Friday?');

    unmount();
    askMolly('Anyone there?');
    expect(onAsk).toHaveBeenCalledTimes(1);
  });

  test('ignores events that carry no question', () => {
    const onAsk = vi.fn();
    renderHook(() => useAskMollyEvent(onAsk));
    window.dispatchEvent(new CustomEvent(ASK_MOLLY_EVENT, { detail: { evil: true } }));
    expect(onAsk).not.toHaveBeenCalled();
  });
});
