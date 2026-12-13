// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, test } from 'vitest';

import { useMollyChat } from './use-molly-chat';

describe('useMollyChat', () => {
  test("shows the question, then Molly's answer", async () => {
    const ask = async () => ({ kind: 'text' as const, text: '3 appointments today' });
    const { result } = renderHook(() => useMollyChat(ask));

    act(() => result.current.send('How busy is today?', { text: 'How busy is today?' }));
    expect(result.current.entries[0]).toMatchObject({ from: 'you', text: 'How busy is today?' });

    await waitFor(() => expect(result.current.entries).toHaveLength(2));
    expect(result.current.entries[1]).toMatchObject({
      from: 'molly',
      answer: { text: '3 appointments today' },
    });
  });

  test('says something went wrong instead of failing silently', async () => {
    const ask = async () => {
      throw new Error('network');
    };
    const { result } = renderHook(() => useMollyChat(ask));

    act(() => result.current.send('Diary', { text: 'Diary' }));

    await waitFor(() => expect(result.current.entries).toHaveLength(2));
    expect(result.current.entries[1]).toMatchObject({
      answer: { text: expect.stringContaining('Something went wrong') },
    });
  });
});
