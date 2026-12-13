// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vitest';

import { usePatientSearch } from './use-patient-search';

const sarah = { id: 'p1', name: 'Sarah Mitchell', phone: '+447700900101' };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('usePatientSearch', () => {
  test('asks the server once typing pauses and returns its patients', async () => {
    const fetch = vi.fn<(url: string) => Promise<Response>>(async () =>
      Response.json({ patients: [sarah] }),
    );
    vi.stubGlobal('fetch', fetch);

    const { result } = renderHook(() => usePatientSearch('sar'));

    expect(result.current).toEqual({ status: 'loading' });
    await waitFor(() => expect(result.current).toEqual({ status: 'ready', patients: [sarah] }));
    expect(fetch).toHaveBeenCalledOnce();
    expect(String(fetch.mock.calls[0]?.[0])).toContain('q=sar');
  });

  test('only searches for the latest text when the user keeps typing', async () => {
    const fetch = vi.fn<(url: string) => Promise<Response>>(async () =>
      Response.json({ patients: [sarah] }),
    );
    vi.stubGlobal('fetch', fetch);

    const { result, rerender } = renderHook(({ q }) => usePatientSearch(q), {
      initialProps: { q: 's' },
    });
    rerender({ q: 'sa' });
    rerender({ q: 'sar' });

    await waitFor(() => expect(result.current.status).toBe('ready'));
    expect(fetch).toHaveBeenCalledOnce();
  });

  test('reports a failure when the server refuses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('nope', { status: 500 })),
    );

    const { result } = renderHook(() => usePatientSearch('sar'));

    await waitFor(() => expect(result.current).toEqual({ status: 'failed' }));
  });

  test('sends nothing while switched off', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => usePatientSearch('sam', false));
    await new Promise((resolve) => setTimeout(resolve, 300));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current).toEqual({ status: 'ready', patients: [] });
  });
});
