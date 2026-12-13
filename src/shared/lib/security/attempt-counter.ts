import { Redis } from '@upstash/redis';

import { serverEnv } from '../env';

/** Fixed-window counters, used for rate limits and failed sign-in attempts. */
export interface AttemptCounter {
  count(key: string): Promise<number>;
  increment(key: string, windowSeconds: number): Promise<number>;
}

export function createMemoryCounter(now: () => number = Date.now): AttemptCounter {
  const windows = new Map<string, { count: number; resetsAt: number }>();
  const live = (key: string) => {
    const window = windows.get(key);
    return window && window.resetsAt > now() ? window : undefined;
  };
  return {
    count: async (key) => live(key)?.count ?? 0,
    increment: async (key, windowSeconds) => {
      const window = live(key) ?? { count: 0, resetsAt: now() + windowSeconds * 1000 };
      window.count += 1;
      windows.set(key, window);
      return window.count;
    },
  };
}

export function createRedisCounter(redis: Redis): AttemptCounter {
  return {
    count: async (key) => Number((await redis.get<number>(key)) ?? 0),
    increment: async (key, windowSeconds) => {
      // SET NX starts the window only once; INCR keeps the expiry.
      const [, count] = await redis
        .multi()
        .set(key, 0, { nx: true, ex: windowSeconds })
        .incr(key)
        .exec<[unknown, number]>();
      return count;
    },
  };
}

type RedisEnv = {
  UPSTASH_REDIS_REST_URL?: string;
  UPSTASH_REDIS_REST_TOKEN?: string;
  KV_REST_API_URL?: string;
  KV_REST_API_TOKEN?: string;
};

/** Upstash's own names first, then the ones Vercel's integration sets. */
export function redisCredentials(env: RedisEnv) {
  return {
    url: env.UPSTASH_REDIS_REST_URL ?? env.KV_REST_API_URL,
    token: env.UPSTASH_REDIS_REST_TOKEN ?? env.KV_REST_API_TOKEN,
  };
}

let counter: AttemptCounter | undefined;

export function getAttemptCounter(): AttemptCounter {
  if (counter) return counter;
  const { url, token } = redisCredentials(serverEnv());
  if (url && token) {
    counter = createRedisCounter(new Redis({ url, token }));
  } else if (process.env.VERCEL) {
    // In-memory counters reset on every serverless instance, so they would not protect anything.
    throw new Error('Upstash Redis must be configured when deployed.');
  } else {
    counter = createMemoryCounter();
  }
  return counter;
}
