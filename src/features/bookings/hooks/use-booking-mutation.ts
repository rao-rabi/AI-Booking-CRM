'use client';

import { useState, useTransition } from 'react';

import type { BookingActionResult } from '../api/run-booking';

const UNEXPECTED = 'Something went wrong and nothing was saved. Please try again.';

/** Runs a booking action in a transition and keeps its friendly error message. */
export function useBookingMutation() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<BookingActionResult>, onSuccess?: () => void) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) onSuccess?.();
        else setError(result.message);
      } catch {
        // The server logs the real error; the user only needs to know nothing changed.
        setError(UNEXPECTED);
      }
    });
  }

  return { pending, error, run };
}
