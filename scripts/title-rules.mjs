export const TYPES = ['feat', 'fix', 'test', 'refactor', 'chore', 'docs'];
export const MAX_LENGTH = 71;

const FORMAT = new RegExp(`^(${TYPES.join('|')})(\\([a-z0-9-]+\\))?!?: \\S`);
const WRITTEN_BY_GIT = /^(Merge|Revert) /;

/**
 * @param {string} title
 * @returns {string | null} what is wrong with the title, or null if it is valid
 */
export function findTitleProblem(title) {
  if (WRITTEN_BY_GIT.test(title)) return null;
  if (!FORMAT.test(title)) {
    return `Title must look like "feat: add booking form". Types: ${TYPES.join(', ')}.`;
  }
  if (title.length > MAX_LENGTH) {
    return `Title must be at most ${MAX_LENGTH} characters (got ${title.length}).`;
  }
  return null;
}
