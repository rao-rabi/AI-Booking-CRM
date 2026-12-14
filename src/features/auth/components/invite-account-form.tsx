'use client';

import { useActionState } from 'react';

import { PasswordInput } from '@/shared/components/password-input';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';

import { joinWithNewAccountAction, type JoinState } from '../api/invite-actions';

/** New to Adnexium Dental CRM: name and password, and the invite does the rest. */
export function InviteAccountForm({ token, email }: { token: string; email: string }) {
  const [state, action, pending] = useActionState(joinWithNewAccountAction, {} as JoinState);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="invite-account-email">Email</Label>
        <Input id="invite-account-email" value={email} readOnly autoComplete="username" />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="fullName">Full name</Label>
        <Input id="fullName" name="fullName" autoComplete="name" required maxLength={80} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="password">Choose a password (at least 12 characters)</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" />
      </div>
      <Button type="submit" disabled={pending} className="h-10">
        {pending ? 'Creating your account…' : 'Create account and join'}
      </Button>
      <p role="status" className="text-sm text-destructive empty:hidden">
        {state.error ?? null}
      </p>
    </form>
  );
}
