import { readFileSync } from 'node:fs';

import { findTitleProblem } from './title-rules.mjs';

// The commit-msg hook passes a message file; CI passes the pull request title in TITLE.
const messageFile = process.argv[2];
const text = messageFile ? readFileSync(messageFile, 'utf8') : (process.env.TITLE ?? '');
const problem = findTitleProblem(text.split('\n')[0] ?? '');

if (problem) {
  process.stderr.write(`${problem}\n`);
  process.exitCode = 1;
}
