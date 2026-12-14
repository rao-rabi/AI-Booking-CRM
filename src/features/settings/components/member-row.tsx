'use client';

import { useState } from 'react';

import { FormStatus } from '@/shared/components/form-status';
import { SELECT_CLASS } from '@/shared/components/select-class';
import { Button } from '@/shared/components/ui/button';
import { useSave } from '@/shared/hooks/use-save';
import { MEMBER_ROLES, ROLE_LABELS, type MemberRole } from '@/shared/lib/security/permissions';

import { changeRoleAction, removeMemberAction } from '../api/member-actions';
import type { TeamMember } from '../data/team-repo';

type Props = { member: TeamMember; canEdit: boolean; isMe: boolean };

/** One person in the practice; the owner can change their role or remove them. */
export function MemberRow({ member, canEdit, isMe }: Props) {
  const { pending, error, saved, save } = useSave();
  const [confirming, setConfirming] = useState(false);
  const editable = canEdit && !isMe;
  const selectId = `role-${member.id}`;

  return (
    <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="truncate font-medium">
          {member.name ?? member.email ?? 'Unnamed'}
          {isMe ? <span className="text-muted-foreground"> (you)</span> : null}
        </p>
        <p className="truncate text-sm text-muted-foreground">{member.email}</p>
        <FormStatus error={error} saved={saved} />
      </div>
      {editable ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor={selectId} className="sr-only">
            Role for {member.name ?? member.email}
          </label>
          <select
            id={selectId}
            defaultValue={member.role}
            disabled={pending}
            className={`${SELECT_CLASS} sm:w-44`}
            onChange={(e) =>
              save(() =>
                changeRoleAction({ memberId: member.id, role: e.target.value as MemberRole }),
              )
            }
          >
            {MEMBER_ROLES.map((role) => (
              <option key={role} value={role}>
                {ROLE_LABELS[role]}
              </option>
            ))}
          </select>
          {confirming ? (
            <div className="flex gap-2">
              <Button
                variant="destructive"
                className="h-10 flex-1"
                disabled={pending}
                onClick={() => save(() => removeMemberAction(member.id))}
              >
                Remove access
              </Button>
              <Button
                variant="outline"
                className="h-10 flex-1"
                onClick={() => setConfirming(false)}
              >
                Keep
              </Button>
            </div>
          ) : (
            <Button variant="outline" className="h-10" onClick={() => setConfirming(true)}>
              Remove
            </Button>
          )}
        </div>
      ) : (
        <p className="text-sm">{ROLE_LABELS[member.role]}</p>
      )}
    </li>
  );
}
