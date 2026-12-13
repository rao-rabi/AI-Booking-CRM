'use client';

import { type MemberRole, ROLE_LABELS } from '@/shared/lib/security/permissions';
import { LogOut, Settings } from 'lucide-react';
import Link from 'next/link';

import { Avatar, AvatarFallback } from '../ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

export type CurrentUser = { email: string; name: string | null; role: MemberRole };

function initialsOf({ name, email }: CurrentUser) {
  const words = name?.trim().split(/\s+/) ?? [];
  const first = words[0]?.[0];
  const last = words.length > 1 ? words.at(-1)?.[0] : undefined;
  if (first && last) return `${first}${last}`.toUpperCase();
  return (name ?? email).slice(0, 2).toUpperCase();
}

export function UserMenu({ user, signOut }: { user: CurrentUser; signOut: () => Promise<void> }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-3 rounded-lg p-1.5 text-left outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50">
        <Avatar className="size-9">
          <AvatarFallback className="bg-accent text-sm font-semibold text-accent-foreground">
            {initialsOf(user)}
          </AvatarFallback>
        </Avatar>
        <span className="hidden min-w-0 md:block">
          <span className="block max-w-44 truncate text-sm font-medium">
            {user.name ?? user.email}
          </span>
          <span className="block text-xs text-muted-foreground">{ROLE_LABELS[user.role]}</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate font-normal text-muted-foreground">
          {user.email}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/settings">
            <Settings /> Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void signOut()}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
