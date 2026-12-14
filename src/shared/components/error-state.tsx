'use client';

import * as Sentry from '@sentry/nextjs';
import { RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useTransition } from 'react';

import { Molly } from './molly/molly';
import { Button } from './ui/button';

type Props = { error: Error & { digest?: string }; reset: () => void; home?: string };

/** What people see instead of a broken page: what happened, and a way to carry on. */
export function ErrorState({ error, reset, home = '/dashboard' }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  const retry = () =>
    startTransition(() => {
      router.refresh();
      reset();
    });

  return (
    <div
      role="alert"
      className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-16 text-center"
    >
      <Molly pose="think" className="size-28" still />
      <h1 className="text-xl font-semibold tracking-tight">This page didn’t load properly</h1>
      <p className="text-sm text-muted-foreground">
        Something went wrong on our side. Anything you saved before is safe. Try again in a moment;
        if it keeps happening, let us know{error.digest ? ` and quote ${error.digest}` : ''}.
      </p>
      <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
        <Button onClick={retry} disabled={pending} className="h-10">
          <RotateCcw aria-hidden="true" /> {pending ? 'Trying again…' : 'Try again'}
        </Button>
        <Button asChild variant="outline" className="h-10">
          <Link href={home}>Go to the start</Link>
        </Button>
      </div>
    </div>
  );
}
