import Link from 'next/link';

import { Molly } from '@/shared/components/molly/molly';
import { Badge } from '@/shared/components/ui/badge';
import { ukDate } from '@/shared/lib/time/format';
import { clockTime, localDate, minuteOfDay } from '@/shared/lib/time/zoned';

import type { AccessRequest } from '../data/requests-repo';
import { RequestCard } from './request-card';

type Status = AccessRequest['status'];
type Props = { status: Status; requests: AccessRequest[] };

const TABS: { status: Status; label: string }[] = [
  { status: 'pending', label: 'Waiting' },
  { status: 'approved', label: 'Approved' },
  { status: 'rejected', label: 'Turned down' },
];

const EMPTY: Record<Status, string> = {
  pending: 'No practices waiting. Molly will doze until someone signs up.',
  approved: 'No practices approved yet.',
  rejected: 'No requests turned down.',
};

// Admins work in UK time, like the practices they approve.
const when = (at: Date) =>
  `${ukDate(localDate(at, 'Europe/London'))}, ${clockTime(minuteOfDay(at, 'Europe/London'))}`;

/** The platform admin's queue of practices asking to join, and what was decided. */
export function RequestsScreen({ status, requests }: Props) {
  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Requests" className="w-fit rounded-xl bg-muted p-1">
        <ul className="flex gap-1">
          {TABS.map((tab) => (
            <li key={tab.status}>
              <Link
                href={tab.status === 'pending' ? '/admin' : `/admin?status=${tab.status}`}
                aria-current={tab.status === status ? 'page' : undefined}
                className="flex h-9 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground hover:text-foreground aria-[current=page]:bg-card aria-[current=page]:text-foreground aria-[current=page]:shadow-sm"
              >
                {tab.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {requests.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed bg-card px-6 py-14 text-center">
          <Molly pose="sleep" className="size-28" />
          <p className="max-w-sm text-sm text-muted-foreground">{EMPTY[status]}</p>
        </div>
      ) : status === 'pending' ? (
        <ul className="flex flex-col gap-3">
          {requests.map((request) => (
            <RequestCard
              key={request.id}
              request={{ ...request, askedAt: when(request.createdAt) }}
            />
          ))}
        </ul>
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
          {requests.map((request) => (
            <li
              key={request.id}
              className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{request.practiceName}</p>
                <p className="truncate text-sm text-muted-foreground">
                  {request.fullName} · {request.email}
                </p>
                {request.decisionNote ? (
                  <p className="mt-1 text-sm">“{request.decisionNote}”</p>
                ) : null}
              </div>
              <span className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                <Badge variant={status === 'approved' ? 'success' : 'danger'}>
                  {status === 'approved' ? 'Approved' : 'Turned down'}
                </Badge>
                {request.decidedAt ? when(request.decidedAt) : null}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
