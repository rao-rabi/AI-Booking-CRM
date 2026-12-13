import type { ListQuery } from '../data/patient-list-repo';

const DEFAULTS: Omit<ListQuery, 'q'> = { view: 'all', sort: 'name', dir: 'asc', page: 0 };

/** The patient list URL for a query, leaving out defaults so links stay short and shareable. */
export function listHref(query: ListQuery, change: Partial<ListQuery> = {}): string {
  // A new view, search or sort starts again from the first page.
  const next: ListQuery = { ...query, page: 0, ...change };
  const params = new URLSearchParams();
  if (next.q) params.set('q', next.q);
  for (const key of ['view', 'sort', 'dir', 'page'] as const) {
    if (next[key] !== DEFAULTS[key]) params.set(key, String(next[key]));
  }
  const search = params.toString();
  return search ? `/patients?${search}` : '/patients';
}
