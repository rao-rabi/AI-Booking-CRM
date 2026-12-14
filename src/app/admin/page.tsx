import { LogOut, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';

import { getRequests, RequestsScreen } from '@/features/admin';
import { signOutAction } from '@/features/auth';
import { Logo } from '@/shared/components/brand/logo';
import { PRODUCT_NAME } from '@/shared/lib/brand';
import { Button } from '@/shared/components/ui/button';

export const metadata: Metadata = { title: `Practice requests · ${PRODUCT_NAME}` };

type Props = { searchParams: Promise<{ status?: string | string[] }> };

export default async function AdminPage({ searchParams }: Props) {
  const { status, requests } = await getRequests((await searchParams).status);
  return (
    <div className="min-h-dvh bg-background">
      <header className="bg-sidebar text-sidebar-foreground">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <span className="flex items-center gap-3">
            <Logo light />
            <span className="hidden items-center gap-1 rounded-full bg-sidebar-active px-2.5 py-1 text-xs text-brand-highlight sm:flex">
              <ShieldCheck className="size-3.5" aria-hidden="true" /> Platform admin
            </span>
          </span>
          <form action={signOutAction}>
            <Button
              type="submit"
              variant="ghost"
              size="sm"
              className="h-10 gap-1.5 text-sidebar-foreground hover:bg-sidebar-active hover:text-white"
            >
              <LogOut className="size-4" aria-hidden="true" /> Sign out
            </Button>
          </form>
        </div>
      </header>
      <main className="mx-auto flex max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Practice requests</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Approving creates the practice with the applicant as its owner and emails them.
          </p>
        </div>
        <RequestsScreen status={status} requests={requests} />
      </main>
    </div>
  );
}
