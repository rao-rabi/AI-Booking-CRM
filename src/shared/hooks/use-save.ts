'use client';

import { useState, useTransition, type FormEvent } from 'react';

type Result = { ok: true } | { ok: false; message: string };

export const SAVE_FAILED = 'Something went wrong, so nothing was saved. Please try again.';

/**
 * For a form's onSubmit. A form `action` makes React clear every field once it finishes,
 * even when the save failed, so people would lose what they typed.
 */
export function onFormSubmit(handle: (data: FormData, form: HTMLFormElement) => void) {
  return (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    handle(new FormData(event.currentTarget), event.currentTarget);
  };
}

/** Runs a server action and keeps what the form needs to show: busy, error, or saved. */
export function useSave() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const save = (run: () => Promise<Result>, onSaved?: () => void) =>
    startTransition(async () => {
      let result: Result;
      try {
        result = await run();
      } catch {
        // The server has already reported it; here the page stays up and says so.
        result = { ok: false, message: SAVE_FAILED };
      }
      setError(result.ok ? null : result.message);
      setSaved(result.ok);
      if (result.ok) onSaved?.();
    });

  return { pending, error, saved, save };
}
