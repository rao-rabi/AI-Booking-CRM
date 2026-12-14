import { Card } from '@/shared/components/ui/card';

import type { TeamMember } from '../data/team-repo';
import { InviteForm } from './invite-form';
import { MemberRow } from './member-row';
import { PendingInvites, type OpenInvite } from './pending-invites';

type Props = {
  team: TeamMember[];
  invites: OpenInvite[];
  canEdit: boolean;
  myUserId: string;
};

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="gap-2 p-4 md:p-6">
      <h3 className="font-semibold">{title}</h3>
      {children}
    </Card>
  );
}

/** The practice's people; the owner also invites, changes roles and removes access. */
export function TeamAccess({ team, invites, canEdit, myUserId }: Props) {
  return (
    <>
      {canEdit ? (
        <Panel title="Invite someone">
          <InviteForm />
        </Panel>
      ) : null}
      <Panel title={`People (${team.length})`}>
        <ul className="divide-y">
          {team.map((member) => (
            <MemberRow
              key={member.id}
              member={member}
              canEdit={canEdit}
              isMe={member.userId === myUserId}
            />
          ))}
        </ul>
      </Panel>
      {canEdit ? (
        <Panel title="Invites waiting">
          <PendingInvites invites={invites} />
        </Panel>
      ) : null}
    </>
  );
}
