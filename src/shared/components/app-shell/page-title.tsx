'use client';

import { usePathname } from 'next/navigation';

import { titleFor } from './nav-items';

export function PageTitle() {
  return (
    <h1 className="truncate text-lg font-semibold tracking-tight md:text-xl">
      {titleFor(usePathname())}
    </h1>
  );
}
