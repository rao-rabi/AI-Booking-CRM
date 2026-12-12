'use client';

import { Menu } from 'lucide-react';
import { useState } from 'react';

import { Logo } from '../brand/logo';
import { Button } from '../ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '../ui/sheet';
import { type Practice, PracticeBadge } from './practice-badge';
import { type NavBadges, SidebarNav } from './sidebar-nav';

type Props = { practice: Practice; badges: NavBadges };

export function MobileNav({ practice, badges }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" aria-label="Open menu">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="flex w-72 max-w-[85vw] flex-col gap-8 border-sidebar-border bg-sidebar px-3 py-6 text-sidebar-foreground [&>button]:text-white"
      >
        <SheetTitle asChild>
          <Logo light className="px-3" />
        </SheetTitle>
        <SidebarNav badges={badges} onNavigate={() => setOpen(false)} />
        <PracticeBadge practice={practice} />
      </SheetContent>
    </Sheet>
  );
}
