import type { ErrorEvent } from '@sentry/nextjs';

// Patient names, phone numbers and message text travel in bodies, cookies and query strings
// (?q=Sarah). Errors are useful without any of them, and health data must not leave the UK/EU.
const KEPT_HEADERS = new Set(['user-agent', 'referer']);

const withoutQuery = (url: string | undefined) => url?.split('?')[0];

/** Strips everything that could identify a patient or a user before an error is reported. */
export function scrubEvent(event: ErrorEvent): ErrorEvent {
  if (event.request) {
    const headers = Object.fromEntries(
      Object.entries(event.request.headers ?? {}).filter(([name]) =>
        KEPT_HEADERS.has(name.toLowerCase()),
      ),
    );
    event.request = { method: event.request.method, url: withoutQuery(event.request.url), headers };
  }
  delete event.user;
  event.breadcrumbs = event.breadcrumbs
    ?.filter((crumb) => crumb.category !== 'console')
    .map((crumb) => ({
      ...crumb,
      message: undefined,
      data: crumb.data?.url
        ? { ...crumb.data, url: withoutQuery(String(crumb.data.url)) }
        : undefined,
    }));
  return event;
}
