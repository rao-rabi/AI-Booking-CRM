'use client';

import { useActionState } from 'react';

import { Button } from '@/shared/components/ui/button';

import { acceptInviteAction, type JoinState } from '../api/invite-actions';

/** Already signed in as the invited address: one click to join. */
export function InviteJoinButton({ token, practiceName }: { token: string; practiceName: string }) {
  const [state, action, pending] = useActionState(() => acceptInviteAction(token), {} as JoinState);
  return (
    <form action={action} className="flex flex-col gap-3">
      <Button type="submit" disabled={pending} className="h-10">
        {pending ? 'Joining…' : `Join ${practiceName}`}
      </Button>
      <p role="status" className="text-sm text-destructive empty:hidden">
        {state.error ?? null}
      </p>
    </form>
  );
}
