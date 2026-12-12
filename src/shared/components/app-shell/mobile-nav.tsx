'use client';

import { Menu } from 'lucide-react';
import { useState } from 'react';

import { Logo } from '../brand/logo';
import { Button } from '../ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '../ui/sheet';
import { type NavBadges, SidebarNav } from './sidebar-nav';

export function MobileNav({ badges }: { badges: NavBadges }) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="flex w-72 flex-col gap-6 p-5">
        <SheetTitle asChild>
          <Logo />
        </SheetTitle>
        <SidebarNav badges={badges} onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  );
}
