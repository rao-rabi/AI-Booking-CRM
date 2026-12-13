import type { Redis } from '@upstash/redis';
import { describe, expect, test, vi } from 'vitest';

import { createMemoryCounter, createRedisCounter, redisCredentials } from './attempt-counter';

describe('memory counter', () => {
  test('counts within a window and resets after it', async () => {
    let now = 0;
    const counter = createMemoryCounter(() => now);

    await counter.increment('key', 60);
    expect(await counter.increment('key', 60)).toBe(2);
    expect(await counter.count('key')).toBe(2);

    now = 60_000;
    expect(await counter.count('key')).toBe(0);
    expect(await counter.increment('key', 60)).toBe(1);
  });

  test('keeps keys separate', async () => {
    const counter = createMemoryCounter();
    await counter.increment('a', 60);

    expect(await counter.count('b')).toBe(0);
  });
});

describe('redis counter', () => {
  test('starts the window once and returns the new count', async () => {
    const chain = { set: vi.fn(), incr: vi.fn(), exec: vi.fn(async () => ['OK', 3]) };
    chain.set.mockReturnValue(chain);
    chain.incr.mockReturnValue(chain);
    const redis = { multi: () => chain, get: vi.fn(async () => 3) } as unknown as Redis;

    const counter = createRedisCounter(redis);
    expect(await counter.increment('key', 900)).toBe(3);
    expect(chain.set).toHaveBeenCalledWith('key', 0, { nx: true, ex: 900 });
    expect(await counter.count('key')).toBe(3);
  });

  test('treats a missing key as zero', async () => {
    const redis = { get: vi.fn(async () => null) } as unknown as Redis;

    expect(await createRedisCounter(redis).count('missing')).toBe(0);
  });
});

describe('redisCredentials', () => {
  test("reads Vercel's integration names when Upstash's own are missing", () => {
    expect(redisCredentials({ KV_REST_API_URL: 'https://kv', KV_REST_API_TOKEN: 't' })).toEqual({
      url: 'https://kv',
      token: 't',
    });
  });

  test("prefers Upstash's own names when both are set", () => {
    expect(
      redisCredentials({
        UPSTASH_REDIS_REST_URL: 'https://own',
        UPSTASH_REDIS_REST_TOKEN: 'own',
        KV_REST_API_URL: 'https://kv',
        KV_REST_API_TOKEN: 'kv',
      }),
    ).toEqual({ url: 'https://own', token: 'own' });
  });
});
