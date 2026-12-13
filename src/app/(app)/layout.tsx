import type { ReactNode } from 'react';

import { MollyAssistant } from '@/features/assistant';
import { signOutAction } from '@/features/auth';
import { CommandBar } from '@/features/command-bar';
import { Sidebar } from '@/shared/components/app-shell/sidebar';
import { readSidebarState } from '@/shared/components/app-shell/sidebar-state';
import { TopBar } from '@/shared/components/app-shell/top-bar';
import { requireMember } from '@/shared/lib/security/require-member';
import { getWorkspaceSummary } from '@/shared/lib/workspace/summary';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const member = await requireMember();
  const [workspace, sidebar] = await Promise.all([getWorkspaceSummary(member), readSidebarState()]);
  const badges = { inbox: workspace.waitingMessages };
  const practice = { name: workspace.name, role: member.role };

  return (
    <div className="flex min-h-dvh">
      <Sidebar practice={practice} badges={badges} state={sidebar} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          user={{ email: member.email, name: member.displayName ?? null, role: member.role }}
          practice={practice}
          badges={badges}
          signOut={signOutAction}
          search={<CommandBar />}
        />
        <main className="flex-1 px-4 py-6 pb-24 sm:px-6 md:px-8 md:py-8 md:pb-28">{children}</main>
      </div>
      <MollyAssistant />
    </div>
  );
}
