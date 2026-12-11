import { describe, expect, test } from 'vitest';

import { findTitleProblem, MAX_LENGTH, TYPES } from './title-rules.mjs';

const titleOfLength = (length: number) => 'feat: '.padEnd(length, 'x');

describe('findTitleProblem', () => {
  test.each(TYPES)('accepts the type %s', (type) => {
    expect(findTitleProblem(`${type}: add booking form`)).toBeNull();
  });

  test.each([
    'feat(day-ribbon): add now line',
    'feat!: change booking status',
    'chore(main): release 0.2.0',
    'Merge pull request #1 from rao-rabi/chore/project-setup',
    'Revert "feat: add booking form"',
  ])('accepts %j', (title) => {
    expect(findTitleProblem(title)).toBeNull();
  });

  test.each(['', 'add booking form', 'Feat: add form', 'style: tidy', 'feat:add form', 'feat:  '])(
    'rejects %j',
    (title) => {
      expect(findTitleProblem(title)).toContain('must look like');
    },
  );

  test('allows a title at the length limit but not one over it', () => {
    expect(findTitleProblem(titleOfLength(MAX_LENGTH))).toBeNull();
    expect(findTitleProblem(titleOfLength(MAX_LENGTH + 1))).toContain('at most');
  });
});
