import { PRODUCT_NAME } from '@/shared/lib/brand';
import Link from 'next/link';

import { Button } from '@/shared/components/ui/button';

import type { InviteView } from '../api/get-invite-view';
import { signOutAction } from '../api/sign-out-action';
import { InviteAccountForm } from './invite-account-form';
import { InviteJoinButton } from './invite-join-button';

const LINK = 'font-medium text-primary underline-offset-4 hover:underline';

type Props = { token: string; view: Exclude<InviteView, { kind: 'expired' }> };

/** What someone holding a valid invite can do, depending on who is signed in. */
export function InvitePanel({ token, view }: Props) {
  const signIn = `/sign-in?next=${encodeURIComponent(`/invite/${token}`)}`;
  switch (view.kind) {
    case 'join':
      return <InviteJoinButton token={token} practiceName={view.practiceName} />;
    case 'new':
      return (
        <div className="flex flex-col gap-6">
          <InviteAccountForm token={token} email={view.email} />
          <p className="text-sm text-muted-foreground">
            Already have an {PRODUCT_NAME} account with this email?{' '}
            <Link href={signIn} className={LINK}>
              Sign in to join
            </Link>
          </p>
        </div>
      );
    case 'wrong_email':
      return (
        <form action={signOutAction} className="flex flex-col gap-3">
          <p className="text-sm">
            You’re signed in as {view.signedInAs}, but this invite is for {view.email}. Sign out,
            then open the link again.
          </p>
          <Button type="submit" variant="outline" className="h-10">
            Sign out
          </Button>
        </form>
      );
    case 'already_member':
      return (
        <p className="text-sm">
          Your account already belongs to a practice, and each account joins one. Ask{' '}
          {view.practiceName} to invite a different email address.
        </p>
      );
  }
}
