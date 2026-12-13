import { Search } from 'lucide-react';

import { Button } from '@/shared/components/ui/button';

/** Looks like the search box it replaces; a search icon on a phone. */
export function CommandTrigger({ onOpen }: { onOpen: () => void }) {
  return (
    <>
      <button
        type="button"
        onClick={onOpen}
        className="ml-auto hidden h-10 w-full max-w-sm items-center gap-2 rounded-md border bg-background px-3 text-left text-sm text-muted-foreground outline-none hover:border-ring/60 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:flex"
      >
        <Search className="size-4" aria-hidden="true" />
        <span className="flex-1">Search patients, or ask Molly…</span>
        <kbd className="rounded border bg-muted px-1.5 font-sans text-xs">Ctrl K</kbd>
      </button>
      <Button
        variant="ghost"
        size="icon"
        className="ml-auto md:hidden"
        aria-label="Search patients"
        onClick={onOpen}
      >
        <Search />
      </Button>
    </>
  );
}
