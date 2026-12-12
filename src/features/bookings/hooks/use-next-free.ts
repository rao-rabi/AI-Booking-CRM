'use client';

import { useEffect, useState } from 'react';

import { findNextFreeAction } from '../api/find-next-free-action';
import type { NextFree } from '../use-cases/find-next-free';

type Request = { staffId: string; serviceId: string; fromDate: string };
type Lookup = { status: 'idle' | 'loading' | 'failed' } | { status: 'ready'; next: NextFree };
type Stored = { key: string; lookup: Lookup };

/** Asks the server for the clinician's next free time whenever the request changes. */
export function useNextFree(request: Request | null): Lookup {
  const key = request ? `${request.staffId}|${request.serviceId}|${request.fromDate}` : '';
  const [stored, setStored] = useState<Stored | null>(null);

  useEffect(() => {
    if (!key) return;
    const [staffId, serviceId, fromDate] = key.split('|');
    let current = true;
    const settle = (lookup: Lookup) => current && setStored({ key, lookup });
    findNextFreeAction({ staffId, serviceId, fromDate }).then(
      (result) => settle(result.ok ? { status: 'ready', next: result.next } : { status: 'failed' }),
      () => settle({ status: 'failed' }),
    );
    return () => {
      current = false;
    };
  }, [key]);

  if (!key) return { status: 'idle' };
  return stored?.key === key ? stored.lookup : { status: 'loading' };
}
