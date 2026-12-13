'use client';

import { useActionState } from 'react';

import { Molly } from '@/shared/components/molly/molly';

import { confirmBookingAction } from '../api/confirm-booking';

const COPY = {
  waiting: ['One last tap', 'Press the button to confirm your appointment.'],
  confirmed: ['You’re booked in', 'Your appointment is confirmed. We look forward to seeing you.'],
  expired: [
    'This link has expired',
    'Links work once and only for 15 minutes. Please book again or call the practice.',
  ],
} as const;

const POSES = { waiting: 'wave', confirmed: 'celebrate', expired: 'think' } as const;

/** What the emailed link lands on: a button, so only a person confirms. */
export function ConfirmResult({ token }: { token: string }) {
  const [state, confirm, pending] = useActionState(confirmBookingAction, 'waiting');
  const [title, body] = COPY[state];
  return (
    <main className="grid min-h-dvh place-items-center bg-sidebar px-5 text-center text-white">
      <div key={state} className="flex max-w-md animate-pop flex-col items-center gap-4">
        <Molly pose={POSES[state]} className="size-44" />
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="text-sidebar-foreground" role="status">
          {body}
        </p>
        {state === 'waiting' ? (
          <form action={confirm}>
            <input type="hidden" name="token" value={token} />
            <button
              type="submit"
              disabled={pending}
              className="h-12 rounded-full bg-brand-highlight px-8 font-semibold text-sidebar transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-brand-highlight/40 disabled:opacity-70"
            >
              {pending ? 'Confirming…' : 'Confirm appointment'}
            </button>
          </form>
        ) : null}
      </div>
    </main>
  );
}
