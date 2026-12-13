'use client';

import { useEffect, useState } from 'react';

/** A patient as the search route returns them: enough to pick one from a list. */
type PatientOption = { id: string; name: string; phone: string | null };

const DEBOUNCE_MS = 200;

type Search = { status: 'loading' | 'failed' } | { status: 'ready'; patients: PatientOption[] };
type Stored = { query: string; search: Search };

const IDLE: Search = { status: 'ready', patients: [] };

/**
 * Searches patients on the server as the user types, keeping only the latest answer.
 * Switched off, it sends nothing: a bar mounted on every page must not search on every load.
 */
export function usePatientSearch(query: string, enabled = true): Search {
  const [stored, setStored] = useState<Stored | null>(null);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/patients/search?${new URLSearchParams({ q: query })}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Search failed with ${response.status}`);
        const body = (await response.json()) as { patients: PatientOption[] };
        setStored({ query, search: { status: 'ready', patients: body.patients } });
      } catch {
        // An aborted request means a newer search replaced it, so there is nothing to show.
        if (!controller.signal.aborted) setStored({ query, search: { status: 'failed' } });
      }
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, enabled]);

  if (!enabled) return IDLE;
  return stored?.query === query ? stored.search : { status: 'loading' };
}
