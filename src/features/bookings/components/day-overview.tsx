import { ArrowRight, UserX } from 'lucide-react';
import Link from 'next/link';

import { Card } from '@/shared/components/ui/card';
import { clockTime, minuteOfDay } from '@/shared/lib/time/zoned';

import type { DaySchedule } from '../data/day-schedule';
import type { DaySummary } from '../use-cases/summarise-day';
import { BookingStatusBadge } from './booking-status';

type Props = { summary: DaySummary; schedule: DaySchedule };

/** Today on the Overview: how the day is going and who is coming in next. */
export function DayOverview({ summary, schedule }: Props) {
  const clinician = (id: string) => schedule.staff.find((s) => s.id === id);
  const facts = [
    `${summary.total} today`,
    `${summary.upcoming} still to come`,
    `${summary.pending} awaiting confirmation`,
  ];

  return (
    <Card className="gap-0 p-0">
      <div className="flex flex-wrap items-start justify-between gap-2 border-b px-4 py-3 md:px-5">
        <div>
          <h3 className="font-semibold">Up next</h3>
          <p className="text-sm text-muted-foreground">{facts.join(' · ')}</p>
        </div>
        {summary.missed > 0 ? (
          <span className="flex items-center gap-1.5 text-sm text-destructive">
            <UserX className="size-4" aria-hidden="true" /> {summary.missed} FTA today
          </span>
        ) : null}
      </div>
      {summary.next.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-muted-foreground md:px-5">
          No more appointments today.
        </p>
      ) : (
        <ul className="divide-y">
          {summary.next.map((booking) => (
            <li key={booking.id} className="flex items-center gap-3 px-4 py-3 md:px-5">
              <span className="w-12 font-semibold tabular-nums">
                {clockTime(minuteOfDay(booking.startsAt, schedule.timeZone))}
              </span>
              <span
                aria-hidden="true"
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: clinician(booking.staffId)?.colour }}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{booking.patientName}</span>
                <span className="block truncate text-sm text-muted-foreground">
                  {booking.serviceName} · {clinician(booking.staffId)?.name}
                </span>
              </span>
              <BookingStatusBadge status={booking.status} />
            </li>
          ))}
        </ul>
      )}
      <Link
        href="/schedule?view=day"
        className="flex h-11 items-center justify-center gap-1.5 border-t text-sm font-medium text-primary outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        Open today&apos;s schedule <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </Card>
  );
}
