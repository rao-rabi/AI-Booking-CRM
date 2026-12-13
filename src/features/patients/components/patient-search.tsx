import { Search } from 'lucide-react';

import { Input } from '@/shared/components/ui/input';

import type { ListQuery } from '../data/patient-list-repo';

/** A plain GET form: searching keeps the chosen list and sort, and works without JavaScript. */
export function PatientSearch({ query }: { query: ListQuery }) {
  return (
    <form role="search" className="relative min-w-0 flex-1 sm:max-w-xs">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      {query.view !== 'all' ? <input type="hidden" name="view" value={query.view} /> : null}
      {query.sort !== 'name' ? <input type="hidden" name="sort" value={query.sort} /> : null}
      {query.dir !== 'asc' ? <input type="hidden" name="dir" value={query.dir} /> : null}
      <Input
        type="search"
        name="q"
        defaultValue={query.q}
        placeholder="Name, phone or email"
        aria-label="Search patients"
        className="h-10 bg-card pl-9"
      />
    </form>
  );
}
