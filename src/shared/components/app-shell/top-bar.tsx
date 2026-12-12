import { Search } from 'lucide-react';
import Link from 'next/link';

import { Button } from '../ui/button';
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
};

export function TopBar({ user, practice, badges, signOut }: Props) {
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center gap-2 border-b bg-card/95 px-4 backdrop-blur sm:gap-4 md:px-8">
      <MobileNav practice={practice} badges={badges} />
      <PageTitle />
      {/* A plain GET form: searching works without JavaScript. */}
      <form action="/patients" role="search" className="ml-auto hidden w-full max-w-sm md:block">
        <label className="relative block">
          <span className="sr-only">Search patients</span>
          <Search
            className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            name="q"
            type="search"
            maxLength={100}
            placeholder="Search patients by name, phone or email"
            className="h-10 w-full rounded-md border bg-background pr-4 pl-9 text-sm outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        </label>
      </form>
      <div className="ml-auto flex items-center gap-1 sm:gap-3 md:ml-0">
        <Button asChild variant="ghost" size="icon" className="md:hidden">
          <Link href="/patients" aria-label="Search patients">
            <Search />
          </Link>
        </Button>
        <CreateMenu />
        <UserMenu user={user} signOut={signOut} />
      </div>
    </header>
  );
}
