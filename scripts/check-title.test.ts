import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { afterEach, beforeEach, expect, test } from 'vitest';

let folder: string;

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'check-title-'));
});

afterEach(() => {
  rmSync(folder, { recursive: true });
});

function run(args: string[], title = '') {
  return spawnSync(process.execPath, ['scripts/check-title.mjs', ...args], {
    encoding: 'utf8',
    env: { ...process.env, TITLE: title },
  });
}

function runOnMessage(message: string) {
  const file = join(folder, 'message');
  writeFileSync(file, message);
  return run([file]);
}

test('checks a pull request title', () => {
  expect(run([], 'feat: add booking form').status).toBe(0);
  expect(run([], 'add booking form').status).toBe(1);
});

test('fails when there is no title', () => {
  expect(run([]).status).toBe(1);
});

test('checks only the first line of a commit message', () => {
  expect(runOnMessage('feat: add form\n\nAny text is fine here.').status).toBe(0);
  expect(runOnMessage('bad subject\n\nfeat: too late').status).toBe(1);
});

test('explains what is wrong', () => {
  expect(run([], 'bad title').stderr).toContain('must look like');
});
