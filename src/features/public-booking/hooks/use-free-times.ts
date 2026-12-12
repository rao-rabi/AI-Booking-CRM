'use client';

import { useEffect, useState } from 'react';

import { freeTimesAction } from '../api/free-times-action';
import type { Slot } from './use-booking-flow';

type State = { key: string; times: Slot[] | null; failed: boolean };

/**
 * Free times for a treatment on a day, refetched when either changes. A late answer for
 * an older choice is ignored, so fast tapping through days never shows the wrong day.
 */
export function useFreeTimes(slug: string, serviceId: string | null, date: string) {
  const key = `${serviceId}|${date}`;
  const [state, setState] = useState<State>({ key: '', times: null, failed: false });

  useEffect(() => {
    if (!serviceId) return;
    let current = true;
    const load = async () => {
      try {
        const result = await freeTimesAction({ slug, serviceId, date });
        if (current) setState({ key, times: result.ok ? result.times : [], failed: !result.ok });
      } catch {
        // Offline or a server error: say so rather than show the day as fully booked.
        if (current) setState({ key, times: [], failed: true });
      }
    };
    void load();
    return () => {
      current = false;
    };
  }, [slug, serviceId, date, key]);

  const fresh = state.key === key;
  return { times: fresh ? state.times : null, failed: fresh && state.failed };
}
