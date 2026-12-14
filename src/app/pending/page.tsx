import { LogOut } from 'lucide-react';
import type { Metadata } from 'next';

import { DemoInvite, demoCredentials } from '@/features/demo';
import { getAccessStatus, NoRequest, signOutAction, WaitingRoom } from '@/features/auth';
import { Logo } from '@/shared/components/brand/logo';
import { PRODUCT_NAME } from '@/shared/lib/brand';
import { Button } from '@/shared/components/ui/button';

export const metadata: Metadata = { title: `Your request · ${PRODUCT_NAME}` };

export default async function PendingPage() {
  const { email, request } = await getAccessStatus();
  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <form action={signOutAction} className="flex items-center gap-3">
            <span className="hidden truncate text-sm text-muted-foreground sm:block">{email}</span>
            <Button type="submit" variant="outline" size="sm" className="h-10 gap-1.5">
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
        {request ? <WaitingRoom request={request} /> : <NoRequest />}
        {request?.status === 'pending' && demoCredentials() ? <DemoInvite /> : null}
      </main>
    </div>
  );
}
