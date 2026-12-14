'use client';

import { useActionState } from 'react';

import { CopyLink } from '@/shared/components/copy-link';
import { SELECT_CLASS } from '@/shared/components/select-class';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/label';
import { ROLE_LABELS } from '@/shared/lib/security/permissions';

import { inviteMemberAction, type InviteState } from '../api/invite-actions';
import { INVITE_ROLES } from '../data/team-schema';

/** Invite a colleague by email; the link is shown too, in case the email doesn't arrive. */
export function InviteForm() {
  const [state, action, pending] = useActionState(inviteMemberAction, {} as InviteState);
  return (
    <div className="flex flex-col gap-4">
      <form action={action} className="grid gap-4 sm:grid-cols-[1fr_12rem_auto] sm:items-end">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="invite-email">Email address</Label>
          <Input
            id="invite-email"
            name="email"
            type="email"
            autoComplete="off"
            required
            className="h-10"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="invite-role">Role</Label>
          <select id="invite-role" name="role" defaultValue="receptionist" className={SELECT_CLASS}>
            {INVITE_ROLES.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
        </div>
        <Button type="submit" disabled={pending} className="h-10">
          {pending ? 'Inviting…' : 'Send invite'}
        </Button>
      </form>
      <p role="status" className="text-sm text-destructive empty:hidden">
        {state.error ?? null}
      </p>
      {state.invite ? (
        <div className="flex flex-col gap-2 rounded-md bg-accent p-3">
          <p className="text-sm">
            {state.invite.emailed
              ? `Invite emailed to ${state.invite.email}. You can also send them this link.`
              : `Email isn’t set up yet, so send ${state.invite.email} this link yourself.`}{' '}
            It works once, for 7 days, and only for that email address.
          </p>
          <CopyLink url={state.invite.link} label="Invite link" />
        </div>
      ) : null}
    </div>
  );
}
