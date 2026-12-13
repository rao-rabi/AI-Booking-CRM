import { describe, expect, test } from 'vitest';

import type { ListQuery } from '../data/patient-list-repo';
import { listHref } from './list-href';

const start: ListQuery = { q: '', view: 'all', sort: 'name', dir: 'asc', page: 0 };

describe('listHref', () => {
  test('the default list is plain /patients', () => {
    expect(listHref(start)).toBe('/patients');
  });

  test('keeps the search and view, and only non-default values', () => {
    expect(listHref({ ...start, q: 'jo', view: 'recall', page: 2 }, { page: 3 })).toBe(
      '/patients?q=jo&view=recall&page=3',
    );
  });

  test('changing the sort goes back to the first page', () => {
    expect(listHref({ ...start, page: 4 }, { sort: 'last', dir: 'desc' })).toBe(
      '/patients?sort=last&dir=desc',
    );
  });
});
