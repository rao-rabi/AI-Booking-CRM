import type { ReactNode } from 'react';

import { CreateMenu } from './create-menu';
import { MobileNav } from './mobile-nav';
import { PageTitle } from './page-title';
import type { Practice } from './practice-badge';
import type { NavBadges } from './sidebar-nav';
import { type CurrentUser, UserMenu } from './user-menu';

type Props = {
  user: CurrentUser;
  practice: Practice;
  badges: NavBadges;
  signOut: () => Promise<void>;
  /** The search box or command bar, supplied by the app so this shell stays feature-free. */
  search: ReactNode;
};

export function TopBar({ user, practice, badges, signOut, search }: Props) {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b bg-card/95 px-4 backdrop-blur sm:gap-4 md:px-8">
      <MobileNav practice={practice} badges={badges} />
      <PageTitle />
      {search}
      <div className="flex items-center gap-1 sm:gap-3">
        <CreateMenu />
        <UserMenu user={user} signOut={signOut} />
      </div>
    </header>
  );
}
