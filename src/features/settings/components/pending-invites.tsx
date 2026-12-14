'use client';

import { FormStatus } from '@/shared/components/form-status';
import { Button } from '@/shared/components/ui/button';
import { useSave } from '@/shared/hooks/use-save';
import { ROLE_LABELS, type MemberRole } from '@/shared/lib/security/permissions';

import { revokeInviteAction } from '../api/invite-actions';

export type OpenInvite = { id: string; email: string; role: MemberRole; expires: string };

/** Invites nobody has used yet; revoking one stops its link working. */
export function PendingInvites({ invites }: { invites: OpenInvite[] }) {
  const { pending, error, saved, save } = useSave();
  if (invites.length === 0) {
    return <p className="text-sm text-muted-foreground">No invites waiting.</p>;
  }
  return (
    <div className="flex flex-col gap-2">
      <ul className="divide-y">
        {invites.map((invite) => (
          <li
            key={invite.id}
            className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="truncate font-medium">{invite.email}</p>
              <p className="text-sm text-muted-foreground">
                {ROLE_LABELS[invite.role]} · link works until {invite.expires}
              </p>
            </div>
            <Button
              variant="outline"
              className="h-10"
              disabled={pending}
              onClick={() => save(() => revokeInviteAction(invite.id))}
            >
              Revoke
            </Button>
          </li>
        ))}
      </ul>
      <FormStatus error={error} saved={saved} />
    </div>
  );
}
