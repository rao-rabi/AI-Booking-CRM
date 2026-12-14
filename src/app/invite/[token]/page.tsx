import type { Metadata } from 'next';

import { getInviteView, InvitePanel } from '@/features/auth';
import { Logo } from '@/shared/components/brand/logo';
import { PRODUCT_NAME } from '@/shared/lib/brand';
import { Card } from '@/shared/components/ui/card';

// The link is a key: keep it out of search engines and other sites' logs.
export const metadata: Metadata = {
  title: `Join your practice · ${PRODUCT_NAME}`,
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
};

type Props = { params: Promise<{ token: string }> };

export default async function InvitePage({ params }: Props) {
  const { token } = await params;
  const view = await getInviteView(token);
  return (
    <main className="flex min-h-dvh flex-col items-center bg-background px-4 py-10 sm:py-16">
      <Logo className="mb-10" />
      <Card className="w-full max-w-md animate-rise gap-6 p-6">
        {view.kind === 'expired' ? (
          <div className="flex flex-col gap-2">
            <h1 className="text-2xl font-bold tracking-tight">This invite has expired</h1>
            <p className="text-sm text-muted-foreground">
              Invite links work once, for 7 days. Ask the practice owner to send you a new one.
            </p>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-2">
              <h1 className="text-2xl font-bold tracking-tight">Join {view.practiceName}</h1>
              <p className="text-sm text-muted-foreground">
                You’ve been invited to {PRODUCT_NAME} as {view.role}, using {view.email}.
              </p>
            </div>
            <InvitePanel token={token} view={view} />
          </>
        )}
      </Card>
    </main>
  );
}
