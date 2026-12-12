'use client';

import { CalendarPlus, Plus, UserPlus } from 'lucide-react';
import Link from 'next/link';

import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

export function CreateMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="icon" className="rounded-full" aria-label="Create">
          <Plus />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem asChild>
          <Link href="/reservations?new=1">
            <CalendarPlus /> New appointment
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/patients?new=1">
            <UserPlus /> New patient
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
