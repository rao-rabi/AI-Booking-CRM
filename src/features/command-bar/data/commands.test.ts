import { describe, expect, test } from 'vitest';

import { filterCommands } from './commands';

const ids = (query: string) => filterCommands(query).map((command) => command.id);

describe('filtering commands', () => {
  test('shows everything before anything is typed', () => {
    expect(ids('  ')).toHaveLength(11);
  });

  test('finds a command by a word the front desk would use', () => {
    expect(ids('calendar')).toEqual(['diary']);
    expect(ids('Book')).toContain('new-booking');
  });

  test('needs every word to match', () => {
    expect(ids('new appointment')).toEqual(['new-booking']);
    expect(ids('new zebra')).toEqual([]);
  });
});
