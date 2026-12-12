import type { AttemptCounter } from './attempt-counter';

/** Per IP, per minute. Reads are cheap; writes reach the database or paid APIs. */
export const ROUTE_LIMITS = { read: 300, write: 60 } as const;

const WINDOW_SECONDS = 60;

/** Counts this request against a per-IP, per-route limit. True when over the limit. */
export async function isOverRouteLimit(
  counter: AttemptCounter,
  request: Request,
  ipHash: string,
): Promise<boolean> {
  const kind = ['GET', 'HEAD'].includes(request.method) ? 'read' : 'write';
  const route = new URL(request.url).pathname.split('/')[1] || 'root';
  const count = await counter.increment(`route:${kind}:${route}:${ipHash}`, WINDOW_SECONDS);
  return count > ROUTE_LIMITS[kind];
}
