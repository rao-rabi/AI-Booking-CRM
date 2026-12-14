'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { shrinkImage } from './shrink-image';

const FAILED = 'The photo could not be saved. Please try again.';

async function errorFrom(response: Response) {
  const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
  return typeof body?.error === 'string' ? body.error : FAILED;
}

/** Uploads or removes a clinician's portrait, then refreshes the page to show it. */
export function usePhotoUpload(staffId: string) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send(init: RequestInit) {
    setPending(true);
    setError(null);
    try {
      const response = await fetch(`/api/clinicians/${staffId}/photo`, init);
      if (response.ok) router.refresh();
      else setError(await errorFrom(response));
    } catch {
      setError(FAILED);
    } finally {
      setPending(false);
    }
  }

  return {
    pending,
    error,
    upload: async (file: File) => {
      const body = await shrinkImage(file).catch(() => null);
      if (!body) return setError('Please choose a JPG, PNG or WebP photo.');
      await send({ method: 'PUT', body, headers: { 'content-type': body.type } });
    },
    remove: () => send({ method: 'DELETE' }),
  };
}
