import { expect, test } from 'vitest';

import { createMemoryCounter } from './attempt-counter';
import { isOverRouteLimit, ROUTE_LIMITS } from './route-limits';

const request = (method: string, path = '/today') =>
  new Request(`https://stub.example${path}`, { method });

test('limits writes per IP more tightly than reads', async () => {
  const counter = createMemoryCounter();
  for (let i = 0; i < ROUTE_LIMITS.write; i++) {
    expect(await isOverRouteLimit(counter, request('POST'), 'ip')).toBe(false);
  }

  expect(await isOverRouteLimit(counter, request('POST'), 'ip')).toBe(true);
  expect(await isOverRouteLimit(counter, request('GET'), 'ip')).toBe(false);
});

test('counts each route and IP separately', async () => {
  const counter = createMemoryCounter();
  for (let i = 0; i < ROUTE_LIMITS.write; i++)
    await isOverRouteLimit(counter, request('POST'), 'ip');

  expect(await isOverRouteLimit(counter, request('POST', '/book'), 'ip')).toBe(false);
  expect(await isOverRouteLimit(counter, request('POST'), 'other-ip')).toBe(false);
});
