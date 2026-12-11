import { ESLint } from 'eslint';
import { describe, expect, test } from 'vitest';

const eslint = new ESLint();

async function rulesBrokenBy(code: string) {
  const [result] = await eslint.lintText(code, { filePath: 'src/app/example.ts' });
  return result?.messages.map((message) => message.ruleId);
}

const fileWithLines = (count: number) =>
  Array.from({ length: count }, (_, i) => `export const value${i} = ${i};`).join('\n');

// The first lint run loads every plugin, which is slow on CI.
describe('lint rules', { timeout: 30_000 }, () => {
  test('allow 150 lines but not 151', async () => {
    expect(await rulesBrokenBy(fileWithLines(150))).toEqual([]);
    expect(await rulesBrokenBy(fileWithLines(151))).toEqual(['max-lines']);
  });

  test('allow importing a feature through its index', async () => {
    expect(await rulesBrokenBy("export { a } from '@/features/bookings';")).toEqual([]);
  });

  test.each([
    ['no-restricted-imports', "export { a } from '@/features/bookings/data/repository';"],
    ['no-console', "console.log('hello');"],
    ['eqeqeq', 'export const same = (a: number, b: number) => a == b;'],
    ['@typescript-eslint/no-explicit-any', 'export const value: any = 1;'],
    ['@typescript-eslint/no-unused-vars', 'const unused = 1;'],
  ])('report %s', async (rule, code) => {
    expect(await rulesBrokenBy(code)).toContain(rule);
  });
});
