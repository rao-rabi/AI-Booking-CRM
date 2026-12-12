'use client';

import { usePathname } from 'next/navigation';

import { titleFor } from './nav-items';

export function PageTitle() {
  return <h1 className="text-xl font-semibold tracking-tight">{titleFor(usePathname())}</h1>;
}
