import type { ReactNode } from 'react';

import { signOutAction } from '@/features/auth';
import { TopBar } from '@/shared/components/top-bar';
import { requireMember } from '@/shared/lib/security/require-member';

export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireMember();

  return (
    <>
      <TopBar signOut={signOutAction} />
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </>
  );
}
