'use client';

import { useState, useTransition } from 'react';

type Result = { ok: true } | { ok: false; message: string };

/** Runs a server action and keeps what the form needs to show: busy, error, or saved. */
export function useSave() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const save = (run: () => Promise<Result>, onSaved?: () => void) =>
    startTransition(async () => {
      const result = await run();
      setError(result.ok ? null : result.message);
      setSaved(result.ok);
      if (result.ok) onSaved?.();
    });

  return { pending, error, saved, save };
}
